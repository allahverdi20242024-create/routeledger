"""Run the local RouteLedger demo with Python 3.10+."""
import argparse
from contextlib import closing
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import sqlite3
from urllib.parse import urlsplit
import webbrowser

ROOT = Path(__file__).resolve().parent
HISTORY = (ROOT / "queries.sql").read_text(encoding="utf-8").split(
    "-- Replace 1042 with the shipment selected during the demo.\n"
)[1].split(";")[0].replace("= 1042", "= :shipment_id")


def connect():
    connection = sqlite3.connect(DB)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize():
    with closing(connect()) as db:
        if not db.execute("SELECT 1 FROM sqlite_master WHERE name='dispatch_board'").fetchone():
            statements = [
                (ROOT / file).read_text(encoding="utf-8")
                for file in ("schema.sql", "seed.sql")
            ]
            db.executescript("BEGIN;\n" + "\n".join(statements) + "\nCOMMIT;")


def rows(db, query, parameters=()):
    return [dict(row) for row in db.execute(query, parameters)]


def create_shipment(db, data):
    cargo = data["cargo"]
    weight = data["weight_kg"]
    route, vehicle, courier = (data[key] for key in ("route_id", "vehicle_id", "courier_id"))
    if not isinstance(cargo, str) or not 1 <= len(cargo.strip()) <= 80:
        raise ValueError("Enter a cargo description of 1 to 80 characters.")
    if type(weight) is not int or weight < 1:
        raise ValueError("Enter a positive whole number for weight.")
    if any(type(value) is not int for value in (route, vehicle, courier)):
        raise ValueError("Choose a route, vehicle and courier.")
    truck = db.execute("SELECT capacity_kg FROM vehicles WHERE id=?", (vehicle,)).fetchone()
    if truck is None or weight > truck["capacity_kg"]:
        raise ValueError("Select a vehicle with enough cargo capacity.")
    if db.execute(
        "SELECT 1 FROM dispatch_board WHERE status <> 'Delivered' "
        "AND (vehicle_id=? OR courier_id=?)", (vehicle, courier)
    ).fetchone():
        raise ValueError("This vehicle or courier is already assigned to an open shipment.")
    shipment = db.execute(
        "INSERT INTO deliveries(cargo,weight_kg,route_id,vehicle_id,courier_id) VALUES (?,?,?,?,?)",
        (cargo.strip(), weight, route, vehicle, courier),
    ).lastrowid
    record(db, shipment, "Scheduled", route, 0, "Shipment created")
    return shipment


def record(db, shipment, status, route, step, note):
    db.execute(
        "INSERT INTO tracking_events(delivery_id,status,route_id,step,note) VALUES (?,?,?,?,?)",
        (shipment, status, route, step, note),
    )


def advance(db, shipment, action):
    current = db.execute("SELECT * FROM dispatch_board WHERE id=?", (shipment,)).fetchone()
    if current is None:
        raise LookupError("Shipment not found.")
    status, route, step = (current[field] for field in ("status", "route_id", "step"))
    if action == "reroute":
        if status != "In transit":
            raise ValueError("Rerouting is available while the shipment is in transit.")
        alternative = db.execute(
            "SELECT target.id, target.name FROM routes AS source JOIN routes AS target "
            "ON target.warehouse_id=source.warehouse_id AND target.destination=source.destination "
            "WHERE source.id=? AND target.id<>source.id ORDER BY target.minutes, target.id LIMIT 1",
            (route,),
        ).fetchone()
        if alternative is None:
            raise ValueError("No alternative route is available.")
        route = alternative["id"]
        last_step = db.execute("SELECT MAX(step) FROM route_stops WHERE route_id=?", (route,)).fetchone()[0]
        step = min(step, last_step - 1)
        db.execute("UPDATE deliveries SET route_id=? WHERE id=?", (route, shipment))
        note = f"Route switched to {alternative['name']} after a simulated disruption"
    elif action == "advance" and status == "Scheduled":
        status, note = "Loaded", "Cargo verified and loaded"
    elif action == "advance" and status == "Loaded":
        status, note = "In transit", "Vehicle departed"
    elif action == "advance" and status == "In transit":
        step += 1
        last_step = db.execute("SELECT MAX(step) FROM route_stops WHERE route_id=?", (route,)).fetchone()[0]
        if step == last_step:
            status, note = "Delivered", "Delivery confirmed"
        else:
            note = "Checkpoint reached"
    else:
        raise ValueError("This action is unavailable for the current shipment.")
    record(db, shipment, status, route, step, note)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / "web"), **kwargs)

    def respond(self, payload, status=200):
        content = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)

    def do_GET(self):
        path = urlsplit(self.path).path
        if not path.startswith("/api/"):
            if path in ("/", "/app.js", "/style.css"):
                return super().do_GET()
            return self.send_error(404)
        with closing(connect()) as db:
            if path == "/api/board":
                return self.respond({
                    "shipments": rows(db, "SELECT * FROM dispatch_board ORDER BY id DESC"),
                    "routes": rows(db, "SELECT r.*, w.name AS warehouse FROM routes r JOIN warehouses w ON w.id=r.warehouse_id ORDER BY r.id"),
                    "vehicles": rows(db, "SELECT * FROM vehicles ORDER BY id"),
                    "couriers": rows(db, "SELECT * FROM couriers ORDER BY id"),
                    "stops": rows(db, "SELECT * FROM route_stops ORDER BY route_id, step"),
                    "sql": HISTORY.strip(),
                })
            parts = path.split("/")
            if len(parts) == 4 and parts[2] == "history" and parts[3].isascii() and parts[3].isdigit() and len(parts[3]) <= 18:
                return self.respond(rows(db, HISTORY, {"shipment_id": int(parts[3])}))
        self.respond({"error": "Endpoint not found."}, 404)

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 4096 or self.headers.get_content_type() != "application/json":
                raise ValueError("Send a JSON request of up to 4 KB.")
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError("Invalid request.")
            with closing(connect()) as db, db:
                db.execute("BEGIN IMMEDIATE")
                if self.path == "/api/shipments":
                    shipment = create_shipment(db, data)
                elif self.path == "/api/action":
                    shipment = data["shipment_id"]
                    if type(shipment) is not int or not 0 < shipment < 2**63:
                        raise ValueError("Invalid shipment ID.")
                    advance(db, shipment, data["action"])
                else:
                    raise LookupError("Endpoint not found.")
            self.respond({"id": shipment}, 201 if self.path == "/api/shipments" else 200)
        except LookupError as exc:
            self.respond({"error": "Required field missing." if isinstance(exc, KeyError) else str(exc)}, 400 if isinstance(exc, KeyError) else 404)
        except sqlite3.IntegrityError:
            self.respond({"error": "Check the selected route, vehicle and courier."}, 400)
        except (ValueError, OverflowError) as exc:
            self.respond({"error": str(exc)}, 400)
        except sqlite3.OperationalError:
            self.respond({"error": "The database is unavailable. Try again."}, 503)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--db", type=Path, default=ROOT / "routeledger.db")
    parser.add_argument("--open", action="store_true", help="Open the dispatch board in a browser.")
    args = parser.parse_args()
    DB = args.db
    initialize()
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        url = f"http://127.0.0.1:{server.server_port}"
        print(f"RouteLedger is ready at {url}", flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
