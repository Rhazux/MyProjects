(() => {
  const {
    by,
    stage,
    show,
    rect,
    path,
    line,
    label,
    mid,
    buttons,
    coords,
    save,
  } = Bench;
  const { tile, heading, gridKeys, opts, action } = Puzzle;
  let map,
    cursor,
    history,
    ballots,
    down = false,
    prior,
    changed;
  const fills = ["#e5b7a0", "#b1c9a0", "#e6d096", "#b9c9d5"],
    edges = ["#955f50", "#5f8266", "#a1844b", "#658293"],
    names = ["Wharf", "Hill", "Mill", "Green"],
    ox = 30,
    oy = 99,
    w = 77,
    h = 69;
  function draw() {
    const stats = Model.tally(map),
      ok = stats.every((v) => v.valid),
      seats = (c) => stats.filter((v) => v.winner === c).length;
    let g =
      rect(0, 0, 760, 450, "#cee2d5") +
      path("M0 50Q170 20 270 61 T580 48L620 0H0Z", "#88b8af") +
      path("M0 440q190-88 330-36t430-15v61H0Z", "#88b8af");
    for (let x = 8; x < 760; x += 33)
      g += path("M" + x + " 18q6 5 13 0", "none", "#b9d1c3", 2);
    g += heading(30, 69, "REEDWATER MUNICIPAL SURVEY", "#2c504b");
    for (let i = 0; i < 24; i++) {
      const col = i % 6,
        row = Math.floor(i / 6),
        x = ox + col * w,
        y = oy + row * h,
        ward = map[i];
      g += rect(x + 1, y + 1, w - 2, h - 2, fills[ward], 3);
      for (let j = 0; j < 3; j++) {
        const bx = x + 11 + j * 19,
          byy = y + 25 - ((i + j) % 3) * 3;
        g +=
          rect(bx, byy, 12, 12, "#f1e4c9") +
          path("M" + (bx - 2) + " " + byy + "l8-7 8 7Z", edges[ward]) +
          rect(bx + 4, byy + 6, 3, 6, edges[ward]);
      }
      g += label(
        x + 7,
        y + 13,
        String.fromCharCode(65 + col) + (row + 1),
        9,
        "#3d514a",
      );
      if (ballots) {
        for (let j = 0; j < 10; j++)
          g += rect(
            x + 6 + j * 6.4,
            y + 50,
            4,
            8,
            j < Model.votes[i] ? "#9b522a" : "#14766f",
            1,
          );
      }
      if (i === cursor)
        g += tile(x + 3, y + 3, w - 6, h - 6, "none", "#374835", 3);
      for (const [cond, a, b, c, d] of [
        [col === 0 || map[i - 1] !== ward, x, y, x, y + h],
        [row === 0 || map[i - 6] !== ward, x, y, x + w, y],
        [col === 5, x + w, y, x + w, y + h],
        [row === 3, x, y + h, x + w, y + h],
      ])
        if (cond) g += line(a, b, c, d, "#344b45", 4);
      g += rect(x, y, w, h, "transparent", 0, action("precinct", i));
    }
    g +=
      tile(516, 74, 222, 308, "#f5eedb", "#7c9985", 9) +
      heading(530, 106, "WARD LEDGER", "#36534e");
    stats.forEach((v, i) => {
      const y = 126 + i * 59;
      g +=
        rect(530, y, 27, 38, fills[i], 3) +
        label(544, y + 25, String.fromCharCode(65 + i), 17, "#334a42", mid) +
        label(
          567,
          y + 14,
          names[i] + " · " + v.pop + " people",
          14,
          "#334a42",
        ) +
        label(
          567,
          y + 34,
          v.parts === 1
            ? v.amber + " : " + v.teal + " · " + v.winner
            : v.parts + " land parcels",
          13,
          v.valid ? "#47665a" : "#9d4b37",
        );
    });
    g +=
      label(33, 414, "AMBER  /  TEAL", 14, "#26493f") +
      label(
        729,
        414,
        ok
          ? seats("amber") + " AMBER  ·  " + seats("teal") + " TEAL"
          : "DRAFT BOUNDARIES",
        16,
        "#26493f",
        'text-anchor="end"',
      );
    show(
      g,
      ok
        ? "Valid map · amber " + seats("amber") + " · teal " + seats("teal")
        : "Draft map · " +
            stats.filter((v) => v.valid).length +
            " / 4 balanced and connected wards",
    );
  }
  function paint(i) {
    if (i < 0 || i >= 24) return;
    cursor = i;
    by("cell").value = i;
    const ward = +by("ward").value;
    if (map[i] !== ward) {
      map[i] = ward;
      changed = true;
    }
    draw();
  }
  function tap(i) {
    const before = map.slice();
    changed = false;
    paint(i);
    if (changed) history.push(before);
  }
  function under(e) {
    const { x, y } = coords(e),
      c = Math.floor((x - ox) / w),
      r = Math.floor((y - oy) / h);
    return c >= 0 && c < 6 && r >= 0 && r < 4 ? c + r * 6 : -1;
  }
  stage.style.touchAction = "none";
  stage.addEventListener("pointerdown", (e) => {
    const i = under(e);
    if (i < 0) return;
    down = true;
    changed = false;
    prior = map.slice();
    stage.setPointerCapture(e.pointerId);
    paint(i);
  });
  stage.addEventListener("pointermove", (e) => {
    if (down && under(e) !== cursor) paint(under(e));
  });
  function finish() {
    if (down && changed) history.push(prior);
    down = false;
  }
  stage.addEventListener("pointerup", finish);
  stage.addEventListener("pointercancel", finish);
  function preset(block) {
    history.push(map.slice());
    map = Model.plan(block);
    draw();
  }
  function reset() {
    map = Model.plan(false);
    history = [];
    cursor = 0;
    ballots = true;
    down = false;
    by("ward").value = 0;
    opts(
      by("cell"),
      map.map((_, i) => [
        i,
        String.fromCharCode(65 + (i % 6)) + (1 + Math.floor(i / 6)),
      ]),
      0,
    );
    by("votes").textContent = "Hide ballots";
    draw();
    Studio.status("The same ballots are counted under every boundary plan.");
  }
  buttons({
    stripes: () => preset(false),
    blocks: () => preset(true),
    undo: () => {
      if (history.length) map = history.pop();
      draw();
    },
    votes: () => {
      ballots = !ballots;
      by("votes").textContent = ballots ? "Hide ballots" : "Show ballots";
      draw();
    },
    assign: () => tap(+by("cell").value),
  });
  by("cell").onchange = () => {
    cursor = +by("cell").value;
    draw();
  };
  gridKeys(
    6,
    4,
    () => cursor,
    (i) => {
      cursor = i;
      by("cell").value = i;
      draw();
    },
    tap,
  );
  buttons({ save: () => save("district-desk"), reset: reset });
  reset();
})();
