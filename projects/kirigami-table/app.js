const $ = Studio.el;

const stage = $("surface"),
  r = Kirigami.radius,
  cx = 320,
  cy = 239;
let cuts = Kirigami.example(),
  folded = false;
function settings() {
  return {
    type: $("type").value,
    edge: $("edge").value,
    pos: +$("position").value,
    depth: +$("depth").value,
  };
}
function edgeTransform(cut, n) {
  return cut.edge === "right" ? "rotate(" + 180 / n + ") scale(-1 1)" : "";
}
function geometry(full = true, id = "paperCuts") {
  const n = +$("order").value,
    stock = $("stock").value,
    segments = Kirigami.turns(n);
  const local = cuts
    .map(
      (c) =>
        '<path transform="' +
        edgeTransform(c, n) +
        '" d="' +
        Kirigami.notch(c, n) +
        '"/>',
    )
    .join("");
  const cutouts = full
    ? segments
        .map(
          ([a, s]) =>
            '<g transform="rotate(' +
            a +
            ") scale(" +
            s +
            ' 1)">' +
            local +
            "</g>",
        )
        .join("")
    : local;
  const base =
    '<path d="' + Kirigami.perimeter(n, $("trim").value, full) + '"/>';
  const creases = full
    ? segments
        .filter((_, i) => i % 2 === 0)
        .map(
          ([a]) => '<path d="M0 -7V-' + r + '" transform="rotate(' + a + ')"/>',
        )
        .join("")
    : "";
  return (
    '<defs><mask id="' +
    id +
    '" maskUnits="userSpaceOnUse" x="-185" y="-185" width="370" height="370"><g fill="white">' +
    base +
    '</g><g fill="black">' +
    cutouts +
    '</g></mask></defs><g mask="url(#' +
    id +
    ')"><rect x="-173" y="-173" width="346" height="346" fill="' +
    stock +
    '"/><g stroke="#826c68" opacity=".23" stroke-width=".8">' +
    creases +
    "</g></g>"
  );
}
function draw() {
  let out =
    '<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#364344"/><path d="M0 0H20M0 0V20" stroke="#64736c" stroke-width=".7"/></pattern></defs><rect width="640" height="480" fill="url(#grid)"/><rect x="14" y="14" width="612" height="452" rx="8" fill="none" stroke="#9eaaa0" opacity=".5"/>';
  if (!folded) {
    out +=
      '<g style="filter:drop-shadow(3px 4px 2px #17222588)" transform="translate(' +
      cx +
      " " +
      cy +
      ') scale(1.13)">' +
      geometry(true) +
      "</g>";
  } else {
    out +=
      '<g transform="translate(257 393) scale(1.86)">' +
      geometry(false) +
      '<path transform="' +
      edgeTransform(settings(), +$("order").value) +
      '" d="' +
      Kirigami.notch(settings(), +$("order").value) +
      '" fill="none" stroke="#e95953" stroke-width="1.5" stroke-dasharray="3 2"/></g>';
    out +=
      '<g transform="translate(507 90) scale(.31)">' +
      geometry(true, "proofCuts") +
      '</g><text x="507" y="161" fill="#eee7d6" font-family="sans-serif" font-size="12" text-anchor="middle">Open proof</text>';
  }
  stage.innerHTML = out;
  $("fold").textContent = folded ? "Unfold paper" : "Fold to cut";
  $("cutting").disabled = !folded;
  $("undo").disabled = !cuts.length;
  $("where").textContent = $("position").value + "%";
  $("how").textContent = $("depth").value + "% of wedge";
  $("reading").textContent =
    cuts.length +
    (cuts.length === 1 ? " snip · " : " snips · ") +
    $("order").value +
    " repeats · " +
    (folded ? "folded" : "open");
  $("caption").textContent = folded
    ? "Touch the folded edge to place the scissors. The dashed line previews the next cut."
    : "Light passes through each matched pair of cuts. Fold the sheet to reach the scissors.";
}
function snip() {
  const result = Kirigami.add(cuts, settings());
  if (result.error) {
    Studio.status(result.error);
    return;
  }
  cuts = result.cuts;
  draw();
  Studio.status("Edge snipped. Unfold the sheet to see all repeats.");
}
stage.onpointerdown = (e) => {
  if (!folded) return;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    stage.getScreenCTM().inverse(),
  );
  if (p.x < 234 || p.x > 420 || p.y < 65 || p.y > 378) return;
  $("position").value = Math.min(
    86,
    Math.max(14, Math.round(((393 - p.y) / (1.86 * r)) * 100)),
  );
  draw();
};
$("fold").onclick = () => {
  folded = !folded;
  draw();
};
for (const id of [
  "order",
  "trim",
  "edge",
  "stock",
  "type",
  "position",
  "depth",
])
  $(id).oninput = draw;
$("cut").onclick = snip;
$("undo").onclick = () => {
  cuts = cuts.slice(0, -1);
  draw();
  Studio.status("Last snip removed.");
};
$("blank").onclick = () => {
  cuts = [];
  folded = true;
  draw();
  Studio.status("A folded, uncut sheet is ready.");
};
$("reset").onclick = () => {
  cuts = Kirigami.example();
  folded = false;
  $("order").value = "6";
  $("trim").value = "crown";
  $("edge").value = "left";
  $("stock").value = "#f6e2b9";
  draw();
  Studio.status("Sixfold rosette restored.");
};
$("save").onclick = () => {
  Studio.download(
    "kirigami-table-rosette.svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-172 -172 344 344"><title>Cut-paper rosette</title>' +
      geometry(true) +
      "</svg>",
    "image/svg+xml",
  );
};
draw();
