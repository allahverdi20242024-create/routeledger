"use strict";

const $ = (id) => document.getElementById(id);
const statuses = ["Scheduled", "Loaded", "In transit", "Delivered"];
let board;
let selected = 1042;
let busy = false;
let historyRequest = 0;
let mapObserver;
let playbackId;
let playbackTimer;
let inspectedStep;
let language = "en";
try {
  if (localStorage.getItem("routeledger-language") === "az") language = "az";
} catch { /* The language switch also works without browser storage. */ }

const azerbaijani = {
  "Language": "Dil", "Dispatch board": "Daşıma paneli",
  "Manage shipments and follow them from warehouse to delivery.": "Yükləri idarə edin və anbardan təhvilə qədər izləyin.",
  "+ New shipment": "+ Yeni yük", "New shipment": "Yeni yük",
  "Reload board": "Paneli yenilə", "Shipment totals": "Yüklərin sayı",
  "Shipments": "Yüklər", "Filter by status": "Vəziyyətə görə süzgəc",
  "All statuses": "Bütün vəziyyətlər", "Selected shipment": "Seçilmiş yük",
  "Search shipments": "Yükləri axtar", "Search ID, cargo or destination": "Kod, yük və ya təyinat üzrə axtar",
  "Loading shipments…": "Yüklər açılır…", "Total shipments": "Cəmi yük",
  "Scheduled": "Planlaşdırılıb", "Loaded": "Yüklənib",
  "In transit": "Yoldadır", "Delivered": "Təhvil verilib",
  "No shipments match this filter.": "Axtarışa uyğun yük tapılmadı.",
  "Close": "Bağla", "Cargo description": "Yükün təsviri", "Weight (kg)": "Çəki (kq)",
  "Route": "Marşrut", "Vehicle": "Maşın", "Courier": "Kuryer", "Create shipment": "Yük yarat",
  "Choose route": "Marşrut seçin", "Choose vehicle": "Maşın seçin", "Choose courier": "Kuryer seçin",
  "Assigned": "Təyin edilib", "Simulated route": "Simulyasiya marşrutu",
  "Estimated route duration": "Təxmini marşrut müddəti", "min": "dəq", "kg": "kq",
  "Delivery complete": "Çatdırılma tamamlanıb", "Mark loaded": "Yükləndi kimi qeyd et",
  "Dispatch vehicle": "Maşını yola sal", "Confirm delivery": "Təhvili təsdiqlə",
  "Next checkpoint": "Növbəti məntəqə", "Simulate road closure": "Yolun bağlanmasını simulyasiya et",
  "Play simulation": "Simulyasiyanı başlat", "Pause simulation": "Simulyasiyanı dayandır",
  "Current checkpoint": "Cari məntəqə", "Passed checkpoint": "Keçilmiş məntəqə",
  "Upcoming checkpoint": "Qarşıdakı məntəqə", "Checkpoint": "Məntəqə",
  "Show SQL query": "SQL sorğusunu göstər", "Tracking history": "İzləmə tarixçəsi",
  "Loading tracking history…": "İzləmə tarixçəsi açılır…", "Event / time": "Hadisə / vaxt",
  "Status": "Vəziyyət", "Route / checkpoint": "Marşrut / məntəqə", "Retry history": "Tarixçəni yenilə",
  "Could not load the tracking history.": "İzləmə tarixçəsini açmaq mümkün olmadı.",
  "Shipments unavailable.": "Yüklər əlçatan deyil.",
  "Could not load the dispatch board. Check that the local server is running.": "Daşıma paneli açılmadı. Yerli serverin işlədiyini yoxlayın.",
  "Shipment saved. Reload the board to view it.": "Yük saxlanıldı. Onu görmək üçün paneli yeniləyin.",
  "The server could not complete the request.": "Server sorğunu tamamlaya bilmədi.",
  "Select a vehicle with enough cargo capacity.": "Yükün çəkisinə uyğun maşın seçin.",
  "This vehicle or courier is already assigned to an open shipment.": "Bu maşın və ya kuryer artıq başqa aktiv yükə təyin edilib.",
  "Enter a cargo description of 1 to 80 characters.": "Yükün təsviri 1–80 simvol arasında olmalıdır.",
  "Enter a positive whole number for weight.": "Çəki üçün müsbət tam ədəd daxil edin.",
  "No alternative route is available.": "Alternativ marşrut mövcud deyil.",
  "Rerouting is available while the shipment is in transit.": "Marşrutu yük yolda olarkən dəyişə bilərsiniz.",
  "The database is unavailable. Try again.": "Verilənlər bazası əlçatan deyil. Yenidən cəhd edin.",
  "Shipment created": "Yük yaradıldı", "Cargo verified and loaded": "Yük yoxlanıldı və maşına yükləndi",
  "Vehicle departed": "Maşın yola düşdü", "Checkpoint reached": "Məntəqəyə çatıldı",
  "Delivery confirmed": "Təhvil təsdiqləndi", "Caspian Sea": "Xəzər dənizi",
  "Baku Central Hub": "Bakı Mərkəzi Anbarı", "Absheron Distribution Hub": "Abşeron Paylama Anbarı",
  "Baku": "Bakı", "Sumqayit": "Sumqayıt", "Coastal corridor": "Sahil dəhlizi",
  "Inland bypass": "Alternativ daxili yol", "Eastbound express": "Şərq ekspres yolu",
  "South connector": "Cənub bağlantısı", "Bilajari interchange": "Biləcəri yol qovşağı",
  "Jeyranbatan checkpoint": "Ceyranbatan məntəqəsi", "Sumqayit receiving dock": "Sumqayıt qəbul məntəqəsi",
  "Khirdalan bypass": "Xırdalan dolama yolu", "Saray checkpoint": "Saray məntəqəsi",
  "Eastbound junction": "Şərq yol qovşağı", "City entry checkpoint": "Şəhər giriş məntəqəsi",
  "Baku receiving dock": "Bakı qəbul məntəqəsi", "South interchange": "Cənub yol qovşağı",
  "Ring road checkpoint": "Dairəvi yol məntəqəsi",
  "Street map": "Küçə xəritəsi", "Schematic": "Sxem", "Loading street map…": "Küçə xəritəsi yüklənir…",
  "Street map unavailable. Showing the schematic.": "Küçə xəritəsi əlçatan deyil. Sxem göstərilir.",
  "Approximate demo route": "Təxmini demo marşrutu", "Active route": "Aktiv marşrut", "Alternative route": "Alternativ marşrut",
  "Board views": "Panel bölmələri", "Dispatch": "Dispetçer", "Fleet & network": "Maşın parkı və şəbəkə",
  "Vehicle roster": "Maşın siyahısı", "Warehouse network": "Anbar şəbəkəsi",
  "Plate": "Nömrə", "Capacity": "Tutum", "Active shipment": "Aktiv yük",
  "Available": "Boşdur", "View shipment": "Yükə bax",
  "Delivery stages": "Çatdırılma mərhələləri", "Export CSV": "CSV ixrac et",
  "No tracking events yet.": "İzləmə qeydi yoxdur.",
};

