# RouteLedger presentation script

## Before presenting

Open the slides and start the app with a fresh demo database. The board should show three sample shipments. Aylin and Leyla are already assigned on a fresh board. Murad Aliyev and vehicle 90-RL-208 are available because shipment RL-1043 is delivered.

## Slides

1. **RouteLedger** — “RouteLedger is a dispatch application for tracking warehouse departures, vehicles, couriers and delivery checkpoints.”
2. **What dispatch needs to know** — “The operator assigns a shipment, follows its checkpoints and changes the route if there is a disruption.”
3. **The relational model** — “A warehouse has many routes. A delivery uses one route, vehicle and courier at a time. A delivery can have many tracking events. Each event identifies a route stop through the composite key made up of route ID and step.”
4. **One row per tracking event** — “This join retrieves the checkpoint recorded at each event. Saving the event’s route keeps historical checkpoints visible after a reroute.”
5. **Demo a shipment from Baku to Sumqayit** — Switch to the application and follow the steps below.
6. **What the prototype models** — “SQLite persists the assignments and the audit trail. The demonstration uses simulated checkpoints and preset durations.”

## Two-minute live demo

1. Click **New shipment**. Enter **Electronic components**, **350 kg**, **Baku Central Hub → Sumqayit / Coastal corridor**, **90-RL-208**, and **Murad Aliyev**. Click **Create shipment**.
2. Click **Mark loaded**, then **Dispatch vehicle**, then **Next checkpoint**. Point out the vehicle's arrival at Bilajari interchange.
3. Click **Simulate road closure**. Point out the switch from **Coastal corridor** to **Inland bypass** and the total route estimate changing from **42** to **55 minutes**.
4. Click **Next checkpoint**, then **Confirm delivery**. Open **Show SQL query** and compare a checkpoint from each route in the tracking history.
5. Refresh the browser and select the new shipment again if needed. The delivery and its events are still there because SQLite saved them.

If time allows, open **Fleet & network** to show that the delivered shipment released its vehicle. Return to dispatch and use **Export CSV** to show how the joined event records can be used in a spreadsheet.

If a new shipment cannot be assigned during rehearsal, select **RL-1042** to demonstrate rerouting with the sample data. For another full rehearsal, launch the application with a new database filename using `--db`.
