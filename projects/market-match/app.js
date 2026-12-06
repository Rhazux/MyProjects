(() => {
  const {
    by,
    show,
    rect,
    circle,
    path,
    line,
    label,
    animate,
    stop,
    buttons,
    save,
  } = Bench;
  const { tile, heading, opts } = Puzzle;
  let pref, state, busy, flight, eventText, complete;
  const makers = ["Potter", "Florist", "Weaver"],
    stalls = ["Arch", "Fountain", "Clock"],
    colors = ["#c17e62", "#6c9d84", "#a58ab4"],
    cream = "#fff0cf",
    ink = "#34473f",
    ys = [128, 226, 324];
  function icon(x, y, i) {
    if (i === 0)
      return (
        path(
          "M" +
            (x - 12) +
            " " +
            (y - 10) +
            "q8 11 1 17-11 19 14 19t11-20q-7-8 0-16Z",
          "#b9704e",
        ) + line(x - 10, y - 10, x + 12, y - 10, "#6e4c3a", 3)
      );
    if (i === 1) {
      let s = "";
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 2;
        s += circle(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 8, "#c16b80");
      }
      return (
        s +
        circle(x, y, 5, "#f1c363") +
        line(x, y + 13, x - 4, y + 25, "#547651", 3)
      );
    }
    let s = rect(x - 14, y - 12, 28, 30, "#827993", 2);
    for (let j = 0; j < 5; j++)
      s += line(x - 14, y - 7 + j * 5, x + 14, y - 7 + j * 5, "#efc88d", 2);
    return s;
  }
  function draw() {
    const blocks = Model.blocking(pref, state.held);
    let g = rect(0, 0, 760, 450, "#ede0ba") + rect(0, 0, 760, 57, "#334d43");
    g +=
      heading(24, 36, "SATURDAY MARKET") +
      label(
        735,
        36,
        "OFFER " + String(state.count).padStart(2, "0"),
        17,
        cream,
        'text-anchor="end"',
      );
    for (let y = 70; y < 370; y += 20)
      for (let x = 215 + (y % 40 === 10 ? 0 : 15); x < 494; x += 38)
        g += rect(x, y, 35, 16, "#dfd1af", 3);
    state.held.forEach((m, s) => {
      if (m >= 0)
        g += path(
          "M199 " + ys[m] + "C320 " + ys[m] + " 420 " + ys[s] + " 511 " + ys[s],
          "none",
          colors[m],
          5,
        );
    });
    if (complete)
      blocks.forEach(
        ([m, s]) =>
          (g += line(
            204,
            ys[m] - 7,
            510,
            ys[s] - 7,
            "#ad4939",
            3,
            'stroke-dasharray="7 6"',
          )),
      );
    for (let i = 0; i < 3; i++) {
      const y = ys[i];
      g +=
        tile(22, y - 37, 180, 73, "#f9efce", "#919e7b", 10) +
        circle(60, y, 25, "#e0c599") +
        icon(60, y - 2, i) +
        label(92, y - 2, makers[i], 21, ink) +
        label(
          92,
          y + 21,
          pref.makers[i].map((s) => stalls[s][0]).join(" › "),
          13,
          "#687665",
        );
      g +=
        tile(518, y - 23, 215, 59, "#f7e6bf", "#887e66", 4) +
        path("M511 " + (y - 22) + "l11-23 200 0 15 23Z", colors[i]);
      for (let k = 0; k < 6; k++)
        g += rect(514 + k * 37, y - 24, 19, 10, "#f6deb1", 3);
      g +=
        label(530, y + 1, stalls[i], 21, ink) +
        label(
          530,
          y + 25,
          pref.stalls[i].map((m) => makers[m][0]).join(" › "),
          13,
          "#687665",
        ) +
        label(
          723,
          y + 23,
          state.held[i] >= 0 ? makers[state.held[i]] : "Available",
          13,
          ink,
          'text-anchor="end"',
        );
    }
    if (flight) {
      const [m, s, t] = flight,
        x = 193 + 330 * t,
        y = ys[m] + (ys[s] - ys[m]) * t - 32 * Math.sin(t * Math.PI);
      g +=
        tile(x - 13, y - 8, 26, 17, "#fff4d8", "#8e6655", 2) +
        path(
          "M" + (x - 12) + " " + (y - 7) + "l12 9 12-9",
          "none",
          "#976b57",
          2,
        );
    }
    g +=
      tile(22, 386, 712, 44, "#344b40", "#566c53", 6) +
      label(38, 414, eventText, 16, cream);
    show(
      g,
      state.count +
        " offers · " +
        state.held.filter((m) => m !== -1).length +
        " held" +
        (complete
          ? " · " +
            (blocks.length
              ? blocks.length + " blocking pairs"
              : "Stable market")
          : ""),
    );
  }
  function sync() {
    const who = +by("person").value,
      arr = who < 3 ? pref.makers[who] : pref.stalls[who - 3],
      names = who < 3 ? stalls : makers;
    opts(
      by("rank"),
      arr.map((v, i) => [i, i + 1 + ". " + names[v]]),
      0,
    );
  }
  function begin() {
    stop();
    busy = false;
    complete = false;
    flight = null;
    state = Model.initial();
    eventText = "Three makers are looking for a stall.";
    draw();
  }
  function step(chain) {
    if (busy) return;
    const next = Model.advance(pref, state);
    if (!next) {
      Studio.status("The market has finished. Reopen bidding to start again.");
      return;
    }
    busy = true;
    const { maker: m, stall: s, accepted, current } = next;
    eventText = makers[m] + " sends an offer to " + stalls[s] + ".";
    animate(
      430,
      (t) => {
        flight = [m, s, t];
        draw();
      },
      () => {
        flight = null;
        busy = false;
        state = next.state;
        complete = state.held.every((v) => v >= 0);
        eventText = accepted
          ? stalls[s] +
            " holds " +
            makers[m] +
            (current >= 0 ? " and releases " + makers[current] + "." : ".")
          : stalls[s] +
            " keeps " +
            makers[current] +
            "; " +
            makers[m] +
            " will try again.";
        draw();
        Studio.status(eventText);
        if (chain && !complete) step(true);
      },
    );
  }
  function shift(d) {
    const who = +by("person").value,
      lists = who < 3 ? pref.makers : pref.stalls,
      i = who % 3,
      rank = +by("rank").value,
      next = Model.shift(lists[i], rank, d);
    if (next === lists[i]) {
      Studio.status("That choice is already at the end of the list.");
      return;
    }
    lists[i] = next;
    begin();
    sync();
    by("rank").value = rank + d;
    Studio.status("Preferences changed. The market has reopened.");
  }
  function reset() {
    pref = Model.defaults();
    by("person").value = 0;
    begin();
    sync();
    Studio.status("Deliver one offer to open the market.");
  }
  buttons({
    step: () => step(false),
    run: () => step(true),
    again: begin,
    up: () => shift(-1),
    down: () => shift(1),
    swap: () => {
      if (!complete) {
        Studio.status("Finish the market before swapping assignments.");
        return;
      }
      const a = state.held.indexOf(0),
        b = state.held.indexOf(1);
      [state.held[a], state.held[b]] = [state.held[b], state.held[a]];
      const pairs = Model.blocking(pref, state.held);
      eventText = pairs.length
        ? "Would trade: " +
          pairs.map(([m, s]) => makers[m] + " + " + stalls[s]).join(", ")
        : "Every partnership is stable.";
      draw();
      Studio.status(eventText);
    },
  });
  by("person").onchange = sync;
  buttons({ save: () => save("market-match"), reset: reset });
  reset();
})();
