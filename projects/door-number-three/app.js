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
    animate,
    stop,
    buttons,
    clickMap,
    save,
  } = Bench;
  const { tile, heading, opts, action } = Puzzle;
  let n,
    random,
    batchRandom,
    prize,
    round,
    phase,
    open,
    decision,
    stayWins,
    switchWins,
    rounds;
  const gold = "#e9bb70",
    cream = "#f9deac",
    night = "#352039";
  function draw() {
    let g = rect(0, 0, 760, 450, "#45273b") + rect(0, 69, 760, 225, "#70434b");
    g +=
      path("M0 0h145Q105 80 38 116L0 178Z", "#944a59") +
      path("M760 0H615q40 80 107 116l38 62Z", "#944a59");
    for (let x = 0; x < 760; x += 28) g += circle(x + 14, 21, 4, "#f5cb80");
    g +=
      tile(191, 29, 378, 44, night, "#aa815c", 12) +
      label(380, 58, "THE REVEAL ROOM", 24, cream, mid + ' letter-spacing="3"');
    g += path("M0 292h760v36H0Z", "#a87660");
    const w = Math.min(118, 640 / n),
      step = 650 / n;
    for (let i = 0; i < n; i++) {
      const x = 57 + (i + 0.5) * step - w / 2,
        y = 103,
        h = 188,
        selected = round?.pick === i,
        opened = phase === "done" ? 1 : round?.opened.includes(i) ? open : 0;
      g +=
        "<g " +
        action("door", i) +
        ">" +
        tile(x - 5, y - 6, w + 10, h + 10, "#d4a671", "#613949", 5) +
        rect(x, y, w, h, night);
      if (opened > 0) {
        if (i === prize) {
          for (let j = 0; j < 5; j++) {
            const fx = x + w * 0.5 + Math.cos(j * 1.35) * w * 0.22,
              fy = y + 82 + Math.sin(j * 1.35) * 14;
            g +=
              line(x + w * 0.5, y + 151, fx, fy, "#8cb18a", 3) +
              circle(fx, fy, 10, ["#dd817e", "#f4bf72", "#cf85a0"][j % 3]);
          }
          g += path(
            "M" +
              (x + w * 0.31) +
              " " +
              (y + 120) +
              "l" +
              w * 0.4 +
              " 0 -" +
              w * 0.15 +
              " 37h-" +
              w * 0.13 +
              "Z",
            "#b08563",
          );
        } else {
          g +=
            rect(x + w * 0.2, y + 94, w * 0.6, 34, "#ede0b6", 2) +
            path(
              "M" +
                (x + w * 0.2) +
                " " +
                (y + 94) +
                "l" +
                w * 0.3 +
                " 20 " +
                w * 0.3 +
                " -20",
              "none",
              "#a79273",
              2,
            );
        }
      }
      const dw = w * (1 - 0.94 * opened);
      g += tile(
        x,
        y,
        dw,
        h,
        selected ? "#9b6161" : ["#58847b", "#8d7377", "#688499"][i % 3],
        "#40283a",
        2,
      );
      if (dw > 19) {
        g +=
          tile(x + 4, y + 12, Math.max(3, dw - 8), 118, "none", "#d0aa81", 3) +
          label(
            x + dw / 2,
            y + 71,
            i + 1,
            Math.min(31, dw * 0.48),
            cream,
            mid,
          ) +
          circle(x + dw * 0.78, y + 144, 4, gold);
      }
      if (selected) g += path("M" + (x + w / 2 - 9) + " 313l9-15 9 15Z", gold);
      if (decision === i) g += circle(x + w / 2, 95, 6, "#ffcc6c");
      g += "</g>";
    }
    g +=
      rect(22, 340, 716, 91, "#301f35", 8) +
      heading(38, 365, "PAIRED TRIALS") +
      label(719, 365, rounds + " rounds", 16, cream, 'text-anchor="end"');
    for (const [i, num] of [stayWins, switchWins].entries()) {
      const y = 379 + i * 24;
      g +=
        label(38, y + 12, i ? "SWITCH" : "STAY", 12, cream) +
        rect(115, y, 550, 14, "#554154", 5) +
        rect(
          115,
          y,
          (550 * num) / Math.max(1, rounds),
          14,
          i ? "#8ac0ab" : "#df9f78",
          5,
        ) +
        label(694, y + 12, num, 15, cream, mid);
    }
    show(
      g,
      phase === "choose"
        ? "Pick a closed door · " + rounds + " paired trials"
        : phase === "done"
          ? (decision === prize ? "Bouquet found" : "Empty room") +
            " · prize behind " +
            (prize + 1)
          : "Your door " +
            (round.pick + 1) +
            " · alternative " +
            (round.alternative + 1),
    );
  }
  function fresh() {
    stop();
    prize = Math.floor(random() * n);
    round = null;
    phase = "choose";
    open = 0;
    decision = null;
    draw();
    Studio.status("Which door holds the bouquet?");
  }
  function init() {
    const seed = Number(by("seed").value);
    if (!Number.isInteger(seed) || seed < 1 || seed > 9999999) {
      Studio.status("Use a whole seed from 1 to 9999999.");
      return;
    }
    n = +by("count").value;
    random = Model.rng(seed);
    batchRandom = Model.rng(seed);
    rounds = stayWins = switchWins = 0;
    opts(
      by("ticket"),
      Array.from({ length: n }, (_, i) => [i, "Door " + (i + 1)]),
      0,
    );
    fresh();
  }
  function pick(i) {
    if (phase !== "choose") {
      Studio.status("Finish this round or choose Next round.");
      return;
    }
    by("ticket").value = i;
    round = Model.deal(n, i, prize, random);
    phase = "reveal";
    animate(
      500,
      (t) => {
        open = t;
        draw();
      },
      () => {
        phase = "offer";
        draw();
        Studio.status("The host left an alternative. Stay or switch.");
      },
    );
  }
  function settle(swap) {
    if (phase !== "offer") {
      Studio.status("Pick a door and wait for the reveal.");
      return;
    }
    decision = swap ? round.alternative : round.pick;
    phase = "done";
    draw();
    Studio.status(
      decision === prize
        ? "You found the bouquet."
        : "The other closed door held the bouquet.",
    );
  }
  function reset() {
    by("count").value = 3;
    by("seed").value = 41;
    init();
  }
  buttons({
    restart: init,
    pick: () => pick(+by("ticket").value),
    stay: () => settle(false),
    switch: () => settle(true),
    next: fresh,
    batch: () => {
      const group = Model.compare(n, 100, batchRandom);
      stayWins += group.stay;
      switchWins += group.swap;
      rounds += 100;
      draw();
      Studio.status("Both strategies played the same hundred rounds.");
    },
  });
  clickMap((type, i) => {
    if (type === "door") pick(i);
  });
  buttons({ save: () => save("door-number-three"), reset: reset });
  reset();
})();
