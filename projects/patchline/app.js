const { desks, ports, classroom, trace, connect, disconnect } = Patchline;
const byId = (id) => document.getElementById(id);
let leads = classroom();
const history = [];
function keepPrevious() {
  history.push({ leads, desk: deskInput.value });
  if (history.length > 40) history.shift();
}
const deskInput = byId("desk"),
  portInput = byId("port");
desks.forEach((desk, i) => deskInput.add(new Option(desk.name, i)));
deskInput.value = "1";
const active = () => desks[Number(deskInput.value)];
function svg(tag, attributes, label) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes))
    node.setAttribute(key, value);
  if (label) node.textContent = label;
  byId("map").append(node);
}
function draw() {
  byId("map").replaceChildren();
  const label = (x, y, value, color = "#d6e9e5") =>
    svg(
      "text",
      { x, y, fill: color, "font-family": "monospace", "font-size": 14 },
      value,
    );
  label(14, 24, "WALL OUTLET");
  label(226, 24, "PATCH PANEL");
  label(524, 24, "SWITCH");
  desks.forEach((desk, i) => {
    const y = 66 + i * 70,
      selected = desk === active(),
      color = selected ? "#80f7c6" : "#b3c5c5";
    svg("line", {
      x1: 124,
      y1: y,
      x2: 226,
      y2: y,
      stroke: color,
      "stroke-width": selected ? 4 : 2,
    });
    label(14, y + 5, desk.name, color);
    label(230, y + 5, desk.panel, color);
    const port = leads[desk.panel],
      end = port ? 47 + ports.indexOf(port) * 28 : y + 15;
    const d = port
      ? "M292 " + y + " C390 " + y + ",430 " + end + ",515 " + end
      : "M292 " + y + " Q335 " + y + ",352 " + end;
    svg("path", {
      d,
      fill: "none",
      stroke: color,
      "stroke-width": selected ? 7 : 3,
    });
    if (selected)
      svg("path", { d, fill: "none", stroke: "#26413c", "stroke-width": 2 });
    if (!port) label(364, end + 4, "LOOSE", color);
  });
  ports.forEach((port, i) => {
    const y = 47 + i * 28,
      used = Object.values(leads).includes(port);
    svg("rect", {
      x: 514,
      y: y - 7,
      width: 14,
      height: 13,
      fill: used ? "#d6e9e5" : "#17292c",
      stroke: "#d6e9e5",
    });
    label(537, y + 4, port + (used ? " ●" : " ○"));
  });
}
function render(preferred) {
  byId("undo").disabled = !history.length;
  const desk = active();
  byId("trace").textContent = trace(leads, desk).join(" → ");
  byId("unplug").disabled = !leads[desk.panel];
  portInput.replaceChildren();
  ports.forEach((port) => {
    const owner = Object.keys(leads).find((panel) => leads[panel] === port);
    portInput.add(new Option(port + " · " + (owner || "free"), port));
  });
  portInput.value =
    preferred ||
    leads[desk.panel] ||
    ports.find((p) => !Object.values(leads).includes(p));
  draw();
}
deskInput.onchange = () => {
  byId("status").textContent = "";
  render();
};
byId("unplug").onclick = () => {
  keepPrevious();
  leads = disconnect(leads, active().panel);
  byId("status").textContent = "Lead unplugged. The fixed run stays connected.";
  render();
};
byId("attach").onclick = () => {
  try {
    const next = connect(leads, active().panel, portInput.value);
    if (leads[active().panel] !== portInput.value) keepPrevious();
    leads = next;
    byId("status").textContent =
      "Connected " + active().panel + " to " + portInput.value + ".";
    render();
  } catch (error) {
    byId("status").textContent = error.message;
  }
};
byId("undo").onclick = () => {
  const previous = history.pop();
  leads = previous.leads;
  deskInput.value = previous.desk;
  render();
  byId("status").textContent = "Previous cable position restored.";
};
byId("reset").onclick = () => {
  history.length = 0;
  leads = classroom();
  deskInput.value = "1";
  render();
  byId("status").textContent = "Classroom restored.";
};
render();
