(() => {
  const {
    by,
    show,
    rect,
    circle,
    path,
    line,
    label,
    mid,
    buttons,
    clickMap,
    save,
  } = Bench;
  const { tile, heading, gridKeys, action } = Puzzle;
  let pattern, marks, editing, cursor, history;
  function draw() {
    const grid = editing ? pattern : marks,
      target = Model.clues(pattern),
      hits = Model.matches(grid, target),
      done = [...hits.rows, ...hits.cols].filter(Boolean).length;
    let g = rect(0, 0, 760, 450, "#603b57");
    for (let x = 0; x < 760; x += 12) g += line(x, 0, x, 450, "#69455e", 1);
    for (let y = 1; y < 450; y += 12) g += line(0, y, 760, y, "#6b4861", 1);
    g +=
      tile(64, 20, 442, 412, "#e7d5b6", "#ac886d", 18) +
      tile(88, 40, 393, 370, "#f4e4c6", "#d1ae8d", 8);
    const baseX = 165,
      baseY = 112,
      size = 55;
    for (let i = 0; i < 5; i++) {
      const color = !editing && hits.rows[i] ? "#9a552b" : "#56394a";
      g += label(
        152,
        baseY + i * size + 34,
        target.rows[i].join(" ") || "0",
        18,
        color,
        'text-anchor="end" font-weight="bold"',
      );
      const clue = target.cols[i].length ? target.cols[i] : [0];
      clue.forEach(
        (v, j) =>
          (g += label(
            baseX + i * size + 27,
            98 - (clue.length - 1 - j) * 16,
            v,
            15,
            !editing && hits.cols[i] ? "#9a552b" : "#56394a",
            mid,
          )),
      );
    }
    for (let i = 0; i < 25; i++) {
      const x = baseX + (i % 5) * size,
        y = baseY + Math.floor(i / 5) * size;
      g +=
        "<g " +
        action("cell", i) +
        ">" +
        tile(x, y, 54, 54, grid[i] === 1 ? "#b65869" : "#e6cead", "#c0a183", 2);
      if (grid[i] === 1) {
        for (let k = 0; k < 4; k++)
          g +=
            line(
              x + 8 + k * 10,
              y + 12,
              x + 16 + k * 10,
              y + 31,
              "#f2afa2",
              3,
            ) +
            line(x + 8 + k * 10, y + 33, x + 16 + k * 10, y + 16, "#df897f", 3);
      }
      if (grid[i] === -1)
        g +=
          line(x + 16, y + 16, x + 37, y + 37, "#926777", 3) +
          line(x + 37, y + 16, x + 16, y + 37, "#926777", 3);
      if (i === cursor) g += tile(x + 3, y + 3, 48, 48, "none", "#472f40", 3);
      g += "</g>";
    }
    g +=
      heading(537, 66, editing ? "PATTERN" : "PUZZLE") +
      label(538, 110, editing ? "Sampler" : "Line check", 25, "#fff1d2");
    for (let i = 0; i < 10; i++) {
      let x = 548 + (i % 5) * 34,
        y = 149 + Math.floor(i / 5) * 30,
        hit = i < 5 ? hits.rows[i] : hits.cols[i - 5];
      g +=
        circle(x, y, 10, !editing && hit ? "#edb75f" : "#b58d9b") +
        circle(x, y, 3, "#603b57");
    }
    g +=
      path(
        "M543 338 Q570 299 606 331 T682 311 Q698 299 684 291",
        "none",
        "#edb488",
        3,
      ) +
      line(627, 370, 689, 278, "#f1ded3", 4) +
      circle(687, 281, 2, "#755566");
    show(
      g,
      editing
        ? "Designing a patch · " + pattern.filter(Boolean).length + " stitches"
        : done === 10
          ? "All ten clues match · Patch complete"
          : done + " / 10 matching lines · Solving",
    );
  }
  function paint(i) {
    cursor = i;
    const grid = editing ? pattern : marks;
    const val = editing ? Number(!grid[i]) : Number(by("tool").value);
    if (grid[i] !== val) {
      history.push([i, grid[i]]);
      grid[i] = val;
    }
    draw();
  }
  function load() {
    pattern = Model.preset(by("sample").value);
    marks = Array(25).fill(0);
    cursor = 0;
    editing = true;
    history = [];
    draw();
    Studio.status("Edit the cloth or fold the sample to solve it.");
  }
  function reset() {
    by("sample").value = "tulip";
    by("tool").value = "1";
    load();
  }
  buttons({
    solve: () => {
      editing = false;
      marks = Array(25).fill(0);
      history = [];
      draw();
      Studio.status("The sample is folded away. Read the edge clues.");
    },
    design: () => {
      editing = true;
      history = [];
      draw();
    },
    undo: () => {
      const v = history.pop();
      if (v) {
        (editing ? pattern : marks)[v[0]] = v[1];
        cursor = v[0];
      }
      draw();
    },
    check: () => {
      draw();
      Studio.status(
        editing
          ? "Fold the sample to check a solution."
          : by("measure").textContent,
      );
    },
  });
  by("sample").onchange = load;
  clickMap((type, i) => {
    if (type === "cell") paint(i);
  });
  gridKeys(
    5,
    5,
    () => cursor,
    (i) => {
      cursor = i;
      draw();
    },
    paint,
  );
  buttons({ save: () => save("patchwork-picross"), reset: reset });
  reset();
})();
