INSERT INTO warehouses VALUES (1,'Baku Central Hub','Baku'),(2,'Absheron Distribution Hub','Khirdalan');
INSERT INTO vehicles VALUES (1,'10-RL-421','Mercedes-Benz Sprinter',1400),(2,'90-RL-208','Ford Transit',1100),(3,'77-RL-610','Isuzu NPR',3200);
INSERT INTO couriers VALUES (1,'Aylin Karimova'),(2,'Murad Aliyev'),(3,'Leyla Mammadova');
INSERT INTO routes VALUES
    (1,1,'Sumqayit','Coastal corridor',42),(2,1,'Sumqayit','Inland bypass',55),
    (3,2,'Baku','Eastbound express',30),(4,2,'Baku','South connector',44);
INSERT INTO route_stops VALUES
    (1,0,'Baku Central Hub',80,77),(1,1,'Bilajari interchange',61,58),(1,2,'Jeyranbatan checkpoint',42,29),(1,3,'Sumqayit receiving dock',20,22),
    (2,0,'Baku Central Hub',80,77),(2,1,'Khirdalan bypass',53,72),(2,2,'Saray checkpoint',29,48),(2,3,'Sumqayit receiving dock',20,22),
    (3,0,'Absheron Distribution Hub',49,67),(3,1,'Eastbound junction',57,56),(3,2,'City entry checkpoint',72,57),(3,3,'Baku receiving dock',85,70),
    (4,0,'Absheron Distribution Hub',49,67),(4,1,'South interchange',60,82),(4,2,'Ring road checkpoint',75,84),(4,3,'Baku receiving dock',85,70);
INSERT INTO deliveries VALUES (1042,'Medical supplies',420,1,1,1),(1043,'Retail cartons',760,3,2,2),(1044,'Machine parts',1200,1,3,3);
INSERT INTO tracking_events (delivery_id,status,route_id,step,note) VALUES
    (1042,'Scheduled',1,0,'Shipment created'),(1042,'Loaded',1,0,'Cargo verified and loaded'),
    (1042,'In transit',1,0,'Vehicle departed'),(1042,'In transit',1,1,'Checkpoint reached'),
    (1043,'Scheduled',3,0,'Shipment created'),(1043,'Loaded',3,0,'Cargo verified and loaded'),
    (1043,'In transit',3,0,'Vehicle departed'),(1043,'In transit',3,1,'Checkpoint reached'),
    (1043,'In transit',3,2,'Checkpoint reached'),(1043,'Delivered',3,3,'Delivery confirmed'),
    (1044,'Scheduled',1,0,'Shipment created');
