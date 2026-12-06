const $ = Studio.el;
const bath = $("surface"),
  ctx = bath.getContext("2d", { alpha: false });
let ops = Marble.example(),
  start = null,
  tool = "drop",
  history = [];
function paint() {
  const data = ctx.createImageData(bath.width, bath.height),
    opsBack = Marble.prepare(ops);
  for (let y = 0; y < bath.height; y++)
    for (let x = 0; x < bath.width; x++) {
      const ink = Marble.colors[Marble.sample(opsBack, x + 0.5, y + 0.5)],
        i = (y * bath.width + x) * 4;
      const grain = (((x * 13 + y * 19 + x * y * 3) % 11) - 5) * 0.8;
      data.data[i] = ink[0] + grain;
      data.data[i + 1] = ink[1] + grain;
      data.data[i + 2] = ink[2] + grain;
      data.data[i + 3] = 255;
    }
  ctx.putImageData(data, 0, 0);
  $("count").textContent = ops.length + " of " + Marble.limit + " marks";
  $("undo").disabled = !history.length;
}
function replace(next) {
  history.push(ops);
  if (history.length > 60) history.shift();
  ops = next;
  paint();
}
function apply(x, y, angle = 0) {
  const next = Marble.append(ops, {
    x,
    y,
    tool,
    angle,
    size: +$("size").value,
    ink: +$("ink").value,
  });
  if (next === ops) {
    Studio.status(
      "The bath holds 60 marks. Undo a mark or lift this print and clean the bath.",
    );
    return;
  }
  replace(next);
  Studio.status(
    {
      drop: "Ink dropped.",
      rake: "Comb drawn through the bath.",
      curl: "Ink curled.",
    }[tool],
  );
}
function position(e) {
  const rect = bath.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) * bath.width) / rect.width,
    y: ((e.clientY - rect.top) * bath.height) / rect.height,
  };
}
bath.onpointerdown = (e) => {
  start = position(e);
  bath.setPointerCapture(e.pointerId);
};
bath.onpointercancel = () => {
  start = null;
};
bath.onpointerup = (e) => {
  if (!start) return;
  const end = position(e),
    angle = Math.atan2(end.y - start.y, end.x - start.x);
  apply(start.x, start.y, angle);
  start = null;
};
for (const b of $("tools").querySelectorAll("button"))
  b.onclick = () => {
    tool = b.dataset.tool;
    for (const btn of $("tools").children)
      btn.setAttribute("aria-pressed", String(btn === b));
    $("apply").textContent = {
      drop: "Drop at position",
      rake: "Comb to the right",
      curl: "Curl at position",
    }[tool];
  };
$("size").oninput = () => {
  $("sizeValue").textContent = $("size").value + " px";
};
$("apply").onclick = () => apply(+$("x").value * 4.8, +$("y").value * 3.36);
$("undo").onclick = () => {
  if (history.length) {
    ops = history.pop();
    paint();
    Studio.status("Last operation undone.");
  }
};
$("clear").onclick = () => {
  replace([]);
  Studio.status("The bath is clean.");
};
$("reset").onclick = () => {
  replace(Marble.example());
  Studio.status("The combed example is back.");
};
$("save").onclick = () => {
  Studio.png(bath, "marbling-comb-print.png");
  Studio.status("Paper print lifted.");
};
$("size").oninput();
paint();