// Approximate demo coordinates, ordered by SQLite route_stops.step.
const mapRoutes = {
  1: [[40.389, 49.848], [40.442, 49.786], [40.548, 49.653], [40.588, 49.654]],
  2: [[40.389, 49.848], [40.455, 49.739], [40.532, 49.711], [40.588, 49.654]],
  3: [[40.463, 49.747], [40.449, 49.789], [40.416, 49.824], [40.395, 49.862]],
  4: [[40.463, 49.747], [40.418, 49.752], [40.377, 49.806], [40.395, 49.862]],
};
let mapMode = "street";

const t = (text) => language === "az" && Object.hasOwn(azerbaijani, text) ? azerbaijani[text] : text;
const staticTexts = [...document.querySelectorAll("[data-text], [data-label], [data-placeholder]")].map((node) => {
  const attribute = node.hasAttribute("data-label") ? "aria-label" : node.hasAttribute("data-placeholder") ? "placeholder" : null;
  return { node, attribute, source: attribute ? node.getAttribute(attribute) : node.textContent };
});

function applyLanguage() {
  document.documentElement.lang = language;
  document.title = "RouteLedger | " + t("Dispatch board");
  $("language").value = language;
  for (const { node, attribute, source } of staticTexts) {
    if (attribute) node.setAttribute(attribute, t(source));
    else node.textContent = t(source);
  }
  if ($("notice").dataset.message) message($("notice"), $("notice").dataset.message);
  if (board) renderBoard();
  else $("queue").textContent = t($("reload").hidden ? "Loading shipments…" : "Shipments unavailable.");
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

async function request(path, payload) {
  const response = await fetch(path, payload === undefined ? {} : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "The server could not complete the request.");
  }
  return response.json();
}

