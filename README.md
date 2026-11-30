# RouteLedger

**Real-Time Smart Logistics and Supply Chain Tracking Platform**

Database Systems course project

RouteLedger is a local dispatch application. Create shipments, assign vehicles and couriers, track checkpoint updates, and switch to an alternate corridor. The browser calls a Python HTTP server, and SQLite persists all shipments and events.

## Run the application

Use Python 3.10 or later. On Windows, double-click **Start RouteLedger.cmd**. Alternatively, open a terminal in this folder and run:

```text
python app.py --open
```

The address is **http://127.0.0.1:8000**. The database is created and seeded automatically on the first run. Close the server with Ctrl+C. To rehearse from fresh examples without changing the existing database, use a new filename:

```text
python app.py --open --db rehearsal.db
```

If port 8000 is in use, add `--port 8001`. Internet access and Python package installation are unnecessary.

## Database model

| Table | Purpose | Key |
|---|---|---|
| `warehouses` | Stores the origin distribution hubs | `id` |
| `vehicles` | Stores plates, models and capacity | `id` |
| `couriers` | Stores courier records | `id` |
| `routes` | Associates an origin hub with a destination, corridor and planned duration | `id` |
| `route_stops` | Stores ordered checkpoints and schematic coordinates | `(route_id, step)` |
| `deliveries` | Stores cargo and its current route, vehicle and courier assignments | `id` |
| `tracking_events` | Stores the timestamped history of status, route and checkpoint changes | `id` |

A warehouse can originate many routes. A route has many stops and can be assigned to many deliveries over time. Vehicles and couriers can each serve many deliveries over time. A delivery can have many tracking events. Each route stop can be referenced by many tracking events.

The `dispatch_board` view joins the current assignments with the latest event by event ID. The history query joins each event to its original route and stop using the composite key. Switching the delivery's current route preserves earlier event rows. The `tracking_by_delivery` index supports lookups of events by shipment and newest ID.

SQLite foreign keys are enabled for each connection. Writes run in a transaction that includes both the current assignment update and the event insert. The application checks vehicle capacity and prevents simultaneous open shipments from reserving the same vehicle or courier.

| File | Purpose |
|---|---|
| `schema.sql` | Tables, foreign keys, constraints, index and view |
| `seed.sql` | Demonstration fleet, hubs, routes and shipment history |
| `queries.sql` | Dispatch roster, joined tracking history and status summary |
| `DEMO.md` | English presentation script and rehearsal checklist |

The board opens in English by default. Use the header language selector to switch to Azerbaijani. The browser remembers your choice. Search for a shipment by reference, cargo, destination or plate. Click a numbered map marker to inspect a checkpoint, or use **Play simulation** while a shipment is in transit to advance checkpoints automatically. **Pause simulation** stops playback, and each completed step is saved to SQLite.

Use **Fleet & network** to see vehicle capacity, availability and active shipment assignments alongside warehouse routes. Select a shipment reference to jump to dispatch. The delivery stage indicator reflects the current status. **Export CSV** downloads the same joined event records shown in the tracking history, with UTC timestamps, for use in a spreadsheet.

The default street map uses live OpenStreetMap tiles and visibly credits the map contributors. Use **Schematic** to switch to the offline diagram. If tiles fail to load, the board shows that diagram automatically. Coordinates and the lines connecting them approximate the demo corridors. Vehicle movement and route durations are simulated. The prototype listens on localhost and is intended for a single-machine class demonstration.
