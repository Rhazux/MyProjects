const { el, download, status } = Studio;
function row(values) {
  const r = document.createElement("div");
  r.className = "row";
  ["Service", "Arrival", "Departure"].forEach((name, i) => {
    const l = document.createElement("label"),
      n = document.createElement("input");
    n.type = i ? "time" : "text";
    n.maxLength = 32;
    n.value = values[i];
    l.textContent = name;
    l.append(n);
    r.append(l);
  });
  const b = document.createElement("button");
  b.textContent = "Remove";
  b.onclick = () => {
    r.remove();
    draw();
  };
  r.append(b);
  el("rows").append(r);
}
let report;
function draw() {
  const rows = [...el("rows").children].map((r) =>
    [...r.querySelectorAll("input")].map((n) => n.value),
  );
  el("add").disabled = rows.length >= 60;
  try {
    report = StationBoard.plan(rows, el("delay").valueAsNumber);
    status("");
    el("export").disabled = false;
  } catch (e) {
    status(e.message + " Showing the last valid board.");
    el("export").disabled = true;
    return;
  }
  el("count").textContent =
    report.count + " platform" + (report.count === 1 ? "" : "s");
  el("lanes").replaceChildren();
  const min = Math.min(...report.trains.map((t) => t.start)),
    max = Math.max(...report.trains.map((t) => t.release));
  for (let i = 1; i <= report.count; i++) {
    const lane = document.createElement("div"),
      track = document.createElement("div");
    lane.className = "lane";
    track.className = "track";
    lane.append("P" + i, track);
    report.trains
      .filter((t) => t.platform === i)
      .forEach((t) => {
        const train = document.createElement("span");
        train.className = "train";
        train.style.left = (100 * (t.start - min)) / (max - min) + "%";
        train.style.width = (100 * (t.release - t.start)) / (max - min) + "%";
        train.textContent = t.name;
        train.title =
          t.name +
          " · " +
          StationBoard.clock(t.start) +
          "–" +
          StationBoard.clock(t.release);
        track.append(train);
      });
    el("lanes").append(lane);
  }
  const p = report.peak;
  el("peak").textContent = p
    ? "Peak " +
      StationBoard.clock(p.start) +
      "–" +
      StationBoard.clock(p.end) +
      " · " +
      p.names.join(", ")
    : "No services scheduled.";
}
el("rows").oninput = el("delay").oninput = draw;
el("add").onclick = () => {
  const used = new Set(
    [...el("rows").children].map((r) => r.querySelector("input").value),
  );
  let n = 1;
  while (used.has("Service " + n)) n++;
  row(["Service " + n, "08:15", "08:25"]);
  draw();
};
el("export").onclick = () =>
  download(
    "platform-zero-board.json",
    JSON.stringify(report, null, 2),
    "application/json",
  );
el("reset").onclick = () => {
  el("delay").value = 0;
  el("rows").replaceChildren();
  [
    ["Elm", "08:00", "08:10"],
    ["Birch", "08:05", "08:15"],
    ["Ash", "08:10", "08:20"],
  ].forEach(row);
  draw();
};
el("reset").click();
