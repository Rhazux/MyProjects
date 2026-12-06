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
  const frames = [
    [133, 136, 91],
    [133, 366, 91],
    [524, 253, 171],
  ];
  const palette = [
    "#eab3a4",
    "#b794ca",
    "#a8c0d7",
    "#dfaece",
    "#96a5cf",
    "#e2b9ba",
  ];
  let forms,
    map,
    selected,
    blend,
    dragging = null,
    playing = false,
    frame = 0;
  function coords(shape, [cx, cy, r]) {
    return shape.map(([x, y]) => [cx + x * r, cy + y * r]);
  }
  function shape(points, box, handles, which) {
    const p = coords(points, box),
      ctr = p.reduce(
        (a, b) => [a[0] + b[0] / p.length, a[1] + b[1] / p.length],
        [0, 0],
      );
    const tones = handles
      ? which === 0
        ? ["#60a99f", "#87bcb0", "#42847f"]
        : ["#d68758", "#edb075", "#ba7059"]
      : palette;
    for (let i = 0; i < p.length; i++) {
      poly(
        [ctr, p[i], p[(i + 1) % p.length]],
        tones[i % tones.length],
        handles ? "#26364155" : "#3f384a5c",
        1,
      );
    }
    poly(p, null, handles ? "#e1ddc2" : "#fff1d4", 2);
    if (handles) {
      for (let i = 0; i < p.length; i++) {
        const sel = i === (which ? map[selected] : selected);
        circle(
          ...p[i],
          sel ? 7 : 4,
          sel ? "#ffe68f" : "#344452",
          "#e8e1c9",
          1.3,
        );
        if (sel) label(String(i + 1), p[i][0] + 9, p[i][1] - 7, "#ffeda1", 13);
      }
    } else {
      circle(...ctr, 3, "#ffe7c0");
    }
  }
  function draw() {
    rect(0, 0, 800, 490, "#253744");
    rect(271, 0, 529, 490, "#303143");
    for (let x = 282; x < 800; x += 23)
      for (let y = 16; y < 490; y += 23) circle(x, y, 0.9, "#625565");
    for (const [x, y, r] of frames) {
      circle(x, y, r + 5, null, "#9292a64d", 1);
      line(x - r - 13, y, x + r + 13, y, "#a4a8ba40");
      line(x, y - r - 10, x, y + r + 10, "#a4a8ba40");
    }
    line(16, 246, 250, 246, "#637681");
    label("A  /  MANTA", 22, 27, "#a3d8c6");
    label("B  /  MAPLE", 22, 274, "#f2bd90");
    shape(forms[0], frames[0], true, 0);
    shape(forms[1], frames[1], true, 1);
    shape(Morph.blend(forms[0], forms[1], map, blend), frames[2], false);
    label("INTERPOLATED PLATE", 293, 34, "#c7bfd4");
    label(
      Math.round(blend * 100) + "%",
      768,
      40,
      "#f8e6d5",
      28,
      "right",
      "Georgia",
    );
    for (let i = 0; i < 12; i++) {
      const x = 310 + i * 38;
      line(x, 454, x + (map[i] - i) * 38, 469, "#ab96af");
      circle(
        x,
        454,
        i === selected ? 4 : 2,
        i === selected ? "#ffe39c" : "#a99cb8",
      );
    }
    by("mixOut").value = Math.round(blend * 100) + "%";
    by("mix").value = Math.round(blend * 100);
    by("source").value = selected;
    by("target").value = map[selected];
  }
  for (const id of ["source", "target"]) {
    for (let i = 0; i < 12; i++)
      by(id).add(new Option("Landmark " + (i + 1), i));
  }
  function stop() {
    playing = false;
    cancelAnimationFrame(frame);
    by("play").textContent = "Play morph";
  }
  function reset() {
    stop();
    forms = Morph.originals();
    map = forms[0].map((_, i) => i);
    selected = 2;
    blend = 0.5;
    by("side").value = 0;
    draw();
    announce("The two outlines are paired clockwise.");
  }
  function nudge(k) {
    const which = +by("side").value,
      point = forms[which][which ? map[selected] : selected],
      d = {
        ArrowLeft: [-0.04, 0],
        ArrowRight: [0.04, 0],
        ArrowUp: [0, -0.04],
        ArrowDown: [0, 0.04],
      }[k];
    if (!d) return;
    point[0] = clamp(point[0] + d[0], -1.08, 1.08);
    point[1] = clamp(point[1] + d[1], -1.08, 1.08);
    draw();
    return true;
  }
  Arts.key(nudge);
  Arts.gesture(
    (x, y) => {
      if (x > 260) return;
      const which = y < 246 ? 0 : 1,
        pts = coords(forms[which], frames[which]);
      let best = 0;
      pts.forEach((p, i) => {
        if (
          Math.hypot(p[0] - x, p[1] - y) <
          Math.hypot(pts[best][0] - x, pts[best][1] - y)
        )
          best = i;
      });
      if (Math.hypot(pts[best][0] - x, pts[best][1] - y) > 28) return;
      dragging = [which, best];
      by("side").value = which;
      selected = which ? map.indexOf(best) : best;
      draw();
    },
    (x, y) => {
      if (!dragging) return;
      const [which, i] = dragging,
        [cx, cy, r] = frames[which];
      forms[which][i] = [
        clamp((x - cx) / r, -1.08, 1.08),
        clamp((y - cy) / r, -1.08, 1.08),
      ];
      draw();
    },
    () => {
      dragging = null;
    },
  );
  Arts.input("source", () => {
    selected = +by("source").value;
    draw();
  });
  Arts.input("target", () => {
    map = Morph.swap(map, selected, +by("target").value);
    draw();
    announce("Correspondence swapped.");
  });
  Arts.input("mix", () => {
    stop();
    blend = +by("mix").value / 100;
    draw();
  });
  action("rematch", () => {
    map = forms[0].map((_, i) => i);
    draw();
    announce("Clockwise outline match restored.");
  });
  action("play", () => {
    if (playing) {
      stop();
      return;
    }
    playing = true;
    by("play").textContent = "Pause morph";
    Studio.showScene(surface);
    const tick = Studio.frameClock(4800);
    function render(stamp) {
      const t = tick(stamp);
      blend = (1 - Math.cos(2 * Math.PI * t)) / 2;
      draw();
      if (t < 1) frame = requestAnimationFrame(render);
      else stop();
    }
    frame = requestAnimationFrame(render);
  });
  action("reset", reset);
  action("save", () => Arts.save("morph-study"));
  reset();
})();
