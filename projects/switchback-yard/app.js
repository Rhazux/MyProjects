const $ = Studio.el,
  jobs = ["BADC", "CEADB", "FBDACE"],
  colours = ["#df845d", "#81bdb7", "#d5ad5d", "#9b9aba", "#8caa75", "#c28497"];
let target = jobs[0],
  frames = [],
  log = [];
function reset(t) {
  target = t;
  frames = [Model.start(t)];
  log = [];
  render();
  Studio.status("Job ready. Receive a wagon to either siding.");
}
function render(animateMove = false) {
  const state = frames.at(-1),
    svg = $("exhibit");
  const before = new Map(
    [...svg.querySelectorAll("[data-wagon]")].map((node) => [
      node.dataset.wagon,
      [+node.dataset.x, +node.dataset.y],
    ]),
  );
  svg.replaceChildren();
  const add = (tag, attrs, text) => svg.append(Studio.svg(tag, attrs, text));
  add("rect", { width: 760, height: 355, fill: "#26494a", rx: 6 });
  add("circle", { cx: 636, cy: 54, r: 28, fill: "#eac981" });
  add("path", {
    d: "M0 66 L55 49 88 60 128 40 170 57 210 31 246 47 282 29 319 54 363 37 430 55 490 40 550 56 618 40 760 62 V105 H0Z",
    fill: "#416263",
  });
  for (let i = 0; i < 9; i++) {
    let x = i * 97;
    add("path", {
      d: `M${x} 81 v-15 l14 -7 v8 l19 -9 v9 l20 -8 v22z`,
      fill: "#1d363a",
    });
  }
  const tracks = [
    ["feed", "ARRIVAL"],
    ["west", "WEST"],
    ["east", "EAST"],
    ["out", "DEPARTURE"],
  ];
  tracks.forEach(([key, label], row) => {
    const y = 114 + row * 68;
    add(
      "text",
      {
        x: 14,
        y: y + 8,
        fill: "#ffe9ba",
        "font-size": 15,
        "font-family": "monospace",
      },
      label,
    );
    for (let x = 112; x <= 730; x += 18)
      add("path", {
        d: `M${x} ${y + 13}l-5 12`,
        stroke: "#807c65",
        "stroke-width": 5,
      });
    add("path", {
      d: `M105 ${y + 15} H739 M105 ${y + 22} H739`,
      stroke: "#b3b8a1",
      "stroke-width": 3,
    });
    const cars = key === "feed" ? state[key].slice().reverse() : state[key];
    cars.forEach((car, i) => {
      const x = 120 + 93 * i,
        c = colours[car.charCodeAt(0) - 65];
      const group = Studio.svg("g", {
        "data-wagon": car,
        "data-x": x,
        "data-y": y,
      });
      const part = (tag, attrs, text) =>
        group.append(Studio.svg(tag, attrs, text));
      svg.append(group);
      if (animateMove && before.has(car)) {
        const [px, py] = before.get(car);
        if (px !== x || py !== y)
          group.append(
            Studio.svg("animateTransform", {
              attributeName: "transform",
              type: "translate",
              from: px - x + " " + (py - y),
              to: "0 0",
              dur: "0.68s",
              begin: "indefinite",
              fill: "remove",
            }),
          );
      }
      part("rect", {
        x,
        y: y - 18,
        width: 78,
        height: 31,
        rx: 4,
        fill: c,
        stroke: "#122e33",
        "stroke-width": 3,
      });
      for (let j = 0; j < 4; j++)
        part("path", {
          d: `M${x + 4 + j * 19} ${y - 14}v23`,
          stroke: "#ffffff55",
          "stroke-width": 2,
        });
      part("rect", { x: x + 23, y: y - 17, width: 30, height: 27, fill: c });
      part(
        "text",
        {
          x: x + 38,
          y: y + 5,
          "text-anchor": "middle",
          fill: "#152c32",
          "font-family": "monospace",
          "font-size": 23,
          "font-weight": 700,
        },
        car,
      );
      for (const dx of [13, 65])
        part("circle", {
          cx: x + dx,
          cy: y + 13,
          r: 5,
          fill: "#162d31",
          stroke: "#b1b8a0",
          "stroke-width": 2,
        });
    });
  });
  for (const motion of svg.querySelectorAll("animateTransform"))
    motion.beginElement();
  $("target").textContent = [...target].join(" ");
  $("measure").textContent =
    state.out.length +
    "/" +
    target.length +
    " dispatched · " +
    log.length +
    " moves";
  $("commands").replaceChildren(
    ...Model.names.map((name, i) => {
      const b = document.createElement("button");
      b.textContent = name;
      b.dataset.action = i;
      b.disabled = !Model.move(state, target, i);
      b.onclick = () => shunt(i);
      return b;
    }),
  );
  $("undo").disabled = !log.length;
  $("hint").disabled = target.length === state.out.length;
}
function shunt(i) {
  const next = Model.move(frames.at(-1), target, i);
  if (!next) return;
  log.push(i);
  frames.push(next);
  Studio.showScene($("exhibit"));
  render(true);
  Studio.status(
    next.out.length === target.length
      ? "Manifest complete. The freight train is cleared to leave."
      : Model.names[i] +
          ". Next outbound wagon: " +
          target[next.out.length] +
          ".",
  );
}
$("hint").onclick = () => {
  const path = Model.solve(frames.at(-1), target);
  Studio.status(
    "Shortest route from here: " +
      path.length +
      " moves. Next: " +
      Model.names[path[0]] +
      ".",
  );
};
$("undo").onclick = () => {
  frames.pop();
  log.pop();
  render();
  Studio.status("The last shunt has been reversed.");
};
$("job").onchange = (e) => reset(jobs[e.target.selectedIndex]);
$("reset").onclick = () => reset(target);
$("custom").onsubmit = (e) => {
  e.preventDefault();
  try {
    const next = Model.manifest($("order").value);
    $("job").selectedIndex = -1;
    reset(next);
  } catch (error) {
    Studio.status(error.message);
  }
};
$("save").onclick = () =>
  Studio.download(
    "switchback-shunting-log.txt",
    [
      "Outbound manifest: " + target,
      "Incoming: " + [...target].sort().join(""),
      ...log.map((a, i) => i + 1 + ". " + Model.names[a]),
      "Dispatched: " + frames.at(-1).out.join(""),
    ].join("\n"),
    "text/plain",
  );
reset(target);
