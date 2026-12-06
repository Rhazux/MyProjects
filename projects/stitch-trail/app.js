const $ = Studio.el;
const stage = $("surface");
let board = Stitch.pins("ring"),
  path = Stitch.example(board);
for (let i = 0; i < Stitch.count; i++)
  $("pin").add(new Option("Pin " + (i + 1), i));
function boardArt(showLabels) {
  let out =
    '<defs><pattern id="felt" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#263134"/><path d="M0 1h9 M2 0v9" stroke="#384245" stroke-width=".7"/></pattern><radialGradient id="pinBrass"><stop stop-color="#f8e6ab"/><stop offset="1" stop-color="#b58a49"/></radialGradient></defs><rect width="640" height="480" fill="url(#felt)"/>';
  for (const [x, y] of [
    [22, 22],
    [618, 22],
    [22, 458],
    [618, 458],
  ])
    out +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="5" fill="#a2967c"/><path d="M' +
      (x - 3) +
      " " +
      (y + 2) +
      'l6 -4" stroke="#42413d"/>';
  path.slice(1).forEach((p, i) => {
    const a = board[path[i].pin],
      b = board[p.pin];
    out +=
      '<g data-chord="' +
      i +
      '"><path d="M' +
      a.x +
      " " +
      (a.y + 2) +
      " L" +
      b.x +
      " " +
      (b.y + 2) +
      '" stroke="#111a1b" stroke-width="2.7"/><path d="M' +
      a.x +
      " " +
      a.y +
      " L" +
      b.x +
      " " +
      b.y +
      '" stroke="' +
      p.color +
      '" stroke-width="1.8"/></g>';
  });
  const last = path.length ? path[path.length - 1].pin : -1;
  board.forEach((p, i) => {
    let dx = p.x - 320,
      dy = p.y - 235;
    if ($("outline").value === "heart" && i === 0) {
      dx = 0;
      dy = -1;
    }
    const r = Math.hypot(dx, dy) || 1;
    out +=
      '<g data-pin="' +
      i +
      '" style="cursor:pointer"><circle cx="' +
      p.x +
      '" cy="' +
      p.y +
      '" r="11" fill="transparent"/><circle cx="' +
      p.x +
      '" cy="' +
      p.y +
      '" r="4.3" fill="url(#pinBrass)" stroke="#4c422f"/>';
    if (i === last)
      out +=
        '<circle cx="' +
        p.x +
        '" cy="' +
        p.y +
        '" r="8" fill="none" stroke="#fff5c9" stroke-width="2"/>';
    if (showLabels)
      out +=
        '<text x="' +
        (p.x + (dx / r) * 18) +
        '" y="' +
        (p.y + (dy / r) * 18 + 3) +
        '" font-size="9" font-family="monospace" text-anchor="middle" fill="#e1dec8">' +
        (i + 1) +
        "</text>";
    out += "</g>";
  });
  return out;
}
function draw() {
  stage.innerHTML = boardArt(true);
  const used = Stitch.used(board, path);
  $("reading").textContent =
    Math.max(0, path.length - 1) +
    (path.length === 2 ? " stitch · " : " stitches · ") +
    Math.round(used) +
    " mm used · " +
    Math.floor(Stitch.spool - used) +
    " mm left";
  $("undo").disabled = !path.length;
  $("strideValue").textContent = $("stride").value;
}
function windTo(i) {
  const res = Stitch.wind(board, path, i, $("colour").value);
  if (res.error) {
    Studio.status(res.error);
    return false;
  }
  path = res.path;
  $("pin").value = i;
  return true;
}
stage.onclick = (e) => {
  const target = e.target.closest("[data-pin]");
  if (target && windTo(+target.dataset.pin)) {
    draw();
    Studio.status("Loose end on pin " + (+target.dataset.pin + 1) + ".");
  }
};
$("carry").onclick = () => {
  const i = Number($("pin").value);
  if (windTo(i)) {
    draw();
    Studio.status("Loose end on pin " + (i + 1) + ".");
  }
};
$("undo").onclick = () => {
  path = path.slice(0, -1);
  draw();
  Studio.status("Last length returned to the spool.");
};
$("empty").onclick = () => {
  path = [];
  draw();
  Studio.status("Full thread spool. Choose the starting pin.");
};
function restore() {
  board = Stitch.pins($("outline").value);
  path = Stitch.example(board);
  draw();
  Studio.status("Example weave restored.");
}
$("outline").onchange = $("reset").onclick = restore;
$("stride").oninput = () => {
  $("strideValue").textContent = $("stride").value;
};
$("cycle").onclick = () => {
  if (!path.length) windTo(+$("pin").value);
  const start = path[path.length - 1].pin;
  let i = start;
  do {
    i = (i + Number($("stride").value)) % Stitch.count;
    if (!windTo(i)) {
      draw();
      return;
    }
  } while (i !== start);
  draw();
  Studio.status("The circuit closed at pin " + (start + 1) + ".");
};
$("save").onclick = () => {
  Studio.download(
    "stitch-trail-thread-plan.svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><title>Thread plan</title><desc>Pin order: ' +
      path.map((p) => p.pin + 1).join(", ") +
      "</desc>" +
      boardArt(true) +
      "</svg>",
    "image/svg+xml",
  );
};
draw();
