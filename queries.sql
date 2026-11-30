-- Run in a SQLite client against routeledger.db.
SELECT id, cargo, warehouse, destination, plate, courier, status
FROM dispatch_board ORDER BY id;

-- Replace 1042 with the shipment selected during the demo.
SELECT e.id AS event_id, d.id AS shipment, v.plate, c.name AS courier,
       e.status, r.name AS route, s.label AS checkpoint, e.note, e.recorded_at
FROM tracking_events AS e
JOIN deliveries AS d ON d.id = e.delivery_id
JOIN vehicles AS v ON v.id = d.vehicle_id
JOIN couriers AS c ON c.id = d.courier_id
JOIN routes AS r ON r.id = e.route_id
JOIN route_stops AS s ON s.route_id = e.route_id AND s.step = e.step
WHERE d.id = 1042
ORDER BY e.id DESC;

SELECT status, COUNT(*) AS shipment_count FROM dispatch_board GROUP BY status;
