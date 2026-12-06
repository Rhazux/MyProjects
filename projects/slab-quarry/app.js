const $ = Making.el,
  board = $("exhibit"),
  X = (x) => 68 + x * 5.2,
  Y = (y) => 38 + y * 5.2;
let state = Model.initial(),
  id = 1,
  history = [],
  saw = null,
  progress = 0;
function draw() {
  const piece = state.pieces.find((v) => v.id === id),
    axis = $("axis").value,
    pos = Number($("pos").value),
    kerf = +$("kerf").value;
  const block = state.pieces
    .map((p) => {
      const x = X(p.x),
        y = Y(p.y),
        w = p.w * 5.2,
        h = p.h * 5.2;
      return `<g data-piece="${p.id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#marble)" stroke="${p.id === id ? "#ffdb7d" : "#564f4b"}" stroke-width="${p.id === id ? 3 : 1.5}"/>${p.order !== null ? `<rect x="${x + 2}" y="${y + 2}" width="${Math.max(0, w - 4)}" height="${Math.max(0, h - 4)}" fill="url(#reserved)" opacity=".55"/>` : ""}${w > 54 && h > 28 ? Making.label(x + w / 2, y + h / 2, p.w + " × " + p.h, { size: Math.min(22, w / 6), fill: "#39353d", anchor: "middle" }) : ""}</g>`;
    })
    .join("");
  let cutline = "";
  if (
    piece &&
    piece.order === null &&
    pos > 0 &&
    pos < (axis === "v" ? piece.w : piece.h)
  ) {
    const vertical = axis === "v",
      x = X(piece.x + (vertical ? pos + kerf / 2 : 0)),
      y = Y(piece.y + (vertical ? 0 : pos + kerf / 2)),
      dx = vertical ? 0 : piece.w * 5.2,
      dy = vertical ? piece.h * 5.2 : 0;
    cutline = `<path d="M${x} ${y}l${dx} ${dy}" stroke="#8e3932" stroke-width="2" stroke-dasharray="6 5" pointer-events="none"/>`;
    if (saw) {
      const bx = x + dx * progress,
        by = y + dy * progress;
      cutline += `<path d="M${x} ${y}l${dx * progress} ${dy * progress}" stroke="#534848" stroke-width="${kerf * 5.2}"/><g id="blade" data-progress="${progress.toFixed(3)}" transform="translate(${bx} ${by}) rotate(${progress * 1000})"><circle r="19" fill="#c1c4bd" stroke="#525961" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => `<path d="M14 0l8 3-4 3" transform="rotate(${i * 30})" fill="#d2d3c8"/>`).join("")}<circle r="5" fill="#5b6264"/></g>`;
    }
  }
  board.innerHTML = `<defs><pattern id="marble" patternUnits="userSpaceOnUse" width="196" height="141"><rect width="196" height="141" fill="#cad0c2"/><path d="M-20 114l53-29 31 4 25-17 26-4 35-27 53-11M-22 118l55-28 33 4 25-18 25-4 36-26 53-10" fill="none" stroke="#94a59d" stroke-width="1.8"/><path d="M-10 51l44-14 40 4 51-25 34 8 44-15M64 89l14-17 27-9M125 16l12-18" fill="none" stroke="#b1b8aa" stroke-width="2"/><path d="M0 130l33-24 21-1 48-30 23 3 35-18 42 4" fill="none" stroke="#e0e0cb" stroke-width="4"/></pattern><pattern id="reserved" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 10L10 0" stroke="#608e74" stroke-width="4"/></pattern></defs><rect width="760" height="450" fill="#51494a"/><rect x="49" y="23" width="661" height="402" rx="8" fill="#302e33"/>${Array.from({ length: 13 }, (_, i) => Making.label(X(i * 10), 19, i * 10, { fill: "#e4d7b9", size: 12, anchor: "middle" })).join("")}${block}${cutline}`;
  const filled = state.pieces.filter((p) => p.order !== null).length;
  $("measure").value =
    state.pieces.length +
    (state.pieces.length === 1 ? " piece · " : " pieces · ") +
    state.loss +
    " cm² kerf · " +
    filled +
    "/" +
    state.orders.length +
    " reserved";
  for (const k of ["axis", "pos", "kerf", "piece", "ship", "cut", "ow", "oh"])
    $(k).disabled = !!saw || (!piece && ["ship", "cut"].includes(k));
  $("undo").disabled = !!saw || !history.length;
  $("orders").replaceChildren(
    ...state.orders.map((o, i) => {
      const item = document.createElement("p");
      item.textContent =
        (state.pieces.some((p) => p.order === i) ? "Reserved" : "Open") +
        " · " +
        o.w +
        " × " +
        o.h +
        " cm";
      return item;
    }),
  );
}
const player = Making.player(draw);
function menu() {
  const free = state.pieces.filter((p) => p.order === null);
  if (!free.some((p) => p.id === id)) id = free[0]?.id ?? 0;
  $("piece").replaceChildren(
    ...free.map(
      (p) => new Option("Piece " + p.id + " · " + p.w + " × " + p.h, p.id),
    ),
  );
  $("piece").value = id;
  draw();
}
function commit(next) {
  history.push({ state, id });
  state = next;
  menu();
}
$("cut").onclick = () => {
  const r = Model.split(
    state,
    id,
    $("axis").value,
    Number($("pos").value),
    +$("kerf").value,
  );
  if (r.error) {
    Studio.status(r.error);
    return;
  }
  saw = true;
  Studio.status("Saw travelling along the fence.");
  player.play(
    1250,
    (t) => {
      progress = t;
    },
    () => {
      saw = null;
      commit(r.value);
      Studio.status("Cut complete. Select either new piece.");
    },
  );
};
$("ship").onclick = () => {
  const r = Model.reserve(state, id);
  if (r.error) Studio.status(r.error);
  else {
    commit(r.value);
    Studio.status("Piece reserved against its matching order.");
  }
};
$("piece").onchange = () => {
  id = +$("piece").value;
  draw();
};
for (const k of ["axis", "pos", "kerf"]) $(k).oninput = draw;
board.onpointerdown = (e) => {
  if (saw) return;
  const p = e.target.closest("[data-piece]");
  if (
    p &&
    state.pieces.some((v) => v.id === +p.dataset.piece && v.order === null)
  ) {
    id = +p.dataset.piece;
    menu();
  }
};
$("form").onsubmit = (e) => {
  e.preventDefault();
  if (saw) return;
  const w = +$("ow").value,
    h = +$("oh").value;
  if (
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    w < 1 ||
    h < 1 ||
    Math.max(w, h) > 120 ||
    Math.min(w, h) > 72 ||
    state.orders.length >= 12
  ) {
    Studio.status(
      "Use whole centimetres that fit the slab and at most twelve orders.",
    );
    return;
  }
  commit({ ...state, orders: [...state.orders, { w, h }] });
};
$("undo").onclick = () => {
  const entry = history.pop();
  state = entry.state;
  id = entry.id;
  menu();
};
$("reset").onclick = () => {
  player.stop();
  saw = null;
  state = Model.initial();
  id = 1;
  history = [];
  $("pos").value = 36;
  $("kerf").value = 2;
  $("axis").value = "v";
  menu();
  Studio.status("Full slab restored.");
};
$("save").onclick = () =>
  Studio.download(
    "slab-quarry-schedule.json",
    JSON.stringify({ units: "cm", slab: [120, 72], ...state }, null, 2),
    "application/json",
  );
menu();
