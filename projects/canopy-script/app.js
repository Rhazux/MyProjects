const $ = Studio.el,
  svg = $("exhibit");
let result, spec;
function plate() {
  svg.replaceChildren();
  const add = (tag, attrs, text) => svg.append(Studio.svg(tag, attrs, text));
  add("rect", { width: 640, height: 480, fill: "#f8efd6" });
  for (let y = 20; y < 470; y += 16)
    add("path", { d: `M15 ${y}h610`, stroke: "#ece3c8", "stroke-width": 0.6 });
  add("rect", {
    x: 12,
    y: 12,
    width: 616,
    height: 456,
    fill: "none",
    stroke: "#b6b495",
  });
  for (const x of [25, 615])
    for (let y = 36; y < 450; y += 14)
      add("path", {
        d: `M${x} ${y}h${y % 28 === 8 ? 8 : 4}`,
        stroke: "#a1a48e",
        "stroke-width": 1,
      });
  let xmin = 0,
    xmax = 0,
    ymin = 0,
    ymax = 0;
  for (const s of result.segments) {
    xmin = Math.min(xmin, s.nx);
    xmax = Math.max(xmax, s.nx);
    ymin = Math.min(ymin, s.ny);
    ymax = Math.max(ymax, s.ny);
  }
  const scale = Math.min(
    490 / Math.max(1, xmax - xmin),
    345 / Math.max(1, ymax - ymin),
    65,
  );
  const px = (x) => 320 + (x - (xmin + xmax) / 2) * scale,
    py = (y) => 215 + (y - (ymin + ymax) / 2) * scale;
  const paths = new Map();
  for (const s of result.segments) {
    const d = `M${px(s.x).toFixed(2)} ${py(s.y).toFixed(2)}L${px(s.nx).toFixed(2)} ${py(s.ny).toFixed(2)}`;
    paths.set(s.level, paths.get(s.level) || []);
    paths.get(s.level).push(d);
  }
  for (const [lvl, parts] of paths) {
    add("path", {
      d: parts.join(" "),
      stroke: ["#294b40", "#37624e", "#47755b", "#68926a"][Math.min(lvl, 3)],
      "stroke-width": Math.max(0.7, 3.8 - lvl * 0.62),
      "stroke-linecap": "round",
      fill: "none",
    });
  }
  const buds = [];
  for (const [x, y, a] of result.buds) {
    const bx = px(x),
      by = py(y),
      len = Math.min(4, scale * 0.5);
    const tipX = bx + Math.cos(a) * len,
      tipY = by + Math.sin(a) * len;
    buds.push(
      `M${bx.toFixed(2)} ${by.toFixed(2)} Q${(bx - Math.sin(a) * 2).toFixed(2)} ${(by + Math.cos(a) * 2).toFixed(2)} ${tipX.toFixed(2)} ${tipY.toFixed(2)} Q${(bx + Math.sin(a) * 2).toFixed(2)} ${(by - Math.cos(a) * 2).toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)}Z`,
    );
  }
  if (result.segments.length)
    add("path", { d: buds.join(" "), fill: "#b17542" });
  add("path", { d: "M48 417 H591", stroke: "#aeb196" });
  add(
    "text",
    {
      x: 50,
      y: 446,
      fill: "#334e3c",
      "font-family": "Georgia",
      "font-size": 19,
    },
    result.segments.length ? "Growth study" : "Unexpanded seed",
  );
  add(
    "text",
    {
      x: 588,
      y: 446,
      fill: "#586c50",
      "font-family": "monospace",
      "font-size": 15,
      "text-anchor": "end",
    },
    spec.angle + "°   /   GENERATION " + spec.depth,
  );
  $("measure").textContent =
    result.segments.length + " segments · " + result.symbols + " symbols";
}
function run() {
  const next = {
    seed: $("seed").value,
    F: $("frule").value,
    X: $("xrule").value,
    angle: $("angle").value === "" ? NaN : Number($("angle").value),
    depth: $("depth").value === "" ? NaN : Number($("depth").value),
  };
  try {
    const grown = Model.grow(next);
    result = grown;
    spec = next;
    plate();
    Studio.status(
      result.segments.length
        ? "Specimen grown."
        : "This generation has no visible stems. Grow another generation or add F.",
    );
  } catch (error) {
    Studio.status(
      error.message + " The previous specimen is still on the plate.",
    );
  }
}
function reset() {
  const next = Model.examples[$("example").selectedIndex];
  for (const [id, key] of [
    ["seed", "seed"],
    ["frule", "F"],
    ["xrule", "X"],
    ["angle", "angle"],
    ["depth", "depth"],
  ])
    $(id).value = next[key];
  run();
}
$("grow").onclick = run;
$("reset").onclick = reset;
$("example").onchange = reset;
$("save").onclick = () => {
  const copy = svg.cloneNode(true);
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", 640);
  copy.setAttribute("height", 480);
  const desc = Studio.svg("desc", {}, JSON.stringify(spec));
  copy.prepend(desc);
  Studio.download("canopy-growth-study.svg", copy.outerHTML, "image/svg+xml");
};
reset();