function message(node, text = "") {
  node.dataset.message = text;
  node.textContent = t(text);
  node.hidden = !text;
}

function badge(status) {
  const label = element("span", t(status), "badge");
  label.dataset.status = status;
  return label;
}

function renderBoard() {
  const search = $("search").value.trim().toLocaleLowerCase(language);
  const visible = board.shipments.filter((s) =>
    (!$("filter").value || s.status === $("filter").value) &&
    [s.id, "RL-" + s.id, s.cargo, s.destination, t(s.destination), s.plate]
      .some((value) => String(value).toLocaleLowerCase(language).includes(search)));
  if (!visible.some((s) => s.id === selected)) {
    selected = visible[0]?.id;
    inspectedStep = undefined;
    stopPlayback();
  }
  const stat = (count, label) => {
    const node = element("div", undefined, "stat");
    node.append(element("strong", count), element("span", t(label)));
    return node;
  };
  const count = (status) => board.shipments.filter((s) => s.status === status).length;
  $("stats").replaceChildren(
    stat(board.shipments.length, "Total shipments"),
    stat(count("In transit"), "In transit"),
    stat(count("Delivered"), "Delivered"),
  );
  $("queue").replaceChildren(...visible.map((s) => {
    const row = element("button", undefined, "shipment");
    row.type = "button";
    row.setAttribute("aria-pressed", String(s.id === selected));
    row.append(element("strong", "RL-" + s.id), badge(s.status), element("small", s.cargo + " / " + t(s.destination)));
    row.addEventListener("click", () => {
      if (busy) return;
      stopPlayback();
      inspectedStep = undefined;
      selected = s.id;
      renderBoard();
      $("queue").querySelector('[aria-pressed="true"]')?.focus();
    });
    return row;
  }));
  if (!visible.length) $("queue").textContent = t("No shipments match this filter.");
  renderShipment(visible.find((s) => s.id === selected));
  renderFleet();
}

function showView(fleet) {
  if (fleet) stopPlayback();
  $("dispatch-panel").hidden = fleet;
  $("fleet-panel").hidden = !fleet;
  $("dispatch-view").setAttribute("aria-pressed", String(!fleet));
  $("fleet-view").setAttribute("aria-pressed", String(fleet));
}

