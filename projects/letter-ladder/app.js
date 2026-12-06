(() => {
  const {
    by,
    show,
    rect,
    circle,
    line,
    label,
    mid,
    stop,
    buttons,
    clickMap,
    save,
  } = Bench;
  const { tile, heading, action } = Puzzle;
  let route,
    goal,
    optimal,
    hinted = "";
  const ink = "#264b3c",
    cream = "#f5e4bd",
    red = "#a44636";
  function draw() {
    const here = route.at(-1),
      arrived = here === goal,
      options = arrived
        ? []
        : Model.neighbors(here).filter((w) => !route.includes(w));
    let g = rect(0, 0, 760, 450, "#244e40");
    for (let y = 10; y < 450; y += 11) g += line(0, y, 760, y, "#2c5748", 1);
    g +=
      heading(30, 40, "LEXICON TRANSIT") +
      label(
        728,
        40,
        goal + "  /  TERMINUS",
        15,
        "#f1cb83",
        'text-anchor="end"',
      );
    g += tile(23, 60, 714, 162, cream, "#b79d68", 12);
    for (let x = 50; x < 725; x += 20)
      g += line(x, 77, x + 7, 77, "#b6a070", 2);
    const visible = route.slice(-6),
      spacing = 680 / Math.max(visible.length, 3);
    visible.forEach((w, i) => {
      const x = 50 + i * spacing,
        y = 132;
      if (i) g += line(x - spacing + 44, y + 2, x + 10, y + 2, red, 5);
      g +=
        circle(x + 32, y, 18, i === visible.length - 1 ? red : ink) +
        circle(x + 32, y, 8, cream) +
        label(x + 32, 189, w, 22, ink, mid + ' font-weight="bold"');
    });
    g += heading(33, 259, arrived ? "ARRIVAL STAMP" : "AVAILABLE CONNECTIONS");
    if (arrived) {
      g +=
        tile(48, 283, 664, 124, "#d1dba8", "#a0b274", 14) +
        label(380, 335, "ARRIVED AT " + goal, 30, ink, mid) +
        label(
          380,
          373,
          route.length -
            1 +
            " exchanges   /   shortest " +
            (optimal.length - 1),
          20,
          ink,
          mid,
        );
    } else {
      options.forEach((w, i) => {
        const col = i % 5,
          row = Math.floor(i / 5),
          x = 30 + col * 141,
          y = 279 + row * 58;
        g +=
          "<g " +
          action("word", Model.words.indexOf(w)) +
          ">" +
          tile(x, y, 129, 47, w === hinted ? "#f2bc62" : cream, "#b8a47a", 5) +
          circle(x, y + 24, 5, "#244e40") +
          circle(x + 129, y + 24, 5, "#244e40") +
          label(x + 64, y + 30, w, 21, ink, mid + ' font-weight="bold"') +
          "</g>";
      });
    }
    show(
      g,
      route.join(" → ") +
        " · " +
        (arrived ? "Arrived" : "Choose one different letter") +
        " · shortest " +
        (optimal.length - 1) +
        " exchanges",
    );
  }
  function move(next) {
    if (route.at(-1) === goal) return;
    const changed = Model.step(route, next);
    if (changed === route) {
      Studio.status(
        "Use an unvisited word from the list that changes exactly one letter.",
      );
      return;
    }
    route = changed;
    hinted = "";
    by("word").value = "";
    draw();
    Studio.status(
      next === goal
        ? "Destination reached."
        : "Ticket punched for " + next + ".",
    );
  }
  function journey() {
    const a = by("start").value.trim().toUpperCase(),
      b = by("goal").value.trim().toUpperCase(),
      p = Model.shortest(a, b);
    if (!p.length) {
      Studio.status("Choose connected four-letter words from the word list.");
      return;
    }
    route = [a];
    goal = b;
    optimal = p;
    hinted = "";
    by("word").value = "";
    draw();
    Studio.status("Journey opened.");
  }
  function reset() {
    by("start").value = "COLD";
    by("goal").value = "WARM";
    by("list").hidden = true;
    journey();
  }
  by("list").textContent = Model.words.join(" · ");
  buttons({
    new: journey,
    back: () => {
      if (route.length > 1) route.pop();
      hinted = "";
      draw();
    },
    step: () => move(by("word").value.trim().toUpperCase()),
    hint: () => {
      const p = Model.shortest(route.at(-1), goal);
      hinted = p[1] || "";
      if (route.includes(hinted))
        Studio.status("Backtrack one stop to reach the suggested route.");
      else
        Studio.status(
          hinted ? "Try " + hinted + "." : "Already at the destination.",
        );
      draw();
    },
    book: () => (by("list").hidden = !by("list").hidden),
  });
  by("word").onkeydown = (e) => {
    if (e.key === "Enter") by("step").click();
  };
  clickMap((type, i) => {
    if (type === "word") move(Model.words[i]);
  });
  buttons({ save: () => save("letter-ladder"), reset: reset });
  reset();
})();
