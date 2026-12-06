const { parse, timeAt, range, split, example } = GhostSplit;
const el = (id) => document.getElementById(id);
let laps = example.map(parse),
  x = 400,
  knots = [],
  revisions = [0, 0];
const titles = ["A", "B"];
const pending = [null, null];
function node(svg, tag, attrs, value) {
  const n = document.createElementNS(svg.namespaceURI, tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  if (value !== undefined) n.textContent = value;
  svg.append(n);
}
function graph(id, series, minY, maxY, height, zero) {
  const svg = el(id),
    [lo, hi] = range(...laps);
  svg.replaceChildren();
  const px = (v) => 54 + (568 * (v - lo)) / (hi - lo);
  const py = (v) => height - 20 - ((height - 36) * (v - minY)) / (maxY - minY);
  for (const tick of [minY, ...(zero ? [0] : []), maxY]) {
    const y = py(tick);
    node(svg, "line", {
      x1: 54,
      x2: 622,
      y1: y,
      y2: y,
      stroke: "#667e88",
      "stroke-dasharray": tick === 0 ? "" : "2 4",
    });
    node(
      svg,
      "text",
      {
        x: 49,
        y: y + 4,
        "text-anchor": "end",
        fill: "#e2eef0",
        "font-size": 12,
      },
      Number(tick.toFixed(2)) + " s",
    );
  }
  for (const [i, points] of series.entries()) {
    node(svg, "polyline", {
      points: points.map(([d, t]) => px(d) + "," + py(t)).join(" "),
      fill: "none",
      stroke: i ? "#b3eaf3" : "#ffad80",
      "stroke-width": 3,
      "stroke-dasharray": i ? "7 4" : "",
    });
  }
  node(svg, "line", {
    x1: px(x),
    x2: px(x),
    y1: 8,
    y2: height - 16,
    stroke: "white",
    "stroke-width": 2,
  });
  const values = zero ? [split(...laps, x)] : laps.map((lap) => timeAt(lap, x));
  values.forEach((v, i) =>
    node(svg, "circle", {
      cx: px(x),
      cy: py(v),
      r: 4,
      fill: i ? "#b3eaf3" : "#ffad80",
      stroke: "#142935",
    }),
  );
}
function draw() {
  const values = laps.map((lap) => knots.map((d) => [d, timeAt(lap, d)]));
  const gaps = knots.map((d, i) => [d, values[1][i][1] - values[0][i][1]]);
  const extent = Math.max(0.1, ...gaps.map((p) => Math.abs(p[1])));
  graph(
    "plot",
    values,
    Math.min(...values.map((v) => v[0][1])),
    Math.max(...values.map((v) => v.at(-1)[1])),
    235,
    false,
  );
  graph("gap", [gaps], -extent, extent, 110, true);
  const t = laps.map((lap) => timeAt(lap, x)),
    delta = split(...laps, x);
  const signed = (delta > 0 ? "+" : "") + delta.toFixed(1) + " s";
  el("delta").textContent =
    Math.abs(delta) < 1e-9
      ? "0.0 s · tied"
      : signed + (delta < 0 ? " · B ahead" : " · B behind");
  el("times").textContent =
    x.toLocaleString("en-US", { maximumFractionDigits: 4 }) +
    " m   ·   A " +
    t[0].toFixed(2) +
    " s   /   B " +
    t[1].toFixed(2) +
    " s";
  el("distance").value = x;
  el("cursor").value = x;
  el("sample").value = knots.includes(x) ? String(x) : "";
}
function prepare() {
  const [lo, hi] = range(...laps);
  knots = [
    ...new Set([
      lo,
      hi,
      ...laps
        .flat()
        .map((p) => p[0])
        .filter((d) => d >= lo && d <= hi),
    ]),
  ].sort((a, b) => a - b);
  const equal = [];
  for (let i = 0; i < knots.length; i++) {
    const d = knots[i],
      diff = split(...laps, d);
    if (Math.abs(diff) < 1e-9) equal.push(d);
    if (i > 0) {
      const prev = knots[i - 1],
        before = split(...laps, prev);
      if (before * diff < 0)
        equal.push(prev + ((d - prev) * before) / (before - diff));
    }
  }
  el("crossings").replaceChildren();
  for (const d of equal) {
    const b = document.createElement("button");
    b.textContent = Number(d.toFixed(2)) + " m";
    b.onclick = () => {
      x = d;
      draw();
    };
    el("crossings").append(b);
  }
  if (!equal.length)
    el("crossings").textContent = "The clocks do not meet in this interval.";
  x = Math.max(lo, Math.min(hi, x));
  for (const id of ["cursor", "distance"]) {
    el(id).min = lo;
    el(id).max = hi;
  }
  el("sample").replaceChildren(
    new Option("Choose a sample", ""),
    ...knots.map((d) => new Option(d + " m", d)),
  );
  el("bounds").textContent =
    "Shared distance: " +
    lo +
    "–" +
    hi +
    " m. Both laps have samples covering this interval.";
  draw();
}
el("cursor").oninput = (e) => {
  x = Number(e.target.value);
  draw();
};
el("distance").onchange = (e) => {
  if (e.target.value === "" || !e.target.validity.valid) {
    el("status").textContent = "Enter a distance inside the shared interval.";
    draw();
    return;
  }
  x = e.target.valueAsNumber;
  el("status").textContent = "";
  draw();
};
el("sample").onchange = (e) => {
  if (e.target.value !== "") {
    x = Number(e.target.value);
    draw();
  }
};
["lapA", "lapB"].forEach((id, i) => {
  el(id).onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const token = ++revisions[i];
    e.target.value = "";
    try {
      if (file.size > 131072) throw Error("The file exceeds 128 KiB.");
      const next = parse(await file.text());
      if (token !== revisions[i]) return;
      const other = 1 - i;
      const pair = laps.slice();
      pair[i] = next;
      if (pending[other]) pair[other] = pending[other];
      try {
        range(...pair);
      } catch (error) {
        pending[i] = next;
        el("status").textContent =
          error.message +
          " Holding " +
          file.name +
          " for lap " +
          titles[i] +
          ". Load an overlapping lap " +
          titles[other] +
          " to compare.";
        return;
      }
      pending.fill(null);
      laps = pair;
      prepare();
      el("status").textContent =
        "Loaded " + file.name + " for lap " + titles[i] + ".";
    } catch (error) {
      if (token === revisions[i])
        el("status").textContent = "Lap " + titles[i] + ": " + error.message;
    }
  };
});
el("reset").onclick = () => {
  revisions = revisions.map((r) => r + 1);
  pending.fill(null);
  laps = example.map(parse);
  x = 400;
  prepare();
  el("status").textContent = "Example laps restored.";
};
prepare();
