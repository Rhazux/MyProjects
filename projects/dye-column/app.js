const { g, el, path, rect, dot, label, gradient, reading } = Nature;
let drops, solvent, run, rack, frame, last;
function strip(cx, top, w, h, q) {
  rect(cx - w / 2 + 5, top + 6, w, h, "#173e3720");
  rect(cx - w / 2, top, w, h, "#f8f2d5");
  const base = top + h * 0.88,
    travel = h * 0.74;
  if (q) {
    const front = base - travel * Model.front(q.time);
    rect(cx - w / 2, front, w, base - front + h * 0.12, "#d4dfcb");
    g.setLineDash([6, 4]);
    path(
      [
        [cx - w / 2, front],
        [cx + w / 2, front],
      ],
      null,
      "#5a8777",
      2,
    );
    g.setLineDash([]);
    Model.bands(q).forEach(({ height, strength }, i) => {
      if (!strength) return;
      const y = base - travel * height;
      g.save();
      g.translate(cx, y);
      g.scale(w * 0.38, 3 + Math.sqrt(strength) * 4);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1.1);
      gr.addColorStop(0, Model.colors[i]);
      gr.addColorStop(0.6, Model.colors[i] + "c2");
      gr.addColorStop(1, "transparent");
      dot(0, 0, 1.1, gr);
      g.restore();
    });
  }
  path(
    [
      [cx - w * 0.45, base],
      [cx + w * 0.45, base],
    ],
    null,
    "#6e735a",
    1,
  );
  rect(cx - w * 0.14, top - 5, w * 0.28, 12, "#ac9060");
}
function draw() {
  rect(0, 0, 1000, 600, "#dce7dc");
  rect(0, 420, 1000, 180, gradient(420, 180, "#b6b99f", "#939f8d"));
  label("PAPER ASSAY", 36, 46, "#254a41", 25);
  label("CHAMBER + DRYING RACK", 680, 47, "#426253", 15);
  for (let i = 0; i < 8; i++) {
    const x = 10 + i * 156;
    path(
      [
        [x, 420],
        [x - 85, 600],
      ],
      null,
      "#839382",
      1,
    );
  }
  path(
    [
      [0, 518],
      [1000, 518],
    ],
    null,
    "#839382",
    1,
  );
  rect(68, 92, 357, 402, "#c6e1d795");
  rect(72, 438, 348, 52, "#8cb7a3b8");
  strip(244, 111, 113, 347, run);
  path(
    [
      [68, 95],
      [68, 480],
      [78, 493],
      [410, 493],
      [424, 481],
      [424, 95],
    ],
    null,
    "#548477",
    5,
  );
  rect(53, 78, 385, 22, "#52675a");
  rect(70, 80, 350, 4, "#9ea88e");
  path(
    [
      [87, 120],
      [87, 379],
    ],
    null,
    "#ffffffbf",
    6,
  );
  for (let i = 0; i < 6; i++) {
    const y = 424 - i * 48;
    path(
      [
        [386, y],
        [407, y],
      ],
      null,
      "#6b8f82",
      2,
    );
    label(String(i * 20), 355, y + 5, "#51766a", 12);
  }
  rect(502, 92, 448, 324, "#9c8b69");
  rect(512, 101, 428, 303, "#eddfb9");
  label("COMPARISON RACK", 532, 132, "#655b45", 17);
  [0, 1].forEach((i) => {
    const x = 632 + i * 177;
    strip(x, 157, 72, 177, rack[i]);
    label(rack[i] ? rack[i].solvent : "empty", x, 363, "#5b614d", 15, "center");
  });
  label("MIXING CUP", 487, 473, "#314e42", 15);
  drops.forEach((v, i) => {
    const x = 540 + i * 118;
    dot(x, 520, 20, Model.colors[i]);
    label(String(v), x, 527, "#fff9e7", 18, "center");
  });
  label(
    run
      ? "Front " + Math.round(Model.front(run.time) * 100) + "%"
      : "Ready to dip",
    68,
    541,
    "#29473e",
    19,
  );
  reading(
    "Recipe " +
      drops.join(" / ") +
      " drops · " +
      (run
        ? run.solvent + " strip, " + run.time.toFixed(1) + " s"
        : "chamber ready") +
      " · " +
      rack.length +
      " retained",
  );
}
function tick(time) {
  if (!run) return;
  if (last !== null)
    run.time = Math.min(6, run.time + Math.min(0.1, (time - last) / 1000));
  last = time;
  draw();
  if (run.time < 6) frame = requestAnimationFrame(tick);
  else
    Studio.status(
      "The solvent front reached the top. Lift this strip to retain it.",
    );
}
function dip() {
  const n = Model.make(drops, solvent);
  if (!n) {
    Studio.status("Add a pigment drop before dipping.");
    return;
  }
  cancelAnimationFrame(frame);
  run = n;
  last = null;
  Studio.showScene(Nature.canvas);
  draw();
  frame = requestAnimationFrame(tick);
  Studio.status("Strip dipped. The solvent front is rising.");
}
function reset() {
  cancelAnimationFrame(frame);
  drops = [2, 1, 2];
  solvent = "water";
  el("solvent").value = solvent;
  run = null;
  last = null;
  rack = [{ drops: [2, 2, 1], solvent: "spirit", time: 5 }];
}
["gold", "rose", "blue"].forEach(
  (id, i) =>
    (el(id).onclick = () => {
      drops[i] = Math.min(8, drops[i] + 1);
      draw();
    }),
);
el("solvent").onchange = () => {
  solvent = el("solvent").value;
  draw();
};
el("clear").onclick = () => {
  drops = [0, 0, 0];
  draw();
};
el("dip").onclick = dip;
el("lift").onclick = () => {
  if (!run) {
    Studio.status("Dip a strip before moving it to the rack.");
    return;
  }
  cancelAnimationFrame(frame);
  rack = [run, ...rack].slice(0, 2);
  run = null;
  draw();
  Studio.status("Strip retained on the comparison rack.");
};
Nature.bind(draw, reset, "dye-column", {
  down(x, y) {
    if (x > 450 && x < 870 && y > 463 && y < 563) {
      const i = Nature.clamp(Math.round((x - 540) / 118), 0, 2);
      drops[i] = Math.min(8, drops[i] + 1);
    } else if (x > 65 && x < 429 && y > 80 && y < 491) dip();
  },
  key(k) {
    if (k === " ") {
      dip();
      return true;
    }
  },
});
