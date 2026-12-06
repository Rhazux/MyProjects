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
    input,
    announce,
    clamp,
  } = Arts;
  let tabs,
    pick,
    angle,
    frame = 0,
    grab,
    looseDepth = 55;
  const paper = ["#bd6454", "#438a91", "#6d916c", "#c49359", "#8b7698"];
  const dark = ["#8a4c4a", "#346472", "#50775c", "#997044", "#685b76"];
  const project = (x, y, z) => Model.project(x, y, z);
  function page(side, t) {
    const far = side * 167 * Math.sin(t),
      z = 167 * Math.cos(t);
    return [
      project(48, 0, 0),
      project(688, 0, 0),
      project(688, far, z),
      project(48, far, z),
    ];
  }
  function draw() {
    const t = (angle * Math.PI) / 360;
    Plate.frame(
      "#353c48",
      "PAPER ENGINEERING",
      Math.round(angle) + "° OPEN",
      "#f4e3bf",
    );
    for (let y = 72; y < 440; y += 18) line(0, y, 800, y, "#41505a", 0.8);
    function leaf(side, fill) {
      const points = page(side, t);
      poly(
        points.map(([a, b]) => [a, b + 5]),
        "#b48974",
      );
      poly(points, fill, "#e0ca9e", 1.3);
      const y = side * 167 * Math.sin(t),
        z = 167 * Math.cos(t);
      for (let n = 0; n < 11; n++) {
        const x = 68 + n * 55;
        line(
          ...project(x, y * 0.95, z * 0.95),
          ...project(x + 16, y * 0.95, z * 0.95),
          "#bb9f7890",
          1.3,
        );
      }
    }
    leaf(-1, "#e2cfa9");
    if (angle > 8) leaf(1, "#f1dfb8");
    const centers = Model.slots(tabs.length);
    tabs.forEach((s, i) => {
      const x = centers[i],
        h = Model.linkage(angle, s.d),
        w = Math.min(60, 212 / Math.max(1, tabs.length) + 13);
      for (const [pt, shade] of [
        [h.a, paper[i]],
        [h.b, dark[i]],
      ]) {
        const top = h.ridge,
          edge = pt;
        const proj = (u, v) =>
          project(
            x + u,
            edge[0] + (top[0] - edge[0]) * v,
            edge[1] + (top[1] - edge[1]) * v,
          );
        let profile =
          s.type === "tree"
            ? [
                [-w * 0.38, 0],
                [-w, 0.2],
                [-w * 0.57, 0.45],
                [-w * 0.79, 0.46],
                [-w * 0.32, 0.75],
                [-w * 0.49, 0.74],
                [0, 1.12],
                [w * 0.49, 0.74],
                [w * 0.32, 0.75],
                [w * 0.79, 0.46],
                [w * 0.57, 0.45],
                [w, 0.2],
                [w * 0.38, 0],
              ]
            : s.type === "crown"
              ? [
                  [-w, 0],
                  [-w, 1],
                  [-w * 0.65, 1],
                  [-w * 0.65, 0.82],
                  [-w * 0.25, 0.82],
                  [-w * 0.25, 1],
                  [w * 0.25, 1],
                  [w * 0.25, 0.82],
                  [w * 0.65, 0.82],
                  [w * 0.65, 1],
                  [w, 1],
                  [w, 0],
                ]
              : [
                  [-w, 0],
                  [-w, 0.62],
                  [0, 1.1],
                  [w, 0.62],
                  [w, 0],
                ];
        poly(
          profile.map((p) => proj(...p)),
          shade,
          "#edcc9d",
          1.1,
        );
        if (s.type !== "tree") {
          for (let j = -1; j <= 1; j++) {
            const c = j * w * 0.48;
            poly(
              [
                [c - 4, 0.18],
                [c - 4, 0.42],
                [c, 0.49],
                [c + 4, 0.42],
                [c + 4, 0.18],
              ].map((p) => proj(...p)),
              "#f4d396",
            );
          }
        } else line(...proj(0, 0.15), ...proj(0, 0.9), "#d0ca99", 1.3);
      }
      if (i === pick) {
        const a = project(x, h.b[0] + 10, h.b[1]);
        circle(...a, 4, "#a84032", "#fff0d4", 1);
      }
    });
    if (angle <= 8) leaf(1, "#c66f63");
    label("FOLD STRIP", 36, 462, "#e9d8bd", 12);
    tabs.forEach((v, i) => {
      rect(177 + i * 59, 440, 48, 21, paper[i]);
      if (i === pick) line(177 + i * 59, 466, 225 + i * 59, 466, "#f8eabd", 3);
    });
    label(tabs.length + " / 5", 760, 458, "#e9d8bd", 13, "right");
    by("open").value = Math.round(angle);
    by("openOut").value = Math.round(angle) + "°";
    by("depth").value = tabs[pick]?.d || looseDepth;
    by("depthOut").value = by("depth").value;
  }
  function stop() {
    cancelAnimationFrame(frame);
  }
  function reset() {
    stop();
    angle = 97;
    tabs = [
      { type: "crown", d: 60 },
      { type: "roof", d: 55 },
      { type: "tree", d: 65 },
    ];
    pick = 1;
    grab = null;
    looseDepth = 55;
    by("shape").value = "roof";
    draw();
    announce("Paper parade opened at 97 degrees.");
  }
  Arts.gesture(
    (x) => {
      stop();
      grab = { x, a: angle };
    },
    (x) => {
      if (grab) {
        angle = clamp(grab.a + (x - grab.x) * 0.59, 0, 180);
        draw();
      }
    },
    () => {
      grab = null;
    },
  );
  input("open", () => {
    stop();
    angle = +by("open").value;
    draw();
  });
  input("depth", () => {
    looseDepth = +by("depth").value;
    if (tabs[pick]) tabs[pick].d = looseDepth;
    draw();
  });
  action("turn", () => {
    stop();
    const from = angle,
      to = angle > 95 ? 12 : 162;
    const tick = Studio.frameClock(850);
    Studio.showScene(surface);
    function move(t) {
      const f = tick(t);
      angle = from + (to - from) * (0.5 - 0.5 * Math.cos(Math.PI * f));
      draw();
      if (f < 1) frame = requestAnimationFrame(move);
    }
    frame = requestAnimationFrame(move);
  });
  action("choose", () => {
    pick = (pick + 1) % Math.max(tabs.length, 1);
    draw();
  });
  action("add", () => {
    if (tabs.length >= 5) {
      announce("The gutter holds five folds. Lift a tab first.");
      return;
    }
    const d = +by("depth").value;
    tabs.push({ type: by("shape").value, d });
    pick = tabs.length - 1;
    draw();
  });
  action("remove", () => {
    tabs.splice(pick, 1);
    pick = Math.max(0, pick - 1);
    draw();
  });
  action("reset", reset);
  action("save", () => Arts.save("paper-parade-card"));
  reset();
})();
