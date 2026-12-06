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

  const colors = ["", "#e6ad58", "#e58479", "#78beaf", "#8eabd7"];
  let gates, input, waiting, phase, proof;
  const Y = (i) => 115 + 62 * i;
  function draw() {
    const count = gates.length,
      edges = Array.from(
        { length: count + 2 },
        (_, i) => 85 + i * (586 / (count + 1)),
      );
    const states = Model.trace(input, gates);
    let s =
      rect(0, 0, 760, 450, "#172e42") + rect(15, 18, 730, 416, "#243e50", 13);
    for (let i = 0; i < 36; i++)
      s += line(46 + 19 * i, 68, 46 + 19 * i, 342, "#304d5d");
    s +=
      label(39, 53, "Comparator tracks", 24, "#f1e4ba") +
      label(
        719,
        50,
        "4 LANES",
        12,
        "#afc9c1",
        'text-anchor="end" letter-spacing="2"',
      );
    for (let lane = 0; lane < 4; lane++) {
      s +=
        line(80, Y(lane) + 4, 686, Y(lane) + 4, "#172d3a", 7) +
        line(80, Y(lane), 685, Y(lane), "#96acac", 2) +
        path("M688 " + (Y(lane) - 5) + "l8 5-8 5", "none", "#a8b8b2", 2);
      s +=
        '<g data-act="lane" data-n="' +
        lane +
        '">' +
        rect(
          29,
          Y(lane) - 17,
          39,
          34,
          waiting === lane ? "#eed49d" : "#36576b",
          6,
        ) +
        label(
          48,
          Y(lane) + 6,
          lane + 1,
          19,
          waiting === lane ? "#1b3946" : "#e6ddbf",
          mid,
        ) +
        "</g>";
    }
    gates.forEach(([a, b], i) => {
      const x = edges[i + 1];
      s +=
        line(x, Y(a), x, Y(b), "#bacfd1", 7) +
        line(x, Y(a), x, Y(b), "#4c6874", 3) +
        circle(x, Y(a), 7, "#ffdf95") +
        circle(x, Y(b), 7, "#ffdf95") +
        label(x, 335, i + 1, 13, "#b5ced0", mid);
    });
    const n = Math.min(count, Math.floor(phase)),
      blend = phase - n,
      previous = states[n],
      next = states[Math.min(n + 1, count)];
    for (const token of input) {
      const a = previous.indexOf(token),
        b = next.indexOf(token),
        k = blend * blend * (3 - 2 * blend);
      const x = edges[n] + (edges[n + 1] - edges[n]) * blend,
        y = Y(a) + (Y(b) - Y(a)) * k;
      s +=
        circle(x, y + 3, 17, "#0f2332") +
        circle(x, y, 16, colors[token], 'stroke="#203847" stroke-width="2"') +
        label(x, y + 6, token, 17, "#193a44", mid + ' font-weight="bold"');
    }
    s +=
      rect(29, 357, 700, 58, "#122a39", 9) +
      label(45, 380, "TEST RECORD", 10, "#9fbdc3", 'letter-spacing="2"') +
      label(
        45,
        402,
        proof || "Choose a pair of lanes, then send the rack through.",
        15,
        "#f2dfb6",
      );
    show(
      s,
      gates.length +
        " gates · Input " +
        input.join(" · ") +
        " · " +
        (waiting === null
          ? "Select a first lane"
          : "Select a partner for lane " + (waiting + 1)),
    );
  }
  function idle() {
    stop();
    phase = 0;
    proof = "";
  }
  function pick(lane) {
    idle();
    if (waiting === lane) {
      waiting = null;
    } else if (waiting === null) {
      waiting = lane;
    } else if (gates.length < 8) {
      gates.push([Math.min(waiting, lane), Math.max(waiting, lane)]);
      waiting = null;
    } else {
      waiting = null;
      Studio.status("The rack fits eight gates. Remove a gate to add another.");
    }
    draw();
  }
  function fly() {
    stop();
    waiting = null;
    phase = 0;
    draw();
    animate(
      1150 + 145 * gates.length,
      (t) => {
        phase = t * (gates.length + 0.999999);
        draw();
      },
      () => {
        const out = Model.trace(input, gates).at(-1);
        Studio.status("Output rack: " + out.join(" · "));
        draw();
      },
    );
  }
  function readRack(value) {
    if (!Array.from(by("rack").options).some((o) => o.value === value))
      by("rack").add(new Option(value.split("").join(" · "), value));
    by("rack").value = value;
    input = [...value].map(Number);
  }
  function reset() {
    idle();
    gates = Model.full.slice(0, 3).map((g) => [...g]);
    waiting = null;
    readRack("3412");
    draw();
    Studio.status("Three gates are fitted. Try a rack or extend the network.");
  }
  for (let i = 0; i < 4; i++) by("wire" + (i + 1)).onclick = () => pick(i);
  clickMap((action, i) => {
    if (action === "lane") pick(i);
  });
  by("rack").onchange = (e) => {
    idle();
    readRack(e.target.value);
    draw();
  };
  buttons({
    send: fly,
    remove: () => {
      idle();
      gates.pop();
      waiting = null;
      draw();
    },
    prove: () => {
      const result = Model.inspect(gates);
      proof =
        result.passed +
        " / 24 sorted" +
        (result.first
          ? " · First counterexample: " + result.first.join(" ")
          : " · Every rack sorts correctly");
      if (result.first) readRack(result.first.join(""));
      fly();
    },
    example: () => {
      idle();
      waiting = null;
      gates = Model.full.map((g) => [...g]);
      draw();
      Studio.status("All five comparators are fitted. Test their coverage.");
    },
    reset,
    save: () => save("counterflow-sort"),
  });
  reset();
})();