function renderFleet() {
  const panel = $("fleet-panel");
  const heading = element("h2", t("Fleet & network"));
  heading.id = "fleet-heading";
  const grid = element("div", undefined, "fleet-grid");
  const roster = element("section");
  const scroll = element("div", undefined, "scroll");
  const table = element("table", undefined, "fleet-table");
  const head = table.createTHead().insertRow();
  for (const label of ["Plate", "Capacity", "Status", "Active shipment"]) {
    const cell = element("th", t(label));
    cell.scope = "col";
    head.append(cell);
  }
  const body = table.createTBody();
  const assignments = new Map(board.shipments.filter((shipment) => shipment.status !== "Delivered")
    .map((shipment) => [shipment.vehicle_id, shipment]));
  for (const vehicle of board.vehicles) {
    const shipment = assignments.get(vehicle.id);
    const row = body.insertRow();
    row.insertCell().append(element("strong", vehicle.plate), element("span", vehicle.model, "event-note"));
    row.insertCell().textContent = new Intl.NumberFormat(language).format(vehicle.capacity_kg) + " " + t("kg");
    row.insertCell().append(badge(shipment?.status || "Available"));
    if (shipment) {
      const button = element("button", "RL-" + shipment.id, "shipment-link");
      button.type = "button";
      button.setAttribute("aria-label", t("View shipment") + " RL-" + shipment.id);
      button.addEventListener("click", () => {
        if (busy) return;
        selected = shipment.id;
        inspectedStep = undefined;
        $("search").value = $("filter").value = "";
        showView(false);
        renderBoard();
        $("queue").querySelector('[aria-pressed="true"]')?.focus();
      });
      row.insertCell().append(button);
    } else row.insertCell().textContent = "—";
  }
  scroll.append(table);
  roster.append(element("h3", t("Vehicle roster")), scroll);

  const network = element("section");
  network.append(element("h3", t("Warehouse network")));
  const hubs = new Set(board.routes.map((route) => route.warehouse));
  for (const name of hubs) {
    const hub = element("article", undefined, "hub");
    hub.append(element("h4", t(name)));
    for (const route of board.routes.filter((item) => item.warehouse === name)) {
      const line = element("div", undefined, "hub-route");
      line.append(element("span", t(route.name) + " → " + t(route.destination)),
        element("span", route.minutes + " " + t("min"), "meta"));
      hub.append(line);
    }
    network.append(hub);
  }
  grid.append(roster, network);
  panel.replaceChildren(heading, grid);
}

