PRAGMA foreign_keys = ON;

CREATE TABLE warehouses (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    city TEXT NOT NULL
);
CREATE TABLE vehicles (
    id INTEGER PRIMARY KEY,
    plate TEXT NOT NULL UNIQUE,
    model TEXT NOT NULL,
    capacity_kg INTEGER NOT NULL CHECK (capacity_kg > 0)
);
CREATE TABLE couriers (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);
CREATE TABLE routes (
    id INTEGER PRIMARY KEY,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id),
    destination TEXT NOT NULL,
    name TEXT NOT NULL,
    minutes INTEGER NOT NULL CHECK (minutes > 0),
    UNIQUE (warehouse_id, destination, name)
);
CREATE TABLE route_stops (
    route_id INTEGER NOT NULL REFERENCES routes(id),
    step INTEGER NOT NULL CHECK (step >= 0),
    label TEXT NOT NULL,
    x REAL NOT NULL CHECK (x BETWEEN 0 AND 100),
    y REAL NOT NULL CHECK (y BETWEEN 0 AND 100),
    PRIMARY KEY (route_id, step)
);
CREATE TABLE deliveries (
    id INTEGER PRIMARY KEY,
    cargo TEXT NOT NULL CHECK (length(trim(cargo)) BETWEEN 1 AND 80),
    weight_kg INTEGER NOT NULL CHECK (weight_kg > 0),
    route_id INTEGER NOT NULL REFERENCES routes(id),
    vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),
    courier_id INTEGER NOT NULL REFERENCES couriers(id)
);
CREATE TABLE tracking_events (
    id INTEGER PRIMARY KEY,
    delivery_id INTEGER NOT NULL REFERENCES deliveries(id),
    status TEXT NOT NULL CHECK (status IN ('Scheduled','Loaded','In transit','Delivered')),
    route_id INTEGER NOT NULL,
    step INTEGER NOT NULL,
    note TEXT NOT NULL,
    recorded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    FOREIGN KEY (route_id, step) REFERENCES route_stops(route_id, step)
);
CREATE INDEX tracking_by_delivery ON tracking_events(delivery_id, id DESC);

CREATE VIEW dispatch_board AS
SELECT d.id, d.cargo, d.weight_kg, d.route_id, d.vehicle_id, d.courier_id,
       w.name AS warehouse, r.destination, r.name AS route, r.minutes,
       v.plate, c.name AS courier, e.status, e.step, e.recorded_at
FROM deliveries AS d
JOIN routes AS r ON r.id = d.route_id
JOIN warehouses AS w ON w.id = r.warehouse_id
JOIN vehicles AS v ON v.id = d.vehicle_id
JOIN couriers AS c ON c.id = d.courier_id
JOIN tracking_events AS e ON e.id = (
    SELECT id FROM tracking_events WHERE delivery_id = d.id ORDER BY id DESC LIMIT 1
);
