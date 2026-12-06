const $ = Studio.el;
let count = 5,
  moves = Model.example(5),
  palette = Model.colors.slice(),
  selected = 2,
  over = true;
const board = $("exhibit");
function draw(svg, all) {
  const { rows, order } = Model.weave(count, moves);
  const recent = all ? rows : rows.slice(-13);
  const width = 540,
    height = 64 + Math.max(all ? 1 : 7, recent.length) * 23;
  const x = (i) => ((i + 0.5) * width) / count,
    y = (i) => 22 + 23 * i;
  const add = (tag, attrs, text) =>
    svg.appendChild(Studio.svg(tag, attrs, text));
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();
  add("rect", { width, height, rx: 10, fill: "#342337" });
  for (let i = 0; i < height; i += 5)
    add("path", { d: `M0 ${i} l540 6`, stroke: "#473248", "stroke-width": 1 });
  const lines = recent.length
    ? recent
    : [{ before: order, after: order, upper: -1 }];
  lines.forEach(({ before, after, upper }, idx) => {
    const layers = before.filter((id) => id !== upper);
    if (upper !== -1) layers.push(upper);
    for (const id of layers) {
      const start = x(before.indexOf(id)),
        end = x(after.indexOf(id)),
        top = y(idx);
      const d = `M ${start} ${top} C ${start} ${top + 11} ${end} ${top + 12} ${end} ${top + 23}`;
      for (const [w, color] of [
        [15, "#291b29"],
        [11, palette[id]],
        [1.3, "#fff4c4"],
      ])
        add("path", {
          d,
          fill: "none",
          stroke: color,
          "stroke-width": w,
          "stroke-linecap": "round",
        });
    }
  });
  order.forEach((id, i) => {
    const end = y(lines.length);
    add("path", {
      d: `M${x(i)} ${end} V${height - 8}`,
      stroke: palette[id],
      "stroke-width": 10,
    });
  });
}
function render() {
  draw(board, false);
  const { order } = Model.weave(count, moves);
  const index = order.indexOf(selected);
  $("bobbins").replaceChildren(
    ...order.map((id) => {
      const b = document.createElement("button");
      b.textContent = String.fromCharCode(65 + id);
      b.dataset.id = id;
      b.style.setProperty("--thread", palette[id]);
      b.setAttribute("aria-label", "Bobbin " + b.textContent);
      b.setAttribute("aria-pressed", id === selected);
      b.onclick = () => {
        selected = id;
        render();
        $("bobbins")
          .querySelector('[data-id="' + id + '"]')
          .focus();
      };
      b.onpointerdown = (e) => {
        if (e.button === 0) drag = id;
      };
      return b;
    }),
  );
  $("measure").textContent =
    moves.length +
    (moves.length === 1 ? " crossing" : " crossings") +
    " · working order " +
    order.map((id) => String.fromCharCode(65 + id)).join(" ");
  $("over").setAttribute("aria-pressed", over);
  $("under").setAttribute("aria-pressed", !over);
  $("ink").value = palette[selected];
  $("left").disabled = index === 0 || moves.length >= 64;
  $("right").disabled = index === count - 1 || moves.length >= 64;
  $("undo").disabled = $("blank").disabled = !moves.length;
}
function cross(direction) {
  const i = Model.weave(count, moves).order.indexOf(selected),
    left = Math.min(i, i + direction);
  if (left < 0 || left >= count - 1 || moves.length >= 64) return;
  const movingSide = i - left;
  moves.push({ left, top: over ? movingSide : 1 - movingSide });
  render();
  Studio.status(
    moves.length === 64
      ? "This braid has reached its 64-crossing limit."
      : "Crossing added.",
  );
}
let drag = null;
document.addEventListener("pointercancel", () => {
  drag = null;
});
document.addEventListener("pointerup", (e) => {
  if (drag === null) return;
  const id = drag;
  drag = null;
  const target = document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest("#bobbins button");
  if (!target || id === Number(target.dataset.id)) return;
  const order = Model.weave(count, moves).order,
    delta = order.indexOf(Number(target.dataset.id)) - order.indexOf(id);
  if (Math.abs(delta) !== 1) {
    Studio.status("Choose neighbouring bobbins for a crossing.");
    return;
  }
  selected = id;
  cross(delta);
});
$("left").onclick = () => cross(-1);
$("right").onclick = () => cross(1);
$("over").onclick = () => {
  over = true;
  render();
};
$("under").onclick = () => {
  over = false;
  render();
};
$("ink").oninput = (e) => {
  palette[selected] = e.target.value;
  render();
};
$("undo").onclick = () => {
  moves.pop();
  render();
  Studio.status("Last crossing removed.");
};
$("blank").onclick = () => {
  moves = [];
  render();
  Studio.status("The threads are ready for a new braid.");
};
function reset(sample) {
  count = Number($("threads").value);
  moves = sample ? Model.example(count) : [];
  palette = Model.colors.slice();
  selected = 1;
  over = true;
  render();
  Studio.status(sample ? "Example braid restored." : "New threads mounted.");
}
$("example").onclick = () => reset(true);
$("threads").onchange = () => reset(false);
$("save").onclick = () => {
  const svg = Studio.svg("svg", { xmlns: "http://www.w3.org/2000/svg" });
  draw(svg, true);
  Studio.download("braid-bench.svg", svg.outerHTML, "image/svg+xml");
};
render();
