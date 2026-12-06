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

  let rule, seed, rows;
  function draw() {
    const fabric = Model.cloth(seed, rule, rows);
    let s = rect(0, 0, 760, 450, "#252b4a");
    for (let x = 0; x < 770; x += 17)
      s += line(x, 0, x - 100, 450, "#333951", 1);
    s +=
      label(28, 38, "Pattern draft", 24, "#f1deb3") +
      label(
        725,
        36,
        "RULE " + rule,
        13,
        "#efb48a",
        'text-anchor="end" letter-spacing="2"',
      );
    for (let n = 0; n < 8; n++) {
      const x = 28 + 88 * n,
        on = (rule >> n) & 1;
      s +=
        '<g data-act="rule" data-n="' +
        n +
        '">' +
        rect(x, 56, 78, 62, on ? "#e2bc83" : "#4d5169", 7);
      for (let i = 0; i < 3; i++)
        s += circle(
          x + 23 + i * 15,
          73,
          4,
          (n >> (2 - i)) & 1 ? "#fbeac4" : "#303750",
          'stroke="#303750" stroke-width="1"',
        );
      s +=
        path(
          "M" + (x + 32) + " 85l7 5 7-5",
          "none",
          on ? "#7d593a" : "#b3aeaa",
          1.3,
        ) +
        circle(x + 39, 102, 6, on ? "#a64845" : "#242b48") +
        "</g>";
    }
    const x0 = 65,
      step = 15.3,
      dy = 5.1,
      y0 = 178;
    s +=
      rect(43, 143, 674, 252, "#674b45", 12) +
      rect(55, 151, 650, 236, "#e8c897", 8) +
      rect(61, 153, 638, 231, "#353951", 4);
    for (let i = 0; i < 41; i++) {
      const x = x0 + i * step;
      s += line(x + 7, 155, x + 7, 382, "#565775", 0.8);
      s +=
        '<g data-act="seed" data-n="' +
        i +
        '">' +
        rect(x, 155, step, 18, seed[i] ? "#edb974" : "#454962", 1) +
        line(x + 2, 170, x + 13, 170, seed[i] ? "#934d49" : "#74768b", 1) +
        "</g>";
    }
    const first = Math.max(0, rows - 40);
    fabric.slice(first).forEach((row, j) => {
      const y = y0 + j * dy;
      const empty = j % 2 ? "#444864" : "#383e59";
      s += rect(x0, y, 41 * step, dy - 0.55, empty);
      row.forEach((v, i) => {
        if (!v) return;
        const x = x0 + i * step;
        s +=
          rect(
            x,
            y,
            step - 0.9,
            dy - 0.6,
            (i + j) % 3 ? "#de9d83" : "#e6be83",
            1,
          ) + line(x + 3, y + 1, x + 10, y + 3, "#f6d5aa", 0.7);
      });
    });
    s +=
      rect(35, 378, 690, 19, "#956a50", 7) +
      rect(42, 381, 676, 5, "#cfa978", 2) +
      circle(36, 388, 10, "#e0b778", 'stroke="#775848" stroke-width="3"') +
      circle(725, 388, 10, "#e0b778", 'stroke="#775848" stroke-width="3"');
    s +=
      label(
        44,
        427,
        "SEED STRIP ABOVE · NEWEST PICKS BELOW",
        12,
        "#c5c3c4",
        'letter-spacing="1.5"',
      ) + label(716, 427, rows + " picks", 16, "#ecd5b7", 'text-anchor="end"');
    show(
      s,
      "Rule " +
        rule +
        " · " +
        seed.reduce((a, b) => a + b, 0) +
        " active seed stitches · Generations " +
        (first + 1) +
        "–" +
        rows,
    );
  }
  function setRule(n) {
    stop();
    rule = n;
    const known = Array.from(by("rule").options).some((o) => +o.value === n);
    by("rule").value = known ? n : -1;
    draw();
  }
  function toggleRule(n) {
    by("hood").value = n;
    setRule(rule ^ (1 << n));
  }
  function flipSeed(i) {
    i = Math.max(0, Math.min(40, i || 0));
    stop();
    by("seedindex").value = i + 1;
    seed[i] ^= 1;
    draw();
  }
  function wind(amount) {
    stop();
    const from = rows,
      to = Math.min(100, Math.max(1, rows + amount));
    if (to === from) {
      Studio.status("The loom holds one to one hundred picks.");
      return;
    }
    animate(
      720,
      (t) => {
        rows = Math.round(from + (to - from) * t);
        draw();
      },
      () => Studio.status("Wound to generation " + rows + "."),
    );
  }
  function reset() {
    stop();
    rows = 29;
    seed = Model.singleton();
    by("seedindex").value = 21;
    by("hood").value = 0;
    setRule(90);
    Studio.status("Tap a rule card to change the pattern at its source.");
  }
  clickMap((a, n) => (a === "rule" ? toggleRule(n) : flipSeed(n)));
  by("rule").onchange = (e) => setRule(+e.target.value);
  buttons({
    ruleflip: () => toggleRule(+by("hood").value),
    seedflip: () => flipSeed(Math.floor(+by("seedindex").value) - 1),
    weave: () => wind(12),
    unroll: () => wind(-6),
    scatter: () => {
      stop();
      seed = seed.map((_, i) => Number(i % 7 === 2 || i % 11 === 3));
      draw();
    },
    reset,
    save: () => save("cellular-loom"),
  });
  reset();
})();
