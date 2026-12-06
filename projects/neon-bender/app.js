const $ = Making.el,
  board = $("exhibit"),
  colors = { coral: "#ff746c", aqua: "#63f9ee", violet: "#c58cff" };
let pegs = Model.example.slice(),
  level = 0.96,
  lit = true,
  active = false;
function draw() {
  const d = Model.path(pegs, +$("radius").value),
    col = colors[$("gas").value];
  const rack = Array.from({ length: 48 }, (_, i) => {
    const { x, y } = Model.point(i);
    return `<g data-peg="${i}"><rect x="${x - 28}" y="${y - 23}" width="56" height="48" fill="transparent"/><circle cx="${x}" cy="${y}" r="6" fill="#6c606d" stroke="#a49a94"/>${Making.label(x + 10, y - 8, String(i + 1), { fill: "#b4a1ac", size: 11 })}</g>`;
  }).join("");
  const terminals = pegs.length
    ? [pegs[0], pegs.at(-1)]
        .map((n, i) => {
          const p = Model.point(n);
          return `<g transform="translate(${p.x} ${p.y})"><rect x="-7" y="-7" width="14" height="14" rx="3" fill="#544650" stroke="#e4cab9"/><path d="M-3 -1h6m-3 -3v6" stroke="${i ? "none" : "#f2dfb6"}"/></g>`;
        })
        .join("")
    : "";
  const tube = d
    ? `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#11101c" stroke-width="15" transform="translate(2 5)"/><path d="${d}" stroke="#806d7c" stroke-width="10"/><path d="${d}" stroke="#b09bab" stroke-width="3"/><g id="discharge" data-lit="${level.toFixed(3)}" opacity="${lit ? 1 : 0}" stroke-dasharray="${Math.max(0.001, level) * 1000} 2000"><path d="${d}" pathLength="1000" stroke="${col}" stroke-width="20" filter="url(#halo)"/><path d="${d}" pathLength="1000" stroke="${col}" stroke-width="8"/><path d="${d}" pathLength="1000" stroke="#fff4e3" stroke-width="2.8"/></g></g>`
    : "";
  board.innerHTML = `<defs><filter id="halo" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="7"/></filter><pattern id="brick" width="100" height="50" patternUnits="userSpaceOnUse"><path d="M0 0h100M0 25h100M34 0v25m44 0v25" stroke="#3b303f" stroke-width="2"/></pattern></defs><rect width="760" height="450" fill="#252232"/><rect width="760" height="450" fill="url(#brick)"/><g id="pegs">${rack}</g><g pointer-events="none">${tube}${terminals}</g>`;
  $("rad").value = $("radius").value + " units";
  $("measure").value =
    pegs.length +
    " pegs · " +
    Math.round(Model.length(pegs)) +
    " / " +
    Model.total +
    " stock · " +
    (active ? "striking" : lit ? "lit" : "unpowered");
  $("ignite").disabled = pegs.length < 2;
  $("undo").disabled = !pegs.length;
}
const player = Making.player(draw);
function off() {
  player.stop();
  active = false;
  lit = false;
  level = 0;
  draw();
}
function bend(n) {
  const r = Model.append(pegs, n);
  if (r.error) {
    Studio.status(r.error);
    return;
  }
  pegs = r.value;
  off();
  Studio.status("Glass bent to peg " + (n + 1) + ".");
}
for (let n = 0; n < 48; n++) $("peg").add(new Option("Peg " + (n + 1), n));
board.onpointerdown = (e) => {
  const target = e.target.closest("[data-peg]");
  if (target) {
    const n = +target.dataset.peg;
    $("peg").value = n;
    bend(n);
  }
};
$("bend").onclick = () => bend(+$("peg").value);
$("undo").onclick = () => {
  pegs.pop();
  off();
};
$("radius").oninput = $("gas").onchange = draw;
$("ignite").onclick = () => {
  active = true;
  lit = true;
  Studio.status("Discharge advancing from the first electrode.");
  player.play(
    1600,
    (t) => {
      level = t;
    },
    () => {
      active = false;
      level = 1;
      Studio.status("Tube at full glow.");
    },
  );
};
$("off").onclick = () => {
  off();
  Studio.status("Power off.");
};
$("new").onclick = () => {
  pegs = [];
  off();
  Studio.status("Tap the first electrode position.");
};
$("reset").onclick = () => {
  player.stop();
  pegs = Model.example.slice();
  level = 1;
  lit = true;
  active = false;
  $("gas").value = "coral";
  $("radius").value = 15;
  draw();
  Studio.status("Skyline restored.");
};
$("save").onclick = () => {
  const out = board.cloneNode(true);
  out.querySelector("#pegs").remove();
  Making.svgFile("neon-bender-sign.svg", out);
};
level = 1;
draw();
