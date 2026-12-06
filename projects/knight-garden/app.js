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

  const palettes = {
      poppy: ["#df806d", "#e9a895", "#754e4c"],
      aster: ["#aa91c6", "#d1b3d3", "#6c567a"],
      gold: ["#e8b44c", "#f2da91", "#82602b"],
    },
    x0 = 48,
    y0 = 49,
    unit = 58;
  const center = (i) => [
      x0 + ((i % 6) + 0.5) * unit,
      y0 + (Math.floor(i / 6) + 0.5) * unit,
    ],
    cellName = (i) =>
      String.fromCharCode(65 + (i % 6)) + (Math.floor(i / 6) + 1);
  let route, stones, varieties, land, cursor;
  function blossom(x, y, colors, r = 1) {
    let s = '<g transform="translate(' + x + " " + y + ") scale(" + r + ')">';
    s += path(
      "M0 9Q-3 17 2 21M1 18Q-9 19-9 13Q-4 12 1 18",
      "none",
      "#426a47",
      2,
    );
    for (let n = 0; n < 6; n++)
      s +=
        '<ellipse cx="0" cy="-6" rx="4.3" ry="6.8" transform="rotate(' +
        n * 60 +
        ')" fill="' +
        colors[n % 2] +
        '"/>';
    return s + circle(0, 0, 3.8, colors[2]) + "</g>";
  }
  function horse(x, y) {
    return (
      '<g transform="translate(' +
      x +
      " " +
      y +
      ')">' +
      path(
        "M-17 11Q-16 0-5-7L-12-5-16-9-5-17-1-24 2-17 9-22 8-14Q22-4 14 12L19 17H-18Z",
        "#f8eaca",
        "#314c42",
        2.5,
      ) +
      path("M7-13Q18-4 11 8M-10 12H12", "none", "#99876a", 1.3) +
      circle(-3, -13, 1.4, "#2c493e") +
      "</g>"
    );
  }
  function draw(count = route.length, jump = null) {
    const trail = route.slice(0, count),
      head = trail.at(-1),
      legal = Model.legal(trail, stones),
      greens = ["#cad4a2", "#a4ba89"];
    let s =
      rect(0, 0, 760, 450, "#28483a") +
      rect(17, 17, 416, 414, "#bbac7c", 15) +
      rect(29, 31, 390, 381, "#617957", 8);
    for (let i = 0; i < 36; i++) {
      const [x, y] = center(i),
        g = greens[((i % 6) + Math.floor(i / 6)) % 2];
      s += rect(x - 28, y - 28, 56, 56, g, 3);
      for (let k = 0; k < 4; k++) {
        const a = x - 21 + ((i * 11 + k * 17) % 40),
          b = y - 21 + ((i * 7 + k * 19) % 40);
        s += path("M" + a + " " + b + "l2-4 2 3", "none", "#8fa47a", 0.9);
      }
    }
    for (let i = 0; i < 6; i++)
      s +=
        label(
          x0 + (i + 0.5) * unit,
          42,
          String.fromCharCode(65 + i),
          11,
          "#f1eacc",
          mid,
        ) + label(37, y0 + (i + 0.57) * unit, i + 1, 12, "#f1eacc", mid);
    for (let n = 1; n < trail.length; n++) {
      const a = center(trail[n - 1]),
        b = center(trail[n]);
      s += line(...a, ...b, "#f4df9c", 3, 'stroke-dasharray="4 5"');
    }
    for (let i = 0; i < 36; i++) {
      const [x, y] = center(i);
      if (stones.has(i))
        s +=
          path(
            "M" + (x - 18) + " " + (y + 8) + "l5-16 15-6 13 9 2 14-14 3z",
            "#8a9283",
            "#657260",
            1.4,
          ) +
          path(
            "M" + (x - 12) + " " + (y - 5) + "l12-5 8 6",
            "none",
            "#bcc3a9",
            2,
          );
      const visit = trail.indexOf(i);
      if (visit >= 0)
        s += blossom(x - 4, y - 2, palettes[varieties[visit]], 1.2);
      if (legal.includes(i) && !land) {
        s +=
          circle(
            x,
            y,
            18,
            "none",
            'stroke="#526d48" stroke-width="2.1" stroke-dasharray="3 4"',
          ) + circle(x, y, 3, "#fbdf93");
      }
      if (i === cursor)
        s += rect(
          x - 26,
          y - 26,
          52,
          52,
          "none",
          4,
          'stroke="#4f5841" stroke-width="2.4"',
        );
    }
    let [hx, hy] = center(head);
    if (jump) {
      const [tx, ty] = center(jump.to);
      hx += (tx - hx) * jump.t;
      hy += (ty - hy) * jump.t - 26 * Math.sin(Math.PI * jump.t);
    }
    s += horse(hx, hy - 2);
    for (let i = 0; i < 36; i++) {
      const [x, y] = center(i);
      s += rect(
        x - 28,
        y - 28,
        56,
        56,
        "transparent",
        0,
        'data-act="bed" data-n="' + i + '"',
      );
    }
    s +=
      rect(454, 37, 278, 376, "#e8ddae", 16) +
      label(477, 80, "Garden tour", 26, "#35503b") +
      label(477, 113, "BEDS PLANTED", 11, "#5d6a4e", 'letter-spacing="2"') +
      label(473, 184, trail.length, 66, "#344f3c") +
      label(554, 176, "/ " + (36 - stones.size), 22, "#6e7759");
    for (let n = 0; n < 9; n++)
      s += blossom(
        483 + n * 26,
        220 + 4 * Math.sin(n),
        palettes[varieties[Math.min(n, varieties.length - 1)]],
        0.72,
      );
    s +=
      line(474, 258, 706, 258, "#b5b385") +
      label(
        478,
        287,
        "At " + cellName(head) + "   ·   " + legal.length + " legal rides",
        16,
        "#3e5a41",
      ) +
      label(478, 319, "Next beds", 13, "#687254") +
      label(
        478,
        344,
        legal.map(cellName).join("  ") || "End of this trail",
        16,
        "#3e5742",
      ) +
      label(
        478,
        386,
        land ? "Editing stone beds" : "Riding and planting",
        14,
        "#7e5741",
      );
    show(
      s,
      trail.length +
        " planted beds · " +
        stones.size +
        " stones · " +
        (trail.length === 36 - stones.size
          ? "Full garden in bloom"
          : legal.length
            ? legal.length + " reachable beds"
            : "No further ride from this bed"),
    );
  }
  function choose(n) {
    cursor = n;
    by("target").value = n;
  }
  function act(n) {
    stop();
    choose(n);
    if (land) {
      if (route.includes(n)) {
        Studio.status("A planted bed must stay on the tour.");
      } else {
        if (stones.has(n)) stones.delete(n);
        else stones.add(n);
        Studio.status("Terrain changed at " + cellName(n) + ".");
      }
      draw();
      return;
    }
    const next = Model.ride(route, stones, n);
    if (next === route) {
      draw();
      Studio.status("Choose one of the dotted beds within a knight's move.");
      return;
    }
    route = next;
    varieties.push(by("flower").value);
    const oldCount = route.length - 1;
    animate(
      370,
      (t) => draw(oldCount, { to: n, t }),
      () => {
        draw();
        Studio.status(
          route.length === 36 - stones.size
            ? "Garden complete. Every available bed is in bloom."
            : "Planted " + cellName(n) + ".",
        );
      },
    );
  }
  function replay() {
    stop();
    if (route.length === 1) {
      Studio.status("Plant another bed to replay the tour.");
      return;
    }
    let n = 1;
    function hop() {
      const to = route[n];
      animate(
        350,
        (t) => draw(n, { to, t }),
        () => {
          n++;
          if (n < route.length) hop();
          else {
            draw();
            Studio.status("The entire tour is in bloom.");
          }
        },
      );
    }
    hop();
  }
  function setMode(b) {
    land = b;
    by("mode").setAttribute("aria-pressed", b);
    by("mode").textContent = b ? "Return to riding" : "Place stones";
    by("act").textContent = b ? "Toggle stone" : "Ride to bed";
  }
  function setup() {
    stop();
    const board = Model.plan(by("plan").value);
    route = board.path;
    stones = board.stones;
    varieties = [by("flower").value];
    setMode(false);
    choose(Model.legal(route, stones)[0]);
    draw();
    Studio.status("Follow the dotted beds to plant a flowering tour.");
  }
  by("target").innerHTML = Array.from(
    { length: 36 },
    (_, i) => '<option value="' + i + '">' + cellName(i) + "</option>",
  ).join("");
  by("target").onchange = (e) => {
    choose(+e.target.value);
    draw();
  };
  by("plan").onchange = setup;
  buttons({
    mode: () => {
      stop();
      setMode(!land);
      draw();
    },
    act: () => act(cursor),
    undo: () => {
      stop();
      if (route.length > 1) {
        route.pop();
        varieties.pop();
      }
      choose(route.at(-1));
      draw();
    },
    replay,
    example: () => {
      setup();
      route = [...Model.exampleTours[by("plan").value]];
      varieties = route.map(
        (_, i) => ["poppy", "gold", "aster"][Math.floor(i / 4) % 3],
      );
      choose(route.at(-1));
      draw();
      Studio.status(
        "A complete tour of the original plan. Replay its flowering trail.",
      );
    },
    reset: () => {
      by("flower").value = "poppy";
      by("plan").value = "courtyard";
      setup();
    },
    save: () => save("knight-garden"),
  });
  clickMap((a, n) => act(n));
  stage.onkeydown = (e) => {
    const delta = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (delta) {
      e.preventDefault();
      choose(
        Math.max(0, Math.min(5, Math.floor(cursor / 6) + delta[1])) * 6 +
          Math.max(0, Math.min(5, (cursor % 6) + delta[0])),
      );
      draw();
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      act(cursor);
    }
  };
  setup();
})();
