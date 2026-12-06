const { $, box } = Field;
let stack = [],
  prior = [],
  flip = false,
  busy = false,
  fallen = null,
  dropping = null;
const stone = (p, y, ghost = false) => {
  const s = Model.shapes[p.kind],
    points = Field.line(s.points.map(([x, yy]) => [x, yy]));
  return `<g transform="translate(${p.x} ${y}) scale(${p.flip ? -1 : 1} 1)" opacity="${ghost ? 0.38 : 1}"><polygon points="${points}" fill="${s.colour}" stroke="#3b4847" stroke-width="2"/><path d="M${s.top[0]} ${-s.h + 4}q24 5 41 2" stroke="#fff1d1" stroke-width="2" fill="none" opacity=".65"/><path d="M-21 -12l8 -3 8 1 11-2m-5 8 14-1" stroke="#3c4845" stroke-width="1.5" opacity=".5" fill="none"/></g>`;
};
function fixture() {
  const grass = Array.from(
    { length: 34 },
    (_, i) =>
      '<path d="M' +
      ((i * 73) % 720) +
      " " +
      (379 + (i % 4) * 9) +
      'l5 -11 1 7 6-14" stroke="#90977b" fill="none"/>',
  ).join("");
  box.innerHTML = `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#b2c5bd"/><stop offset="1" stop-color="#eddbb6"/></linearGradient></defs><rect width="720" height="420" fill="url(#sky)"/><circle cx="158" cy="69" r="31" fill="#eedab0"/><path d="M0 245l95-90 52 47 93-116 92 116 65-85 113 108 72-114 138 119v190H0Z" fill="#9ba998"/><path d="M0 286l87-68 58 22 76-61 118 72 92-47 95 50 95-65 99 68v163H0Z" fill="#849283"/><path d="M0 327q145-18 280 3 177 20 440-19v109H0Z" fill="#bfbb93"/>${grass}<path d="M287 344h146l16 16-9 13H277l-8-13Z" fill="#8d8a76" stroke="#555f56" stroke-width="2"/><g id="stones"></g>`;
}
function selected() {
  return { kind: $("kind").value, x: +$("x").value, flip };
}
function paint() {
  const ys = Model.heights(stack);
  let content = "";
  const failure = fallen?.fail;
  for (let i = 0; i < stack.length; i++) {
    let g = stone(
      stack[i],
      ys[i] + (dropping && i === stack.length - 1 ? dropping.y : 0),
    );
    if (failure && i >= failure.i) {
      g = `<g transform="translate(${fallen.dx} ${fallen.dy}) rotate(${fallen.deg} ${failure.pivot} ${ys[failure.i]})">${g}</g>`;
    }
    content += g;
  }
  if (!busy && !fallen && stack.length < 7) {
    const y =
      (ys.length ? ys.at(-1) - Model.shapes[stack.at(-1).kind].h : 344) - 26;
    content +=
      `<path d="M${$("x").value} ${y - 62}v72" stroke="#fef3ce" stroke-width="2" stroke-dasharray="4 4"/>` +
      stone(selected(), y, true);
  }
  const result = Model.inspect(stack);
  if (!busy && !fallen && result.joints.length) {
    const worst = result.joints.reduce((a, b) => (a.margin < b.margin ? a : b)),
      y = ys[worst.i];
    content += `<path d="M${worst.lo} ${y + 1}H${worst.hi}" stroke="#f8c861" stroke-width="4"/><path d="M${worst.center - 4} ${y + 9}l4-7 4 7Z" fill="#38483c"/>`;
  }
  $("stones").innerHTML = content;
  $("xOut").value = $("x").value + " px";
  $("drop").disabled = busy || !!fallen || stack.length >= 7;
  $("undo").disabled = busy || !prior.length;
  $("flip").setAttribute("aria-pressed", flip);
  $("measure").textContent = fallen
    ? "Tipping joint " + (failure.i + 1) + " · load outside contact"
    : busy
      ? "Lowering stone"
      : stack.length +
        " supported stones" +
        (result.joints.length
          ? " · narrowest margin " +
            Math.min(...result.joints.map((j) => j.margin)).toFixed(1) +
            " px"
          : " · plinth ready");
}
function drop() {
  if (busy || fallen || stack.length >= 7) return;
  prior.push(stack.map((p) => ({ ...p })));
  stack.push(selected());
  busy = true;
  Field.status("Stone lowering onto the cairn.");
  Field.play(
    530,
    (t) => {
      dropping = { y: -64 * (1 - t * t) };
      paint();
    },
    () => {
      dropping = null;
      const fail = Model.inspect(stack).failure;
      if (!fail) {
        busy = false;
        paint();
        Field.status(
          stack.length === 7
            ? "Seven stones balanced. Save your cairn."
            : "The combined load stays within every contact.",
        );
        return;
      }
      Field.status("The upper load is passing the edge of its support.");
      const height = Model.heights(stack)[fail.i],
        bottom = 344 - height;
      Field.play(
        1000,
        (t) => {
          fallen = {
            fail,
            deg: fail.dir * 64 * t * t,
            dx: fail.dir * 42 * t * t,
            dy: Math.max(14, bottom * 0.65) * t * t,
          };
          paint();
        },
        () => {
          busy = false;
          paint();
          Field.status(
            "The tipped stones stay in view. Undo placement to rebuild.",
          );
        },
      );
    },
  );
}
$("drop").onclick = drop;
$("flip").onclick = () => {
  flip = !flip;
  paint();
};
$("kind").onchange = $("x").oninput = paint;
let drag = false;
function place(e) {
  $("x").value = String(Field.clamp(Math.round(Field.at(e).x), 110, 610));
  paint();
}
box.onpointerdown = (e) => {
  drag = true;
  box.setPointerCapture(e.pointerId);
  place(e);
};
box.onpointermove = (e) => {
  if (drag) place(e);
};
box.onpointerup = box.onpointercancel = () => {
  drag = false;
};
$("undo").onclick = () => {
  if (!prior.length) return;
  stack = prior.pop();
  fallen = null;
  dropping = null;
  busy = false;
  paint();
  Field.status("Previous cairn restored.");
};
function reset(example) {
  Field.stop();
  busy = false;
  fallen = dropping = null;
  prior = [];
  flip = false;
  stack = example
    ? [
        { kind: "slate", x: 351, flip: false },
        { kind: "granite", x: 365, flip: true },
      ]
    : [];
  $("kind").value = "slate";
  $("x").value = 368;
  fixture();
  paint();
  Field.status(
    "Place a stone above the cairn or tap the landscape to position it.",
  );
}
$("reset").onclick = () => reset(true);
$("clear").onclick = () => reset(false);
$("save").onclick = () => Field.xml("boulder-balance-cairn.svg");
reset(true);