function renderShipment(s) {
  mapObserver?.disconnect();
  const token = ++historyRequest;
  const detail = $("detail");
  detail.replaceChildren();
  if (!s) return;
  const stops = board.stops.filter((stop) => stop.route_id === s.route_id);
  const current = stops.find((stop) => stop.step === s.step);
  const header = element("div", undefined, "sectionhead");
  header.append(element("h2", s.cargo), badge(s.status));
  const meta = element("p", [t(s.warehouse) + " → " + t(s.destination), s.plate, s.courier, s.weight_kg + " " + t("kg")].join("  /  "), "meta");
  const stages = element("ol", undefined, "stages");
  stages.setAttribute("aria-label", t("Delivery stages"));
  const stage = statuses.indexOf(s.status);
  statuses.forEach((status, index) => {
    const item = element("li", t(status));
    item.dataset.state = index <= stage ? "reached" : "pending";
    if (index === stage) item.setAttribute("aria-current", "step");
    stages.append(item);
  });

  const figure = element("figure", undefined, "map");
  const canvas = element("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const mapSurface = element("div", undefined, "map-surface");
  const tiles = element("div", undefined, "map-tiles");
  tiles.setAttribute("aria-hidden", "true");
  const credit = element("a", "© OpenStreetMap contributors", "map-credit");
  credit.href = "https://www.openstreetmap.org/copyright";
  credit.target = "_blank";
  credit.rel = "noopener noreferrer";
  credit.hidden = true;
  const mode = element("button", t("Schematic"), "map-mode");
  mode.type = "button";
  mode.addEventListener("click", () => {
    mapMode = mapMode === "street" ? "schematic" : "street";
    updateMap();
  });
  const caption = element("figcaption");
  const inspection = element("span");
  inspection.setAttribute("aria-live", "polite");
  const mapStatus = element("span", t("Simulated route"));
  mapStatus.setAttribute("role", "status");
  caption.append(mapStatus, inspection);
  mapSurface.append(tiles, canvas, credit, mode);
  const markers = stops.map((stop) => {
    const state = stop === current ? "Current checkpoint" : stop.step < current.step ? "Passed checkpoint" : "Upcoming checkpoint";
    const marker = element("button", String(stop.step + 1), "map-marker");
    marker.type = "button";
    marker.setAttribute("aria-label", t(state) + " " + (stop.step + 1) + " — " + t(stop.label));
    marker.dataset.state = state;
    marker.addEventListener("click", () => {
      inspectedStep = stop.step;
      inspectCheckpoint();
    });
    mapSurface.append(marker);
    return marker;
  });
  function inspectCheckpoint() {
    const viewed = stops.find((stop) => stop.step === inspectedStep) || current;
    const state = viewed === current ? "Current checkpoint" : viewed.step < current.step ? "Passed checkpoint" : "Upcoming checkpoint";
    inspection.textContent = t(state) + " " + (viewed.step + 1) + "/" + stops.length + " — " + t(viewed.label);
    markers.forEach((marker, index) => marker.setAttribute("aria-pressed", String(stops[index] === viewed)));
  }
  inspectCheckpoint();
  figure.append(mapSurface, caption);
  const route = element("div", undefined, "routebar");
  route.append(element("strong", t(s.route)), element("span", t("Estimated route duration") + ": " + s.minutes + " " + t("min"), "meta"));

  const actions = element("div", undefined, "actions");
  if (s.status === "Delivered") {
    actions.append(element("strong", t("Delivery complete")));
  } else {
    const next = ["Mark loaded", "Dispatch vehicle", s.step === stops.length - 2 ? "Confirm delivery" : "Next checkpoint"];
    const advance = element("button", t(next[statuses.indexOf(s.status)]), "primary");
    advance.addEventListener("click", () => runAction(s.id, "advance"));
    actions.append(advance);
    if (s.status === "In transit") {
      const reroute = element("button", t("Simulate road closure"));
      reroute.addEventListener("click", () => runAction(s.id, "reroute"));
      const play = element("button");
      play.dataset.playback = "";
      play.addEventListener("click", () => {
        if (playbackId === s.id) stopPlayback();
        else {
          playbackId = s.id;
          schedulePlayback();
        }
        updatePlaybackControl();
      });
      actions.append(reroute, play);
    }
  }

  const history = element("section", undefined, "history");
  const sql = element("details");
  sql.append(element("summary", t("Show SQL query")), element("pre", board.sql + ";"));
  const result = element("div", t("Loading tracking history…"), "scroll");
  const historyHead = element("div", undefined, "sectionhead");
  const exportButton = element("button", t("Export CSV"));
  exportButton.type = "button";
  exportButton.disabled = true;
  historyHead.append(element("h3", t("Tracking history")), exportButton);
  history.append(historyHead, sql, result);
  detail.append(header, meta, stages, figure, route, actions, history);
  updatePlaybackControl();
  const alternate = board.routes.find((r) => r.id !== s.route_id && r.destination === s.destination && r.warehouse === s.warehouse);
  const alternativeStops = board.stops.filter((stop) => stop.route_id === alternate?.id);
  let frameVersion = 0;
  function updateMap() {
    const version = ++frameVersion;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const street = mapMode === "street" && mapRoutes[s.route_id]?.length === stops.length;
    const draw = (projection) => {
      const point = projection
        ? (stop) => projection.project(mapRoutes[stop.route_id][stop.step])
        : ({ x, y }) => [13 + (w - 26) * x / 100, 10 + (h - 30) * y / 100];
      markers.forEach((marker, i) => {
        const [x, y] = point(stops[i]);
        marker.style.left = x + "px";
        marker.style.top = y + "px";
      });
      drawMap(canvas, stops, current, s, point, alternativeStops, Boolean(projection));
    };
    credit.hidden = true;
    tiles.replaceChildren();
    draw();
    mode.textContent = t(street ? "Schematic" : "Street map");
    mapStatus.textContent = t(street ? "Loading street map…" : "Simulated route");
    if (!street || !w || !h) return;
    const routes = [mapRoutes[s.route_id], mapRoutes[alternate?.id]].filter(Boolean);
    const projection = streetProjection(routes.flat(), w, h);
    loadTiles(projection).then((images) => {
      if (!figure.isConnected || version !== frameVersion) return;
      tiles.replaceChildren(...images);
      credit.hidden = false;
      draw(projection);
      mapStatus.textContent = [t("Approximate demo route"), t("Active route") + " ━", t("Alternative route") + " ┄"].join(" / ");
    }).catch(() => {
      if (!figure.isConnected || version !== frameVersion) return;
      mapStatus.textContent = t("Street map unavailable. Showing the schematic.");
    });
  }
  mapObserver = new ResizeObserver(updateMap);
  mapObserver.observe(canvas);
  loadHistory(s.id, token, result, exportButton);
}

function exportHistory(id, rows) {
  const fields = ["event_id", "shipment", "plate", "courier", "status", "route", "checkpoint", "note", "recorded_at"];
  const escape = (value) => {
    const text = String(value ?? "");
    const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const csv = [fields, ...rows.map((row) => fields.map((field) => row[field]))]
    .map((row) => row.map(escape).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = element("a");
  link.href = url;
  link.download = "RouteLedger-RL-" + id + "-history.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function loadHistory(id, token, result, exportButton) {
  try {
    const rows = await request("/api/history/" + id);
    if (historyRequest !== token) return;
    if (!rows.length) {
      result.textContent = t("No tracking events yet.");
      return;
    }
    exportButton.disabled = false;
    exportButton.onclick = () => exportHistory(id, rows);
    const table = element("table");
    const head = table.createTHead().insertRow();
    ["Event / time", "Status", "Route / checkpoint"].forEach((label) => {
      const cell = element("th", t(label));
      cell.scope = "col";
      head.append(cell);
    });
    const body = table.createTBody();
    for (const row of rows) {
      const tr = body.insertRow();
      const date = new Date(row.recorded_at);
      const time = new Intl.DateTimeFormat(language === "az" ? "az-AZ" : "en-GB", { dateStyle: "short", timeStyle: "medium" }).format(date);
      tr.insertCell().textContent = "#" + row.event_id + " / " + time;
      tr.insertCell().textContent = t(row.status);
      const cell = tr.insertCell();
      const note = language === "az" && row.note.startsWith("Route switched to ")
        ? "Simulyasiya edilən maneəyə görə marşrut dəyişdi — " + t(row.route)
        : t(row.note);
      cell.append(element("strong", t(row.checkpoint)), element("span", t(row.route) + " / " + note, "event-note"));
    }
    result.replaceChildren(table);
  } catch {
    if (historyRequest !== token) return;
    const retry = element("button", t("Retry history"));
    retry.addEventListener("click", () => loadHistory(id, token, result, exportButton), { once: true });
    result.replaceChildren(element("p", t("Could not load the tracking history.")), retry);
  }
}

function streetProjection(coordinates, width, height) {
  const project = ([lat, lon]) => [
    (lon + 180) / 360,
    (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2,
  ];
  const points = coordinates.map(project);
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const scale = Math.min((width - 90) / (bounds[2] - bounds[0]), (height - 104) / (bounds[3] - bounds[1]));
  const zoom = Math.max(0, Math.min(14, Math.floor(Math.log2(scale / 256))));
  const size = scale / 2 ** zoom;
  const left = (bounds[0] + bounds[2]) * scale / 2 - width / 2;
  const top = (bounds[1] + bounds[3]) * scale / 2 - height / 2;
  return {
    zoom, size, left, top, width, height,
    project: (coordinate) => {
      const [x, y] = project(coordinate);
      return [x * scale - left, y * scale - top];
    },
  };
}

function loadTiles({ zoom, size, left, top, width, height }) {
  const pending = [];
  for (let x = Math.floor(left / size); x < Math.ceil((left + width) / size); x++) {
    for (let y = Math.floor(top / size); y < Math.ceil((top + height) / size); y++) {
      const tile = new Image();
      tile.alt = "";
      tile.style.left = (x * size - left) + "px";
      tile.style.top = (y * size - top) + "px";
      tile.style.width = tile.style.height = Math.ceil(size) + 1 + "px";
      pending.push(new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Map tile timeout")), 4500);
        tile.onload = () => { clearTimeout(timer); resolve(tile); };
        tile.onerror = () => { clearTimeout(timer); reject(new Error("Map tile unavailable")); };
        tile.src = "https://tile.openstreetmap.org/" + zoom + "/" + x + "/" + y + ".png";
      }));
    }
  }
  return Promise.all(pending);
}

function drawMap(canvas, stops, current, shipment, point, alternateStops, street) {
  const { width: w, height: h } = canvas.getBoundingClientRect();
  if (!w || !h) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  const style = getComputedStyle(canvas);
  const color = (token) => style.getPropertyValue("--" + token).trim();
  const path = (points, fill, stroke, width = 1) => {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...point(p));
    if (fill) { ctx.closePath(); ctx.fillStyle = color(fill); ctx.fill(); }
    if (stroke) { ctx.strokeStyle = color(stroke); ctx.lineWidth = width; ctx.stroke(); }
  };
  const xy = (pairs) => pairs.map(([x, y]) => ({ x, y }));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (!street) {
    ctx.strokeStyle = color("cartography");
    ctx.lineWidth = .6;
    for (let x = 0; x < w; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    path(xy([[22,-10],[28,15],[39,22],[55,23],[69,40],[91,42],[93,60],[104,66],[109,-10]]), "water", "coast");
    for (const road of [
      [[-3,49],[21,48],[35,56],[51,53],[64,61],[86,65],[99,84]],
      [[8,92],[24,69],[42,68],[60,83],[89,86],[102,93]],
      [[18,12],[19,34],[33,39],[46,39],[54,54],[64,68],[61,94]],
      [[31,100],[46,80],[49,53],[38,35],[22,20],[3,24]],
    ]) path(xy(road), null, "coast");
  }
  if (alternateStops.length && (!street || mapRoutes[alternateStops[0].route_id]?.length === alternateStops.length)) {
    ctx.setLineDash([5, 6]);
    path(alternateStops, null, street ? "ink" : "coast", street ? 3 : 2);
    ctx.setLineDash([]);
  }
  path(stops, null, "ink", 8);
  path(stops, null, "green", 3);
  const [x, y] = point(current);
  const label = "RL-" + shipment.id;
  ctx.font = "bold 13px " + style.getPropertyValue("--font");
  const labelWidth = ctx.measureText(label).width + 16;
  const labelX = Math.min(w - labelWidth - 7, Math.max(7, x - labelWidth / 2));
  ctx.fillStyle = color("green");
  ctx.fillRect(labelX, y - 47, labelWidth, 22);
  ctx.fillStyle = color("ink");
  ctx.fillText(label, labelX + 8, y - 31);
  ctx.fillStyle = color("white");
  ctx.font = "12px " + style.getPropertyValue("--font");
  if (!street) {
    const sea = t("Caspian Sea");
    ctx.fillText(sea, w - ctx.measureText(sea).width - 16, 21);
  }
}

function updatePlaybackControl() {
  const button = $("detail").querySelector("[data-playback]");
  if (button) button.textContent = t(playbackId === selected ? "Pause simulation" : "Play simulation");
}

function stopPlayback() {
  clearTimeout(playbackTimer);
  playbackId = undefined;
  updatePlaybackControl();
}

function schedulePlayback() {
  clearTimeout(playbackTimer);
  playbackTimer = setTimeout(() => {
    const shipment = board.shipments.find((item) => item.id === playbackId);
    if (!shipment || shipment.id !== selected || shipment.status !== "In transit") {
      stopPlayback();
      return;
    }
    runAction(shipment.id, "advance", true);
  }, 2500);
}

function setBusy(value) {
  busy = value;
  document.querySelectorAll("#open-create, #filter, #search, #language, .actions button, #new-shipment button").forEach((button) => {
    button.disabled = value;
  });
}

async function refresh() {
  board = await request("/api/board");
  renderBoard();
  $("open-create").disabled = false;
}

async function runAction(id, action, automated = false) {
  if (busy) return;
  if (!automated) stopPlayback();
  const hadPlaybackFocus = document.activeElement?.hasAttribute("data-playback");
  setBusy(true);
  message($("notice"));
  try {
    await request("/api/action", { shipment_id: id, action });
    $("filter").value = "";
    inspectedStep = undefined;
    await refresh();
    if (automated && board.shipments.some((shipment) => shipment.id === id && shipment.status === "In transit")) schedulePlayback();
    else if (automated) stopPlayback();
    if (!automated || hadPlaybackFocus) {
      const selector = automated ? "[data-playback]" : ".actions button";
      ($("detail").querySelector(selector) || $("detail").querySelector("summary"))?.focus();
    }
  } catch (error) {
    stopPlayback();
    message($("notice"), error.message);
    $("reload").hidden = false;
  } finally {
    setBusy(false);
  }
}

function options(name, records, label, available = () => true) {
  const select = $("new-shipment").elements[name];
  const placeholder = element("option", t("Choose " + name.replace("_id", "")));
  placeholder.value = "";
  select.replaceChildren(placeholder, ...records.map((record) => {
    const option = element("option", label(record) + (available(record) ? "" : " / " + t("Assigned")));
    option.value = record.id;
    option.disabled = !available(record);
    return option;
  }));
}

$("open-create").addEventListener("click", () => {
  stopPlayback();
  $("new-shipment").reset();
  message($("form-error"));
  const open = board.shipments.filter((s) => s.status !== "Delivered");
  options("route_id", board.routes, (r) => t(r.warehouse) + " → " + t(r.destination) + " / " + t(r.name));
  options("vehicle_id", board.vehicles, (v) => v.plate + " / " + v.capacity_kg + " " + t("kg"), (v) => !open.some((s) => s.vehicle_id === v.id));
  options("courier_id", board.couriers, (c) => c.name, (c) => !open.some((s) => s.courier_id === c.id));
  $("create").showModal();
});
$("close-create").addEventListener("click", () => $("create").close());
$("create").addEventListener("cancel", (event) => { if (busy) event.preventDefault(); });
$("filter").addEventListener("change", () => { if (board) renderBoard(); });
$("search").addEventListener("input", () => { if (board) renderBoard(); });
$("language").addEventListener("change", () => {
  language = $("language").value;
  try { localStorage.setItem("routeledger-language", language); } catch { /* Optional storage. */ }
  applyLanguage();
});
$("new-shipment").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return;
  setBusy(true);
  message($("form-error"));
  const payload = Object.fromEntries(new FormData(event.currentTarget));
  for (const key of ["weight_kg", "route_id", "vehicle_id", "courier_id"]) payload[key] = Number(payload[key]);
  try {
    const { id } = await request("/api/shipments", payload);
    selected = id;
    $("filter").value = "";
    $("search").value = "";
    inspectedStep = undefined;
    $("create").close();
    try {
      showView(false);
      await refresh();
      $("queue").querySelector('[aria-pressed="true"]')?.focus();
    } catch (error) {
      message($("notice"), "Shipment saved. Reload the board to view it.");
      $("reload").hidden = false;
    }
  } catch (error) {
    message($("form-error"), error.message);
  } finally {
    setBusy(false);
  }
});

async function loadBoard() {
  stopPlayback();
  $("reload").hidden = true;
  message($("notice"));
  try {
    await refresh();
  } catch {
    if (!board) $("queue").textContent = t("Shipments unavailable.");
    message($("notice"), "Could not load the dispatch board. Check that the local server is running.");
    $("reload").hidden = false;
  }
}
$("reload").addEventListener("click", loadBoard);
$("dispatch-view").addEventListener("click", () => { if (!busy) showView(false); });
$("fleet-view").addEventListener("click", () => { if (board && !busy) showView(true); });
applyLanguage();
loadBoard();
