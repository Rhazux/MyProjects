const $ = World.get,
  stage = $("exhibit"),
  a = World.add,
  motion = World.animator(),
  bx = 37,
  by = 101;
let pieces,
  selected = 0,
  busy = false,
  preview = false,
  drag = null,
  ghost = null;
const labels = [
  "North-west",
  "North",
  "North-east",
  "South-west",
  "South",
  "South-east",
];
const chartArt = `<rect width="360" height="224" fill="#a5c9c4"/><g fill="none" stroke="#7ea8aa" stroke-width=".8"><path d="M0 206q60-18 126 1t157-14 77-18M0 197q62-18 119 0t159-14 82-22M171 16q48 32 91 23t99 14M189 10q56 29 89 21t80 14"/></g><path d="M0 0H147q10 20 40 22l23 24-12 9 10 12 50 11 7 11 39 5 10 15-37 16-32-3-15 16-21-4-21 7 4 14-29 10-19-4-30 20-21-6-27 9-16-3-50 13Z" fill="#e1d6a5" stroke="#5d8279" stroke-width="2"/><path d="M0 16q81-20 142 6l30 24 16 28 59 12m-247 60q47-20 73-3t80-16 84-9M10 44q51-14 77 3t51 22M4 54q38-9 73 4t51 19" fill="none" stroke="#bcae7f" stroke-width="1.4"/><path d="M75-2q30 19 24 44t45 26q47 2 32 27t36 38" fill="none" stroke="#719eab" stroke-width="6"/><path d="M-5 116Q51 76 103 96T194 91l64 8 40 8" fill="none" stroke="#935f48" stroke-width="3"/><path d="M-5 116Q51 76 103 96T194 91l64 8 40 8" fill="none" stroke="#f8e9ba" stroke-width="1.2" stroke-dasharray="4 3"/><g fill="#967b58" stroke="#695e48"><path d="M72 91h9v7h-9zm10-7h9v7h-9zm9 10h10v7H91zm94-5h10v7h-10zm15-2h10v6h-10z"/></g><g fill="#7f9568"><path d="M29 77l5-12 6 12Zm10-4 5-12 6 12Zm-12-8 5-12 6 12ZM151 128l5-12 6 12Zm10-4 5-12 6 12Zm-12-8 5-12 6 12Z"/></g><path d="M255 161q11-11 26-8l9 8-8 8-19-2Z" fill="#dace9b" stroke="#68877b"/><g fill="#4a584f" font-family="Georgia,serif"><text x="20" y="39" font-size="12">Pine Sound</text><text x="81" y="114" font-size="10">Cinder Halt</text><text x="211" y="78" font-size="12">North Beacon</text><text x="252" y="189" font-size="10">Gull Bank</text><text x="35" y="165" font-size="10">Wren Wood</text></g><g transform="translate(306 48)" fill="none" stroke="#586e69"><circle r="16"/><path d="M0-22v44m-21-22h42M0-18l4 15-4-3-4 3Z" fill="#58716e"/></g><path d="M19 205h64m-64-3v6m16-6v6m16-6v6m16-6v6m16-6v6" stroke="#556e66"/>`;
function basePos(p) {
  return p.fixed
    ? {
        x: bx + ((p.tile % 3) + 0.5) * 120,
        y: by + (Math.floor(p.tile / 3) + 0.5) * 112,
        s: 1,
      }
    : {
        x: 505 + (p.slot % 2) * 149,
        y: 79 + Math.floor(p.slot / 2) * 126,
        s: 0.78,
      };
}
function draw() {
  stage.innerHTML =
    '<defs><pattern id="felt" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#3c635a"/><path d="M0 12L12 0" stroke="#497065" stroke-width="1"/></pattern></defs>';
  const defs = stage.querySelector("defs"),
    chart = a(defs, "g", { id: "cartography" });
  chart.innerHTML = chartArt;
  for (let i = 0; i < 6; i++)
    a(a(defs, "clipPath", { id: "clip" + i }), "path", { d: Model.outline(i) });
  a(stage, "rect", { width: 760, height: 420, fill: "url(#felt)" });
  a(stage, "rect", {
    x: 20,
    y: 53,
    width: 393,
    height: 319,
    rx: 5,
    fill: "#c2b18a",
    stroke: "#988765",
    "stroke-width": 4,
  });
  a(
    stage,
    "text",
    {
      x: 37,
      y: 82,
      fill: "#4c5143",
      "font-family": "Georgia",
      "font-size": 19,
    },
    "Survey of Pine Sound",
  );
  a(
    stage,
    "text",
    {
      x: 449,
      y: 22,
      fill: "#dfdebc",
      "font-size": 12,
      "font-family": "monospace",
    },
    "FRAGMENT TRAY",
  );
  for (let i = 0; i < 6; i++) {
    const col = i % 3,
      row = Math.floor(i / 3),
      x = bx + col * 120,
      y = by + row * 112;
    a(stage, "path", {
      d: Model.outline(i),
      transform: `translate(${x} ${y})`,
      fill: "#d6c6a4",
      stroke: "#b09c7c",
      "stroke-dasharray": "3 4",
    });
    a(
      stage,
      "text",
      {
        x: x + 60,
        y: y + 60,
        "text-anchor": "middle",
        fill: "#927e65",
        "font-family": "Georgia",
      },
      labels[i],
    );
  }
  const sorted = pieces
    .filter((p) => p.slot !== selected || p.fixed)
    .concat(pieces.filter((p) => p.slot === selected && !p.fixed));
  for (const p of sorted) {
    const pt = ghost && p.slot === selected ? ghost : basePos(p);
    const g = a(stage, "g", {
      "data-piece": p.slot,
      "data-fixed": p.fixed,
      transform: `translate(${pt.x} ${pt.y}) rotate(${pt.angle ?? p.rotation * 90}) scale(${pt.s}) translate(-60 -56)`,
    });
    const mask = a(g, "g", { "clip-path": `url(#clip${p.tile})` });
    a(mask, "use", {
      href: "#cartography",
      transform: `translate(${-(p.tile % 3) * 120} ${-Math.floor(p.tile / 3) * 112})`,
    });
    a(g, "path", {
      d: Model.outline(p.tile),
      fill: "none",
      stroke: p.slot === selected && !p.fixed ? "#f7d16e" : "#75674f",
      "stroke-width": p.slot === selected && !p.fixed ? 3.5 : 1,
    });
    if (!p.fixed)
      a(
        g,
        "text",
        {
          x: 7,
          y: 15,
          fill: "#3a4e42",
          "font-family": "monospace",
          "font-size": 12,
          "paint-order": "stroke",
          stroke: "#fff0c8",
          "stroke-width": 3,
        },
        String.fromCharCode(65 + p.slot),
      );
  }
  if (preview) {
    a(stage, "rect", {
      x: bx - 4,
      y: by - 4,
      width: 368,
      height: 232,
      fill: "#f1daa2",
    });
    a(stage, "use", { href: "#cartography", x: bx, y: by });
  }
  const fixed = pieces.filter((p) => p.fixed).length;
  $("measure").value =
    fixed +
    " / 6 seams repaired · " +
    (fixed === 6
      ? "chart complete"
      : preview
        ? "intact reference"
        : "fragment " +
          String.fromCharCode(65 + selected) +
          " · " +
          (pieces[selected].rotation % 4) * 90 +
          "°");
}
function controls() {
  const open = pieces.filter((p) => !p.fixed);
  $("piece").replaceChildren(
    ...open.map(
      (p) => new Option("Fragment " + String.fromCharCode(65 + p.slot), p.slot),
    ),
  );
  if (open.length && !open.some((p) => p.slot === selected))
    selected = open[0].slot;
  $("piece").value = selected;
  for (const id of ["ccw", "cw", "lay", "piece", "bay"]) {
    $(id).disabled = busy || !open.length || preview;
  }
}
function turn(by) {
  if (busy || preview || pieces[selected].fixed) return;
  busy = true;
  controls();
  const p = pieces[selected],
    pt = basePos(p),
    from = p.rotation * 90;
  motion.start(
    0.33,
    (t) => {
      ghost = { ...pt, angle: from + by * 90 * t };
      draw();
    },
    () => {
      p.rotation = (p.rotation + by + 4) % 4;
      ghost = null;
      busy = false;
      controls();
      draw();
    },
  );
}
function lay(bay) {
  if (busy || preview || pieces[selected].fixed) return;
  const p = pieces[selected],
    pt = ghost || basePos(p),
    to = {
      x: bx + ((bay % 3) + 0.5) * 120,
      y: by + (Math.floor(bay / 3) + 0.5) * 112,
      s: 1,
    },
    fits = Model.fits(p, bay);
  busy = true;
  controls();
  motion.start(
    fits ? 0.32 : 0.56,
    (t) => {
      const f = fits ? t : Math.sin(Math.PI * t);
      ghost = {
        x: pt.x + (to.x - pt.x) * f,
        y: pt.y + (to.y - pt.y) * f,
        s: pt.s + (1 - pt.s) * f,
      };
      draw();
    },
    () => {
      ghost = null;
      busy = false;
      if (fits) p.fixed = true;
      controls();
      draw();
      Studio.status(
        fits
          ? pieces.every((v) => v.fixed)
            ? "The whole chart is repaired."
            : "Seam aligned. The fragment is in place."
          : "The print or edges do not match in this orientation.",
      );
    },
  );
}
$("piece").onchange = () => {
  selected = +$("piece").value;
  draw();
};
$("bay").replaceChildren(...labels.map((n, i) => new Option(n + " bay", i)));
$("ccw").onclick = () => turn(-1);
$("cw").onclick = () => turn(1);
$("lay").onclick = () => lay(+$("bay").value);
stage.onpointerdown = (e) => {
  if (busy || preview) return;
  const el = e.target.closest("[data-piece]");
  if (!el || pieces[+el.dataset.piece].fixed) return;
  selected = +el.dataset.piece;
  drag = e.pointerId;
  ghost = basePos(pieces[selected]);
  stage.setPointerCapture(drag);
  controls();
  draw();
};
stage.onpointermove = (e) => {
  if (e.pointerId === drag) {
    ghost = { ...World.point(stage, e), s: 0.9 };
    draw();
  }
};
stage.onpointerup = (e) => {
  if (drag !== e.pointerId) return;
  drag = null;
  const pt = World.point(stage, e),
    col = Math.floor((pt.x - bx) / 120),
    row = Math.floor((pt.y - by) / 112);
  if (col >= 0 && col < 3 && row >= 0 && row < 2) {
    const bay = row * 3 + col;
    $("bay").value = bay;
    lay(bay);
  } else {
    ghost = null;
    draw();
  }
};
stage.onpointercancel = () => {
  drag = null;
  ghost = null;
  draw();
};
$("preview").onclick = () => {
  if (busy) return;
  preview = !preview;
  $("preview").textContent = preview
    ? "Hide reference"
    : "Inspect intact chart";
  controls();
  draw();
};
$("reset").onclick = () => {
  const seed = Number($("seed").value);
  if (!Number.isInteger(seed) || seed < 1 || seed > 9999) {
    Studio.status("Use a whole shuffle seed from 1 through 9999.");
    return;
  }
  motion.stop();
  busy = false;
  preview = false;
  drag = null;
  ghost = null;
  selected = 0;
  pieces = Model.deal(seed);
  $("preview").textContent = "Inspect intact chart";
  controls();
  draw();
  Studio.status("Six fragments dealt.");
};
$("export").onclick = () => {
  preview = false;
  $("preview").textContent = "Inspect intact chart";
  controls();
  draw();
  World.save(stage, "pine-sound-repair-sheet.svg");
};
$("reset").click();
