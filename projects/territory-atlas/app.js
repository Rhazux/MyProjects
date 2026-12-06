"use strict";
(() => {
  const {
    by,
    surface,
    ctx,
    rect,
    poly,
    line,
    circle,
    label,
    action,
    clamp,
    announce,
  } = Arts;
  const colors = [
    "#dcaa82",
    "#a4b688",
    "#ccb67d",
    "#b6abc7",
    "#94b7ad",
    "#e2bd9a",
    "#c38c89",
    "#adb8cd",
    "#c5c58b",
    "#c8a9b5",
  ];
  const names = [
    "Amberwick",
    "Fernhaven",
    "Goldwell",
    "Lilac Moor",
    "Reedbank",
    "Pearl End",
    "Foxbridge",
    "Slate Hill",
    "Linden",
    "Rose Quay",
  ];
  let sites,
    selected,
    mode,
    relief,
    drag = null,
    serial;
  function defaults() {
    return [
      [179, 188, 51],
      [334, 291, 80],
      [449, 145, 55],
      [599, 234, 61],
      [503, 315, 38],
    ].map(([x, y, r], i) => ({ x, y, r, name: names[i], color: colors[i] }));
  }
  function path(points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  }
  function scene() {
    rect(0, 0, 800, 490, "#9ebcbb");
    for (let i = 0; i < 210; i++) {
      const x = (i * 67) % 799,
        y = (i * 31) % 415;
      line(x, y, x + 8, y - 1, "#dae3cc99");
    }
    const { island } = Territory;
    for (const factor of [1.035, 1.065]) {
      const contour = island.map(([x, y]) => [
        401 + (x - 401) * factor,
        224 + (y - 224) * factor,
      ]);
      poly(contour, null, "#799e9c", 1);
    }
    for (const [x, y, size] of [
      [109, 93, 7],
      [139, 83, 4],
      [682, 357, 8],
      [706, 342, 4],
      [74, 282, 3],
    ]) {
      poly(
        [
          [x - size, y],
          [x - 3, y - size / 2],
          [x + size, y - 2],
          [x + size / 2, y + 4],
        ],
        "#dacfaa",
        "#738d80",
        1,
      );
    }
    poly(
      island.map(([x, y]) => [x + 2, y + 7]),
      "#6a9592",
      null,
    );
    poly(island, "#e1d7ad", "#f7efd4", 8);
    const cells = sites.map((_, i) => Territory.cell(sites, i));
    cells.forEach((p, i) => {
      if (p.length) poly(p, sites[i].color, "#f7ecd4", 2.5);
    });
    ctx.save();
    path(island);
    ctx.clip();
    if (relief) {
      for (let k = 0; k < 155; k++) {
        const x = (k * 59 + 26) % 797,
          y = (k * 89 + 39) % 413;
        const v = Math.sin(x * 0.022 + y * 0.029);
        if (v > 0.24) {
          const size = 3 + ((k * 29) % 9);
          poly(
            [
              [x - size, y + 4],
              [x, y - size * 0.72],
              [x + size, y + 3],
            ],
            null,
            "#5a695855",
            1.3,
            false,
          );
          line(x, y - size * 0.72, x + size * 0.26, y + 1, "#5a695844");
        } else if (v < -0.28) {
          ctx.fillStyle = "#4a685a66";
          ctx.beginPath();
          ctx.ellipse(x, y, 1.3, 2.4, -0.3, 0, 6.3);
          ctx.fill();
        }
      }
      ctx.beginPath();
      ctx.moveTo(310, 54);
      ctx.bezierCurveTo(339, 120, 252, 131, 325, 186);
      ctx.bezierCurveTo(375, 226, 501, 220, 524, 282);
      ctx.bezierCurveTo(542, 316, 642, 320, 671, 364);
      ctx.strokeStyle = "#79a2a3";
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
    ctx.restore();
    poly(island, null, "#6e7869", 1.3);
    for (let i = 0; i < sites.length; i++) {
      const s = sites[i],
        sel = i === selected;
      if (sel) circle(s.x, s.y, 13, null, "#4f4538", 2);
      poly(
        [
          [s.x - 4, s.y + 3],
          [s.x, s.y - 5],
          [s.x + 4, s.y + 3],
        ],
        "#604b40",
      );
      circle(s.x, s.y, 3, "#fff4d2", "#504d3c", 1);
      const tx = clamp(s.x, 73, 725),
        ty = s.y + 21,
        txt = s.name || "Unnamed";
      ctx.font = "bold italic 16px Georgia";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#f1e7c7";
      ctx.strokeText(txt, tx, ty);
      ctx.fillStyle = "#373b35";
      ctx.fillText(txt, tx, ty);
      ctx.textAlign = "left";
    }
    label("N", 748, 48, "#425c58", 13, "center");
    poly(
      [
        [748, 53],
        [743, 79],
        [748, 73],
        [753, 79],
      ],
      "#426161",
    );
    rect(0, 418, 800, 72, "#f1e8cc");
    line(20, 431, 780, 431, "#8a896f");
    const landArea = Territory.area(island),
      share = (Territory.area(cells[selected]) / landArea) * 100,
      s = sites[selected];
    label(s.name || "Unnamed", 26, 461, "#3d4536", 23, "left", "Georgia");
    label(share.toFixed(1) + "% OF ISLAND", 775, 458, "#475542", 16, "right");
    by("biasOut").value = s.r + " units";
    by("move").setAttribute("aria-pressed", String(mode === "move"));
    by("plant").setAttribute("aria-pressed", String(mode === "plant"));
    by("ridges").setAttribute("aria-pressed", String(relief));
  }
  function sync() {
    by("site").replaceChildren(
      ...sites.map((s, i) => new Option(s.name || "Unnamed", i)),
    );
    by("site").value = selected;
    by("name").value = sites[selected].name;
    by("bias").value = sites[selected].r;
    scene();
  }
  function reset() {
    sites = defaults();
    serial = 5;
    selected = 0;
    mode = "move";
    relief = true;
    sync();
    announce("Five settlements share the island.");
  }
  function plant(x, y) {
    if (sites.length >= 10) {
      announce("The chart holds ten sites. Remove one to found another.");
      return;
    }
    if (!Territory.contains(x, y)) {
      announce("Choose a point on the island.");
      return;
    }
    if (sites.some((s) => Math.hypot(s.x - x, s.y - y) < 12)) {
      announce("Leave a little room around an existing settlement.");
      return;
    }
    const n = serial++;
    sites.push({
      x,
      y,
      r: 42,
      name: n < names.length ? names[n] : "Haven " + (n + 1),
      color: colors[n % colors.length],
    });
    selected = sites.length - 1;
    mode = "move";
    sync();
    announce(sites[selected].name + " founded.");
  }
  function move(x, y) {
    if (Territory.contains(x, y)) {
      sites[selected].x = x;
      sites[selected].y = y;
      scene();
    }
  }
  Arts.gesture(
    (x, y) => {
      if (mode === "plant") {
        plant(x, y);
        return;
      }
      let best = -1,
        dist = 32;
      sites.forEach((s, i) => {
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      if (best >= 0) {
        selected = best;
        drag = best;
        sync();
      }
    },
    (x, y) => {
      if (drag !== null) move(x, y);
    },
    () => {
      drag = null;
    },
  );
  Arts.key((k) => {
    const d = {
      ArrowLeft: [-6, 0],
      ArrowRight: [6, 0],
      ArrowUp: [0, -6],
      ArrowDown: [0, 6],
    }[k];
    if (d) {
      move(sites[selected].x + d[0], sites[selected].y + d[1]);
      return true;
    }
  });
  Arts.input("site", () => {
    selected = +by("site").value;
    sync();
  });
  Arts.input("name", () => {
    sites[selected].name = by("name").value;
    by("site").options[selected].text = sites[selected].name || "Unnamed";
    scene();
  });
  Arts.input("bias", () => {
    sites[selected].r = +by("bias").value;
    scene();
  });
  action("move", () => {
    mode = "move";
    scene();
  });
  action("plant", () => {
    mode = "plant";
    scene();
    announce("Tap the island to found a settlement.");
  });
  action("add", () => {
    let candidate = null,
      best = -1;
    for (let x = 112; x < 720; x += 39)
      for (let y = 98; y < 371; y += 33) {
        if (!Territory.contains(x, y)) continue;
        const distance = Math.min(
          ...sites.map((s) => Math.hypot(x - s.x, y - s.y)),
        );
        if (distance > best) {
          best = distance;
          candidate = [x, y];
        }
      }
    if (candidate) plant(...candidate);
  });
  action("remove", () => {
    if (sites.length === 1) {
      announce("Keep one settlement on the island.");
      return;
    }
    sites.splice(selected, 1);
    selected = Math.max(0, selected - 1);
    sync();
    announce("The neighbouring settlements have claimed the land.");
  });
  action("ridges", () => {
    relief = !relief;
    scene();
  });
  action("reset", reset);
  action("save", () => Arts.save("territory-atlas"));
  reset();
})();
