const $ = World.get,
  stage = $("exhibit"),
  a = World.add,
  flight = World.animator(),
  wave = World.animator();
let cave,
  pos,
  display,
  found,
  history,
  revealed = [],
  pulse = -1,
  origin,
  busy = false,
  wing = 0;
const X = (x) => 54 + (x + 0.5) * 54,
  Y = (y) => 30 + (y + 0.5) * 48;
function draw() {
  stage.innerHTML =
    '<defs><radialGradient id="stone"><stop stop-color="#213743"/><stop offset="1" stop-color="#0d1926"/></radialGradient><linearGradient id="gem" x2="1" y2="1"><stop stop-color="#ffe2f2"/><stop offset=".5" stop-color="#a8d7f0"/><stop offset="1" stop-color="#827bcc"/></linearGradient></defs>';
  a(stage, "rect", { width: 760, height: 420, fill: "url(#stone)" });
  for (let i = 0; i < 72; i++) {
    const x = (i * 127 + 11) % 760,
      y = (i * 71) % 420;
    a(stage, "path", {
      d: `M${x} ${y}l9 -3 8 4`,
      fill: "none",
      stroke: "#36505b",
      opacity: 0.34,
    });
  }
  for (let i = 0; i < 14; i++) {
    const x = i * 59,
      depth = 18 + ((i * 13) % 43);
    a(stage, "path", {
      d: `M${x - 12} 0l20 ${depth} 12 -${depth}Z`,
      fill: "#40515c",
      opacity: 0.7,
    });
  }
  const echo = new Map(revealed.map((v) => [v.x + "," + v.y, v.d]));
  for (let y = 0; y < cave.rows.length; y++)
    for (let x = 0; x < cave.rows[y].length; x++) {
      const key = x + "," + y,
        d = echo.get(key);
      let light = 0;
      if (pulse >= 0 && d !== undefined) {
        const age = pulse - d * 0.14;
        if (age >= 0) light = Math.max(0, 1 - age / 1.05);
      }
      const nearby = Math.hypot(display.x - x, display.y - y);
      const opacity = Math.max(
        light,
        nearby < 1.6 ? 0.7 * (1 - nearby / 2) : 0,
      );
      if (!opacity) continue;
      const left = X(x) - 26,
        top = Y(y) - 23,
        wall = cave.rows[y][x] === "#";
      a(stage, "path", {
        d: wall
          ? `M${left} ${top + 8} l8 -7 33 1 11 7 -2 29 -12 7 -34 -3Z`
          : `M${left + 3} ${top + 4} h46 v37 h-46Z`,
        fill: wall ? "#5d7683" : "#183943",
        stroke: wall ? "#a4d3cd" : "#31545b",
        "stroke-width": wall ? 2 : 1,
        opacity,
      });
      if (cave.crystals.includes(key) && !found.has(key))
        a(stage, "path", {
          d: `M${X(x) - 10} ${Y(y)}l8 -16 10 5 5 11 -12 12Z`,
          fill: "url(#gem)",
          stroke: "#c9f8fb",
          opacity,
        });
    }
  const trail = history.map((p) => X(p.x) + "," + Y(p.y)).join(" ");
  a(stage, "polyline", {
    points: trail,
    fill: "none",
    stroke: "#baba8f",
    "stroke-width": 2,
    "stroke-dasharray": "3 6",
    opacity: 0.55,
  });
  a(stage, "circle", {
    cx: X(cave.entrance.x),
    cy: Y(cave.entrance.y),
    r: 19,
    fill: "none",
    stroke: "#e7cf9f",
    "stroke-dasharray": "3 3",
  });
  if (pulse >= 0) {
    for (let i = 0; i < 2; i++) {
      const r = (pulse - i * 0.16) * 180;
      if (r > 1)
        a(stage, "circle", {
          "data-echo": i,
          cx: X(origin.x),
          cy: Y(origin.y),
          r,
          stroke: "#a1edda",
          "stroke-width": 2,
          fill: "none",
          opacity: Math.max(0, 1 - pulse / 1.55),
        });
    }
  }
  const g = a(stage, "g", {
    id: "bat",
    transform: `translate(${X(display.x)} ${Y(display.y)})`,
  });
  const flap = Math.sin(wing) * 5;
  a(g, "path", {
    d: `M0 0 Q-10 -12 -24 ${-6 + flap} Q-17 -2 -17 6 Q-9 2 -6 11 L0 7 L6 11 Q9 2 17 6 Q17 -2 24 ${-6 + flap} Q10 -12 0 0Z`,
    fill: "#dcad92",
    stroke: "#412d3f",
    "stroke-width": 2,
  });
  a(g, "path", {
    d: "M-5 -3l-2 -8 6 4 5 -4 1 8q-4 8 -10 0",
    fill: "#efe6cb",
    stroke: "#493943",
  });
  $("measure").value =
    found.size +
    " / " +
    cave.crystals.length +
    " crystals · " +
    (history.length - 1) +
    " chambers flown";
}
function ping() {
  origin = { ...pos };
  revealed = Model.survey(cave, pos, +$("reach").value);
  wave.start(
    1.7,
    (t) => {
      pulse = t * 1.7;
      draw();
    },
    () => {
      pulse = -1;
      draw();
    },
  );
  Studio.status("Echo sent into the connected galleries.");
}
function move(dir) {
  if (busy) return;
  const next = Model.advance(cave, pos, dir);
  if (!next) {
    ping();
    Studio.status("Rock face ahead. Try another opening.");
    return;
  }
  const from = { ...pos };
  busy = true;
  flight.start(
    0.27,
    (t) => {
      display = {
        x: from.x + (next.x - from.x) * t,
        y: from.y + (next.y - from.y) * t,
      };
      wing = t * 12;
      draw();
    },
    () => {
      pos = next;
      display = { ...pos };
      history.push(pos);
      const k = pos.x + "," + pos.y;
      const crystal = cave.crystals.includes(k) && !found.has(k);
      if (crystal) found.add(k);
      busy = false;
      wing = 0;
      draw();
      Studio.status(
        found.size === cave.crystals.length &&
          pos.x === cave.entrance.x &&
          pos.y === cave.entrance.y
          ? "Survey complete. The bat returned with every crystal."
          : crystal
            ? "Crystal collected."
            : "Chamber entered.",
      );
    },
  );
}
function reset() {
  wave.stop();
  flight.stop();
  cave = Model.start(+$("cave").value);
  pos = { ...cave.entrance };
  display = { ...pos };
  history = [pos];
  found = new Set();
  busy = false;
  wing = 0;
  pulse = -1;
  draw();
  ping();
}
$("reach").oninput = () => {
  $("reachLabel").value = $("reach").value + " chambers";
};
$("reach").oninput();
$("cave").onchange = reset;
$("reset").onclick = reset;
$("ping").onclick = ping;
document
  .querySelectorAll("[data-dir]")
  .forEach((b) => (b.onclick = () => move(b.dataset.dir)));
stage.onkeydown = (e) => {
  const dir = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  }[e.key];
  if (dir || e.code === "Space") {
    e.preventDefault();
    dir ? move(dir) : ping();
  }
};
stage.onpointerdown = (e) => {
  const pt = World.point(stage, e),
    dx = Math.floor((pt.x - 54) / 54) - pos.x,
    dy = Math.floor((pt.y - 30) / 48) - pos.y;
  if (Math.abs(dx) + Math.abs(dy) === 1)
    move(dx === 1 ? "right" : dx === -1 ? "left" : dy === 1 ? "down" : "up");
  else ping();
};
$("export").onclick = () =>
  Studio.download(
    "cavern-survey.csv",
    [
      "step,chamber_x,chamber_y,landmark",
      ...history.map((p, i) =>
        [
          i,
          p.x,
          p.y,
          cave.crystals.includes(p.x + "," + p.y)
            ? "crystal"
            : p.x === cave.entrance.x && p.y === cave.entrance.y
              ? "entrance"
              : "passage",
        ].join(","),
      ),
    ].join("\n"),
    "text/csv",
  );
reset();
