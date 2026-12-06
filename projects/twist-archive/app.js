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

  const palette = {
    U: "#ffe8a2",
    R: "#ed774b",
    F: "#64c7b5",
    D: "#e9c2de",
    L: "#7aa8dc",
    B: "#a4bd76",
  };
  let cube,
    history,
    sleeve,
    reverse = false;
  function project(p) {
    return [238 + (p[0] - p[2]) * 50, 217 + (p[0] + p[2]) * 24 - p[1] * 53];
  }
  function draw(from = cube, motion = null, t = 1) {
    let s =
      rect(0, 0, 760, 450, "#133c3b") +
      path("M0 337L440 135 760 270V450H0Z", "#1c4948");
    for (let k = -8; k < 12; k++) {
      s +=
        line(k * 66, 450, k * 66 + 410, 253, "#38615b", 1) +
        line(k * 66, 450, k * 66 - 410, 253, "#38615b", 1);
    }
    s +=
      label(28, 38, "POCKET CUBE", 16, "#c4ddcb", 'letter-spacing="3"') +
      '<ellipse cx="243" cy="362" rx="131" ry="25" fill="#082b29" opacity=".8"/>';
    const quads = [];
    for (const st of from) {
      const axis = st.n.findIndex((v) => Math.abs(v) === 1),
        a = (axis + 1) % 3,
        b = (axis + 2) % 3;
      const turn = (v) => {
        if (!motion) return v;
        const [ax, sign] = Model.faces[motion.f];
        return st.p[ax] === sign
          ? Model.spin(v, ax, (-sign * motion.d * t * Math.PI) / 2)
          : v;
      };
      const normal = turn(st.n);
      if (normal[0] * 0.91 + normal[1] * 0.83 + normal[2] * 0.91 < 0.014)
        continue;
      const c = st.p.map((p, i) => p + 0.94 * st.n[i]),
        pts = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([u, v]) => {
          const q = [...c];
          q[a] += u * 0.94;
          q[b] += v * 0.94;
          return project(turn(q)).join(",");
        });
      const v = turn(c);
      quads.push([
        v[0] + 0.905 * v[1] + v[2],
        '<polygon points="' +
          pts.join(" ") +
          '" fill="' +
          palette[st.color] +
          '" stroke="#133b38" stroke-width="5" stroke-linejoin="round"/>',
      ]);
    }
    s += quads
      .sort((a, b) => a[0] - b[0])
      .map((q) => q[1])
      .join("");
    s +=
      rect(450, 50, 279, 290, "#f0e9ce", 14) +
      label(472, 82, "Face atlas", 25, "#214437");
    const places = {
      U: [1, 0],
      L: [0, 1],
      F: [1, 1],
      R: [2, 1],
      B: [3, 1],
      D: [1, 2],
    };
    for (const [f, [col, row]] of Object.entries(places)) {
      const x = 470 + col * 58,
        y = 106 + row * 73;
      s +=
        '<g data-act="' +
        f +
        '">' +
        rect(x - 2, y - 2, 53, 70, "transparent") +
        rect(x, y, 48, 48, "#284d43", 4);
      Model.readFace(cube, f).forEach((v, i) => {
        s += rect(
          x + 3 + (i % 2) * 22,
          y + 3 + Math.floor(i / 2) * 22,
          20,
          20,
          palette[v],
          2,
        );
      });
      s += label(x + 23, y + 63, f, 12, "#23453d", mid) + "</g>";
    }
    s +=
      "<desc>Full turn sequence: " +
      history.map((m) => m.f + (m.d < 0 ? "′" : "")).join(" ") +
      "</desc>";
    s +=
      rect(20, 391, 720, 40, "#0c302f", 8) +
      label(
        35,
        416,
        history.length
          ? "Sequence   " +
              history
                .slice(-15)
                .map((m) => m.f + (m.d < 0 ? "′" : ""))
                .join("  ·  ")
          : "Sequence   •   solved sleeve",
        15,
        "#ecdca3",
      );
    const uniform = Object.keys(palette).filter(
      (f) => new Set(Model.readFace(cube, f)).size === 1,
    ).length;
    show(
      s,
      history.length +
        " recorded turns · " +
        uniform +
        " uniform faces out of six",
    );
  }
  function turn(f, d, record = true, after) {
    const before = cube;
    cube = Model.move(cube, f, d);
    if (record) history.push({ f, d });
    draw(before, { f, d }, 0);
    animate(
      300,
      (t) => draw(before, { f, d }, t * t * (3 - 2 * t)),
      () => {
        draw();
        after?.();
      },
    );
  }
  function unwind(all) {
    stop();
    const m = history.pop();
    if (!m) {
      draw();
      return;
    }
    turn(
      m.f,
      -m.d,
      false,
      all && history.length ? () => unwind(true) : undefined,
    );
  }
  function replay() {
    const sequence = (history.length ? history : sleeve).map((m) => ({ ...m }));
    if (!sequence.length) {
      Studio.status("Record at least one turn to replay.");
      return;
    }
    stop();
    cube = Model.solved();
    history = [];
    sleeve = sequence;
    let i = 0;
    function step() {
      if (i >= sequence.length) {
        Studio.status("Your pattern has been replayed.");
        return;
      }
      const m = sequence[i++];
      turn(m.f, m.d, true, step);
    }
    step();
  }
  function reset() {
    stop();
    cube = Model.solved();
    history = [];
    sleeve = [];
    reverse = false;
    by("direction").textContent = "Turn clockwise";
    by("direction").setAttribute("aria-pressed", "false");
    draw();
    Studio.status("The cube is solved. Choose a face.");
  }
  function mix() {
    reset();
    const moves = ["R", "U", "F", "L", "U", "B"];
    let i = 0;
    function step() {
      if (i < moves.length) turn(moves[i++], 1, true, step);
    }
    step();
    Studio.status("Applying a six-turn example scramble.");
  }
  for (const f of Object.keys(palette))
    by("face" + f).onclick = () => turn(f, reverse ? -1 : 1);
  buttons({
    mix,
    reset,
    back: () => unwind(false),
    rewind: () => {
      if (history.length) sleeve = history.map((m) => ({ ...m }));
      unwind(true);
    },
    replay,
    save: () => save("twist-archive"),
    direction: () => {
      reverse = !reverse;
      by("direction").setAttribute("aria-pressed", reverse);
      by("direction").textContent = reverse
        ? "Turn counterclockwise"
        : "Turn clockwise";
    },
  });
  clickMap((f) => {
    if (palette[f]) turn(f, reverse ? -1 : 1);
  });
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const f = e.key.toUpperCase();
    if (palette[f]) {
      e.preventDefault();
      turn(f, e.shiftKey ? -1 : 1);
    }
  });
  reset();
})();
