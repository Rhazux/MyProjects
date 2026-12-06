(() => {
  const {
    by,
    stage,
    rect,
    path,
    line,
    circle,
    label,
    mid,
    show,
    buttons,
    clickMap,
    animate,
    stop,
    save,
    coords,
  } = Bench;

  const names = [
      "Pearl",
      "Garnet",
      "Honey",
      "Aster",
      "Sage",
      "Slate",
      "Lilac",
      "Coral",
    ],
    paint = [
      "#f5e3b4",
      "#d67a78",
      "#e2b651",
      "#8a9bca",
      "#93b599",
      "#6d9aab",
      "#b59ac1",
      "#e69978",
    ];
  let graph,
    pick = 0,
    grab = null;
  function draw() {
    const cuts = Model.crossings(graph),
      blocked = Model.obstructions(graph);
    let s = rect(0, 0, 760, 450, "#433447");
    for (let i = 0; i < 34; i++)
      s += line(0, i * 17, 760, i * 17 - 124, "#594456", 1.3);
    s +=
      rect(226, 8, 44, 32, "#b59465", 5) +
      rect(237, 2, 23, 23, "#d4be89", 4) +
      circle(248, 225, 199, "#9c724c") +
      circle(248, 225, 191, "#ddc794") +
      circle(248, 225, 183, "#eee3c5");
    for (let y = 53; y < 402; y += 11)
      for (let x = 75; x < 423; x += 11)
        if (Math.hypot(x - 248, y - 225) < 176)
          s += line(x, y, x + 2, y, "#d1c5a5", 1);
    graph.edges.forEach(([a, b], i) => {
      const u = graph.points[a],
        v = graph.points[b],
        color = i % 2 ? "#a24555" : "#496574";
      s +=
        line(u.x, u.y + 2, v.x, v.y + 2, "#bba786", 4) +
        line(u.x, u.y, v.x, v.y, color, 3) +
        line(u.x, u.y, v.x, v.y, "#fff8dd", 0.7, 'stroke-dasharray="3 5"');
    });
    for (const p of cuts)
      s +=
        circle(p.x, p.y, 5.6, "#fff6dc", 'stroke="#bb492f" stroke-width="2"') +
        line(p.x - 2, p.y - 2, p.x + 2, p.y + 2, "#b94731", 1.5);
    graph.points.forEach((v, i) => {
      s +=
        '<g data-act="bead" data-n="' +
        i +
        '">' +
        circle(v.x, v.y, 19, "transparent") +
        (pick === i
          ? circle(
              v.x,
              v.y,
              16,
              "none",
              'stroke="#654353" stroke-width="2" stroke-dasharray="3 2"',
            )
          : "") +
        circle(v.x, v.y + 2, 11, "#927e67") +
        circle(v.x, v.y, 10, paint[i], 'stroke="#584f4a" stroke-width="1.5"') +
        circle(v.x - 3, v.y - 4, 2.4, "#fff9e6") +
        "</g>";
    });
    s +=
      rect(466, 54, 269, 339, "#f1e4ce", 12) +
      label(488, 94, "Thread ledger", 26, "#4f354b") +
      line(490, 110, 709, 110, "#bca98b", 1) +
      label(488, 144, "CROSSINGS", 12, "#735864", 'letter-spacing="2"') +
      label(486, 212, cuts.length, 66, cuts.length ? "#963e4f" : "#517853") +
      label(488, 247, "Lifted bead", 15, "#715665") +
      circle(506, 277, 12, paint[pick]) +
      label(530, 283, names[pick], 20, "#503747");
    for (const p of blocked)
      s += circle(p.x, p.y, 16, "none", 'stroke="#b23734" stroke-width="2"');
    s +=
      label(488, 332, graph.points.length + " beads", 15, "#63515a") +
      label(488, 360, graph.edges.length + " taut threads", 15, "#63515a");
    show(
      s,
      blocked.length
        ? cuts.length + " crossings · Separate the overlapping beads or threads"
        : cuts.length
          ? cuts.length + " crossings remain · Hollow rings mark intersections"
          : "All threads run clear · Open pattern",
    );
  }
  function choose(i) {
    pick = i;
    by("bead").value = i;
    draw();
  }
  function setup(open = false) {
    grab = null;
    graph = Model.pattern(+by("pattern").value, open);
    pick = 0;
    by("bead").innerHTML = graph.points
      .map((_, i) => '<option value="' + i + '">' + names[i] + "</option>")
      .join("");
    draw();
    Studio.status(
      open
        ? "The open layout shows the intended connections."
        : "Lift a bead and separate the crossing threads.",
    );
  }
  function nudge(dx, dy) {
    const p = graph.points[pick];
    Model.move(graph, pick, p.x + dx, p.y + dy);
    draw();
  }
  stage.style.touchAction = "none";
  stage.addEventListener("pointerdown", (e) => {
    const el = e.target.closest("[data-act=bead]");
    if (!el) return;
    grab = { i: +el.dataset.n, id: e.pointerId };
    stage.setPointerCapture(e.pointerId);
    choose(grab.i);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    const p = coords(e);
    Model.move(graph, grab.i, p.x, p.y);
    draw();
  });
  stage.addEventListener("lostpointercapture", () => (grab = null));
  const arrows = {
    ArrowLeft: [-8, 0],
    ArrowUp: [0, -8],
    ArrowDown: [0, 8],
    ArrowRight: [8, 0],
  };
  stage.onkeydown = (e) => {
    if (arrows[e.key]) {
      e.preventDefault();
      nudge(...arrows[e.key]);
    }
  };
  by("bead").onchange = (e) => choose(+e.target.value);
  by("pattern").onchange = () => setup();
  buttons({
    left: () => nudge(-8, 0),
    right: () => nudge(8, 0),
    up: () => nudge(0, -8),
    down: () => nudge(0, 8),
    open: () => setup(true),
    deal: () => setup(),
    reset: () => {
      by("pattern").value = 5;
      setup();
    },
    save: () => save("tangle-clinic"),
  });
  setup();
})();
