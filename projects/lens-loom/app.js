const $ = Making.el,
  board = $("exhibit"),
  lens = 350,
  axis = 303,
  unit = 2;
let travel = +$("screen").value,
  sweep = 1,
  running = false,
  drag = null;
function icon(name) {
  if (name === "Sailboat")
    return '<path d="M-26 13h55l-8 12H-17Z" fill="#c57859"/><path d="M0 -29v45" stroke="#58453c" stroke-width="3"/><path d="M-4 -23v34h-23Z" fill="#f2d9a8"/><path d="M4 -16l21 26H4Z" fill="#77a6a4"/>';
  if (name === "Windmill")
    return (
      '<path d="M-13 25l5-38H7l7 38Z" fill="#d79e66"/><path d="M-4 25v-8h8v8" fill="#4a6370"/>' +
      [0, 90, 180, 270]
        .map(
          (a) =>
            '<path transform="rotate(' +
            a +
            ' 0 -12)" d="M0 -12v-19h9l-3 17Z" fill="#759ea1" stroke="#4d6870"/>',
        )
        .join("")
    );
  return '<path d="M-26 25l11-6h30l12 6Z" fill="#728e7f"/><path d="M-10 19l4-34h12l4 34Z" fill="#f0ce99"/><path d="M-8 4h16l1 7H-9Z" fill="#b9654e"/><rect x="-7" y="-24" width="14" height="9" fill="#e1a34b" stroke="#655346" stroke-width="2"/><path d="M-11 -24l11-9 11 9Z" fill="#955543"/><path d="M-3 19v-7h6v7Z" fill="#546d6b"/>';
}
function draw() {
  const u = +$("object").value,
    r = +$("radius").value,
    n = +$("glass").value,
    v = travel,
    o = Model.optics(r, n, u, v),
    ox = lens - unit * u,
    sx = lens + unit * v,
    art = icon($("slide").value),
    fat = 8 + (90 - r) * 0.22;
  const rays = [-27, 0, 27]
    .map((h, i) => {
      const end = Model.atScreen(h, 16, u, v, o.f),
        d = `M${ox} ${axis - 32}L${lens} ${axis - h * 2}L${sx} ${axis - end * 2}`,
        col = ["#e9b86c", "#d49f83", "#b6d2b2"][i];
      return `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.4" opacity=".58"/><path d="${d}" pathLength="100" stroke-dasharray="${sweep * 100} 200" stroke="${col}" stroke-width="3" opacity="${running ? 0.96 : 0.5}" fill="none"/>`;
    })
    .join("");
  board.innerHTML = `<defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#40505b" opacity=".55"/></pattern><filter id="frost" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${Math.min(14, o.blur).toFixed(2)}"/></filter><clipPath id="window"><rect x="511" y="34" width="193" height="125" rx="8"/></clipPath><linearGradient id="glassSurface" x2="1" y2="0"><stop stop-color="#75bdc1" stop-opacity=".4"/><stop offset=".5" stop-color="#c5e1ce" stop-opacity=".75"/><stop offset="1" stop-color="#79b8c2" stop-opacity=".4"/></linearGradient></defs>
 <rect width="760" height="450" fill="#263643"/><rect width="760" height="450" fill="url(#grid)"/><rect x="490" y="17" width="236" height="166" rx="14" fill="#43505a" stroke="#899185" stroke-width="3"/><rect x="511" y="34" width="193" height="125" rx="8" fill="#d7ccaf"/><g clip-path="url(#window)"><g filter="url(#frost)"><g transform="translate(607 95) scale(${-1.55 * Math.abs(o.magnification)})">${art}</g></g></g>${Making.label(610, 176, "GROUND GLASS", { size: 12, anchor: "middle" })}
 <path d="M24 ${axis}H730" stroke="#a49e8c" stroke-dasharray="6 6"/><path d="M31 377h698" stroke="#9e8d70" stroke-width="12"/><path d="M31 379h698" stroke="#4c4946" stroke-width="3"/>${Array.from({ length: 34 }, (_, i) => `<path d="M${40 + i * 20} 385v${i % 5 === 0 ? 12 : 6}" stroke="#c3b39a"/>`).join("")}
 <g data-move="object" style="cursor:ew-resize"><rect x="${ox - 22}" y="${axis - 49}" width="44" height="71" rx="6" fill="#907653" stroke="#d0b38b" stroke-width="3"/><rect x="${ox - 17}" y="${axis - 44}" width="34" height="58" fill="#edddb9"/><g transform="translate(${ox} ${axis - 14}) scale(.63)">${art}</g><path d="M${ox} ${axis + 23}v49" stroke="#8e8a77" stroke-width="9"/><rect x="${ox - 18}" y="366" width="36" height="15" rx="3" fill="#b6a07c"/></g>
 <g data-focus="${o.blur.toFixed(3)}"><path d="M350 219 Q${350 + fat * 1.6} 299 350 366 Q${350 - fat * 1.6} 299 350 219Z" fill="url(#glassSurface)" stroke="#bce9df" stroke-width="2.4"/><path d="M333 368h34v11h-34Z" fill="#c5ab7d"/></g>
 <g data-pulse="${sweep.toFixed(3)}" pointer-events="none">${rays}</g><g data-move="screen" transform="translate(${sx} 0)" style="cursor:ew-resize"><rect x="-6" y="231" width="12" height="130" rx="3" fill="#c0c6b6" stroke="#eee5c6" stroke-width="2"/><rect x="-19" y="364" width="38" height="16" rx="4" fill="#ae9b7a"/></g>
 ${Making.label(28, 52, "LENS PROFILE", { fill: "#b8c6b5", size: 14 })}${Making.label(28, 81, "f = " + o.f.toFixed(1) + " cm", { fill: "#f3d9a3", size: 24 })}${Making.label(28, 109, "n = " + n.toFixed(2), { fill: "#b8c6b5", size: 14 })}${Making.label(30, 426, "LANTERN", { fill: "#d6c6ab" })}${Making.label(344, 426, "LENS", { fill: "#d6c6ab" })}${Making.label(719, 426, "SCREEN", { fill: "#d6c6ab", anchor: "end" })}`;
  $("ut").value = u + " cm";
  $("rt").value = r + " cm";
  $("vt").value = v.toFixed(1) + " cm";
  $("screen").value = Math.round(v * 10) / 10;
  $("measure").value =
    (o.sharp ? "In focus" : o.q === null ? "Virtual image" : "Out of focus") +
    " · screen magnification " +
    Math.abs(o.magnification).toFixed(2) +
    "×";
}
const clock = Making.player(draw);
function stop() {
  clock.stop();
  sweep = 1;
  running = false;
}
function pulse(move) {
  stop();
  const o = Model.optics(
      +$("radius").value,
      +$("glass").value,
      +$("object").value,
      travel,
    ),
    t = Model.target(o);
  if (move && t.error) {
    Studio.status(t.error);
    draw();
    return;
  }
  const from = travel,
    to = move ? t.value : from;
  running = true;
  Studio.status(
    move ? "Screen carriage travelling." : "Pulse crossing the optical rail.",
  );
  clock.play(
    1400,
    (p) => {
      sweep = p;
      travel = from + (to - from) * p * p * (3 - 2 * p);
    },
    () => {
      running = false;
      Studio.status(
        move ? "Image focused on the screen." : "Pulse reached the screen.",
      );
    },
  );
}
$("focus").onclick = () => pulse(true);
$("pulse").onclick = () => pulse(false);
for (const id of ["object", "glass", "radius", "screen", "slide"])
  $(id).oninput = () => {
    stop();
    travel = +$("screen").value;
    draw();
  };
board.onpointerdown = (e) => {
  const target = e.target.closest("[data-move]");
  if (!target) return;
  stop();
  drag = target.dataset.move;
  board.setPointerCapture(e.pointerId);
};
board.onpointermove = (e) => {
  if (!drag) return;
  const x = Making.point(board, e).x;
  if (drag === "object") $("object").value = Math.round((lens - x) / unit);
  else {
    travel = Math.max(24, Math.min(175, (x - lens) / unit));
  }
  draw();
};
board.onpointerup = board.onpointercancel = () => {
  drag = null;
};
$("reset").onclick = () => {
  stop();
  $("glass").value = 1.5;
  $("radius").value = 45;
  $("object").value = 90;
  $("slide").value = "Lighthouse";
  travel = 63;
  draw();
  Studio.status("Bench restored.");
};
$("save").onclick = () => Making.svgFile("lens-loom-optical-bench.svg", board);
draw();
