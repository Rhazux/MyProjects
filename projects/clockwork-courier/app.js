const $ = World.get,
  stage = $("exhibit"),
  a = World.add,
  motion = World.animator(),
  sx = 88,
  sy = 67,
  ox = 67,
  oy = 37;
let rows,
  state,
  program = [],
  moving = false,
  loop = false;
function floor() {
  stage.innerHTML =
    '<defs><linearGradient id="stonewall" x2="0" y2="1"><stop stop-color="#647a6d"/><stop offset="1" stop-color="#344b45"/></linearGradient><pattern id="tiles" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#dbccb0"/><path d="M0 9L9 0l9 9-9 9Z" fill="#e5d9bb"/></pattern></defs>';
  a(stage, "rect", { width: 760, height: 420, fill: "#364940" });
  a(stage, "rect", {
    x: ox - 9,
    y: oy - 9,
    width: 7 * sx + 18,
    height: 5 * sy + 18,
    rx: 9,
    fill: "#ae9569",
    stroke: "#253d33",
    "stroke-width": 4,
  });
  rows.forEach((row, y) =>
    [...row].forEach((v, x) => {
      const px = ox + x * sx,
        py = oy + y * sy;
      if (v === "#") {
        a(stage, "rect", {
          x: px,
          y: py,
          width: sx,
          height: sy,
          fill: "url(#stonewall)",
          stroke: "#374e45",
        });
        a(stage, "path", {
          d: `M${px + 2} ${py + 5}h${sx - 4}m-${sx - 12} 12h${sx - 22}`,
          stroke: "#819082",
          opacity: 0.6,
        });
        if ((x + y) % 3 === 0) {
          a(stage, "rect", {
            x: px + 29,
            y: py + 21,
            width: 30,
            height: 23,
            rx: 2,
            fill: "#b39865",
            stroke: "#344d46",
            "stroke-width": 2,
          });
          a(stage, "path", {
            d: `M${px + 34} ${py + 39}l6 -9 5 5 6 -7 5 10Z`,
            fill: "#6e7864",
          });
        }
        return;
      }
      a(stage, "rect", {
        x: px,
        y: py,
        width: sx,
        height: sy,
        fill: "url(#tiles)",
        stroke: "#b3a78a",
      });
      if (v === "E") {
        a(stage, "rect", {
          x: px + 9,
          y: py + 8,
          width: sx - 18,
          height: sy - 16,
          rx: 8,
          fill: "#b9c9ae",
          stroke: "#638571",
          "stroke-width": 2,
        });
        a(
          stage,
          "text",
          {
            x: px + sx / 2,
            y: py + sy / 2 + 5,
            "text-anchor": "middle",
            fill: "#38594c",
            "font-family": "monospace",
            "font-size": 15,
          },
          "EXIT",
        );
      }
      if (v === "*") {
        const stamped = state.seals.includes(x + "," + y);
        a(stage, "circle", {
          "data-seal": x + "," + y,
          cx: px + sx / 2,
          cy: py + sy / 2,
          r: 17,
          fill: stamped ? "#428371" : "#b5734f",
          stroke: "#725b42",
          "stroke-width": 3,
        });
        a(stage, "path", {
          d: `M${px + sx / 2} ${py + sy / 2 - 9}l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z`,
          fill: "#ffdfa0",
        });
      }
    }),
  );
  const path = [{ x: 1, y: 1 }, ...state.history];
  a(stage, "polyline", {
    points: path
      .map((p) => ox + (p.x + 0.5) * sx + "," + (oy + (p.y + 0.5) * sy))
      .join(" "),
    fill: "none",
    stroke: "#b26f4c",
    "stroke-width": 2,
    "stroke-dasharray": "3 5",
  });
  const courier = a(stage, "g", { id: "courier" });
  courier.innerHTML =
    '<ellipse cx="0" cy="8" rx="21" ry="12" fill="#504d40" opacity=".3"/><g stroke="#443f33" stroke-width="2"><rect x="-15" y="-16" width="10" height="8" rx="2" fill="#535952"/><rect x="-15" y="8" width="10" height="8" rx="2" fill="#535952"/><rect x="-14" y="-12" width="28" height="24" rx="7" fill="#c19a55"/><rect x="4" y="-8" width="13" height="16" rx="4" fill="#e8c981"/><circle cx="11" cy="-4" r="2" fill="#4a6458"/><circle cx="11" cy="4" r="2" fill="#4a6458"/><path d="M-11 0h-11" stroke-width="3"/><ellipse cx="-23" cy="0" rx="3" ry="7" fill="none"/></g>';
}
function paint(x, y, angle) {
  $("courier").setAttribute(
    "transform",
    `translate(${(ox + (x + 0.5) * sx).toFixed(2)} ${(oy + (y + 0.5) * sy).toFixed(2)}) rotate(${angle.toFixed(2)})`,
  );
}
function render() {
  floor();
  paint(state.x, state.y, state.dir * 90);
  $("measure").value =
    "Punch " +
    state.history.length +
    " / " +
    program.length +
    " · stamps " +
    state.seals.length +
    " / 2 · " +
    ["east", "south", "west", "north"][state.dir];
}
function controls() {
  $("stop").disabled = !loop;
  $("step").disabled =
    moving || Boolean(state.halt) || state.history.length >= program.length;
}
function rewind(announce = true) {
  motion.stop();
  moving = loop = false;
  state = Model.start();
  try {
    program = Model.parse($("code").value);
    if (announce) Studio.status("Tape rewound.");
  } catch (e) {
    program = [];
    Studio.status(e.message);
  }
  render();
  controls();
}
function once() {
  if (moving || state.halt || state.history.length >= program.length) return;
  const cmd = program[state.history.length],
    old = state,
    next = Model.advance(old, cmd, rows);
  moving = true;
  controls();
  let rotate = (next.dir - old.dir + 4) % 4;
  if (rotate === 3) rotate = -1;
  motion.start(
    loop ? 0.33 : 0.24,
    (t) => {
      const bounce =
        next.halt === "The courier met a wall."
          ? Math.sin(Math.PI * t) * 0.15
          : 0;
      const vec = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ][old.dir];
      paint(
        old.x + (next.x - old.x) * t + vec[0] * bounce,
        old.y + (next.y - old.y) * t + vec[1] * bounce,
        (old.dir + rotate * t) * 90,
      );
      if (cmd === "INK")
        $("courier").setAttribute("opacity", 1 - 0.36 * Math.sin(Math.PI * t));
    },
    () => {
      state = next;
      moving = false;
      render();
      if (state.halt || state.history.length === program.length) {
        loop = false;
        Studio.status(
          state.halt ||
            "Tape ended. Rewind or add commands to continue the route.",
        );
      } else Studio.status(cmd + " executed.");
      controls();
      if (loop) once();
    },
  );
}
$("keys").replaceChildren(
  ...Model.tokens.map((cmd) => {
    const b = document.createElement("button");
    b.textContent = cmd;
    b.setAttribute("aria-label", "Append " + cmd);
    b.onclick = () => {
      $("code").value = ($("code").value.trim() + " " + cmd).trim();
      rewind();
    };
    return b;
  }),
);
$("code").oninput = () => rewind();
$("run").onclick = () => {
  if (!program.length) {
    rewind(false);
    return;
  }
  if (moving && loop) return;
  if (state.halt || state.history.length === program.length) rewind(false);
  loop = true;
  Studio.status("Courier running.");
  controls();
  once();
};
$("stop").onclick = () => {
  loop = false;
  controls();
  Studio.status("The courier will hold after the current command.");
};
$("step").onclick = () => {
  loop = false;
  once();
};
$("rewind").onclick = () => rewind();
function example() {
  rows = Model.floors[$("floor").selectedIndex];
  $("code").value = Model.examples[$("floor").selectedIndex];
  rewind();
}
$("floor").onchange = $("example").onclick = example;
$("export").onclick = () =>
  Studio.download(
    "clockwork-courier-route.txt",
    [
      "Floor: " + $("floor").value,
      "Tape: " + $("code").value,
      "step,command,column,row,heading,seals",
      ...state.history.map((s, i) =>
        [i + 1, s.command, s.x, s.y, ["E", "S", "W", "N"][s.dir], s.seals].join(
          ",",
        ),
      ),
      state.halt,
    ].join("\n"),
    "text/plain",
  );
example();
