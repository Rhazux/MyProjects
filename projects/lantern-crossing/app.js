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
  const { tile, heading, action } = Puzzle;
  let times, state, records, party, flight, total, min, busy;
  const ink = "#23364a",
    cream = "#f7e3b2",
    gold = "#eabf6d",
    coats = ["#da925e", "#68a8a2", "#bda6cc", "#d0b272"];
  const sx = (i, b) => (b ? 558 + i * 44 : 39 + i * 42);
  function human(x, y, i, walk = false) {
    const sway = walk ? Math.sin(x * 0.13) * 2 : 0;
    return (
      "<g " +
      action("walker", i) +
      ">" +
      rect(x - 19, y - 38, 38, 95, "transparent") +
      line(x - 4, y + 17, x - 6 + sway, y + 30, "#2b363e", 4) +
      line(x + 4, y + 17, x + 5 - sway, y + 30, "#2b363e", 4) +
      path(
        "M" + (x - 10) + " " + (y - 10) + "q1-12 10-13 9 2 11 13l6 30h-34Z",
        coats[i],
        "#2b363e",
        1.3,
      ) +
      circle(x, y - 24, 9, "#d4ac85") +
      path("M" + (x - 11) + " " + (y - 25) + "q6-19 18-9l5 8Z", "#344e55") +
      label(x, y + 9, "ABCD"[i], 12, "#263944", mid + ' font-weight="bold"') +
      label(x, y + 48, times[i] + "m", 13, cream, mid) +
      "</g>"
    );
  }
  function lamp(x, y) {
    return (
      circle(x, y, 25, "#f1bf6d33") +
      circle(x, y, 16, "#f4cb7345") +
      path("M" + (x - 5) + " " + (y - 7) + "q0-12 10 0", "none", gold, 2) +
      tile(x - 7, y - 7, 14, 18, "#ffe492", "#ad824f", 3)
    );
  }
  function draw() {
    let g = rect(0, 0, 760, 450, "#24394d");
    for (let i = 0; i < 42; i++)
      g += circle(
        (i * 127 + 13) % 760,
        18 + ((i * 37) % 140),
        i % 4 === 0 ? 1.8 : 1,
        "#e5dfb6",
      );
    g += circle(607, 66, 29, "#f1d8a1") + circle(620, 55, 26, "#24394d");
    g +=
      path(
        "M0 204l88-80 62 37 96-85 67 67 68-34 75 54 97-76 82 66 64-35 61 46v150H0Z",
        "#415b69",
      ) +
      path(
        "M0 232l83-48 54 18 105-49 64 48 92-41 56 34 85-52 110 46 111-53v197H0Z",
        "#506f78",
      );
    g +=
      path("M0 234h193l34 26-40 42-9 49-46 29-20 70H0Z", "#5a736d") +
      path("M760 234H568l-36 26 40 42 13 54 46 32 19 62h110Z", "#597168");
    g += path("M0 250h189l19 11M550 257l20-11h190", "none", "#a4ad87", 5);
    const deck = (x) => 248 + 20 * Math.sin((Math.PI * (x - 181)) / 397);
    let chain = "M181 248";
    for (let x = 184; x <= 581; x += 6) chain += "L" + x + " " + deck(x);
    g += path(chain, "none", "#a78059", 7);
    for (let x = 185; x <= 577; x += 21) {
      g +=
        line(x, deck(x) - 24, x, deck(x) + 2, "#bca580", 2) +
        line(x - 3, deck(x) + 3, x + 5, deck(x) + 3, "#614e43", 3);
    }
    g += path("M181 220q200 36 397 0", "none", "#d6bd8b", 3);
    let pathX = [];
    for (let i = 0; i < 4; i++) {
      const b = Model.bank(state, i);
      let x = sx(i, b),
        y = 207;
      if (flight?.group.includes(i)) {
        const t = flight.t,
          order = flight.group.indexOf(i),
          start = sx(i, b),
          end = sx(i, 1 - b);
        x =
          start + (end - start) * t + (order ? 9 : -9) * Math.sin(t * Math.PI);
        y =
          207 +
          20 * Math.sin(t * Math.PI) -
          Math.abs(Math.sin(t * Math.PI * 12)) * 3;
        pathX.push([x, y]);
      }
      g += human(x, y, i, !!flight);
      if (party.includes(i) && !flight)
        g += path("M" + (x - 7) + " " + (y - 47) + "l7 7 7-7", "none", gold, 3);
    }
    const l = pathX[0] || [Model.far(state) ? 546 : 210, 213];
    g += lamp(l[0] + (flight ? 15 : 0), l[1] - 4);
    g +=
      rect(21, 306, 718, 121, "#152c36", 9) +
      heading(38, 336, "LANTERN LOG") +
      label(
        719,
        336,
        total + " MIN  /  BEST " + min,
        16,
        gold,
        'text-anchor="end"',
      );
    const tail = records.slice(-6);
    tail.forEach((v, i) => {
      const x = 37 + i * 113;
      g +=
        tile(x, 353, 101, 49, "#304950", "#627776", 5) +
        label(
          x + 50,
          374,
          v.group.map((i) => "ABCD"[i]).join(" + ") +
            (Model.far(v.before) ? " ←" : " →"),
          16,
          cream,
          mid,
        ) +
        label(x + 50, 394, "+" + v.cost + " min", 13, "#b2c8bc", mid);
    });
    show(
      g,
      state === 31
        ? "All four across · " + total + " minutes · fastest " + min
        : total +
            " minutes · lantern on " +
            (Model.far(state) ? "far bank" : "near bank") +
            " · " +
            records.length +
            " crossings",
    );
  }
  function controls() {
    const box = by("walkers");
    box.replaceChildren();
    for (let i = 0; i < 4; i++) {
      const b = document.createElement("button");
      b.id = "w" + i;
      b.textContent = "ABCD"[i] + " · " + times[i] + "m";
      b.disabled =
        busy || Model.bank(state, i) !== Model.far(state) || state === 31;
      b.setAttribute("aria-pressed", String(party.includes(i)));
      b.onclick = () => choose(i);
      box.append(b);
    }
  }
  function choose(i) {
    if (busy || state === 31 || Model.bank(state, i) !== Model.far(state))
      return;
    if (party.includes(i)) party = party.filter((p) => p !== i);
    else if (party.length < 2) party.push(i);
    else {
      Studio.status("The bridge can hold two. Remove a traveler first.");
      return;
    }
    controls();
    draw();
  }
  function cross() {
    if (busy || state === 31) return;
    const move = Model.trip(state, party, times);
    if (!move) {
      Studio.status("Select one or two people standing on the lantern’s bank.");
      return;
    }
    busy = true;
    controls();
    animate(
      900,
      (t) => {
        flight = { group: move.group, t };
        draw();
      },
      () => {
        records.push({ ...move, before: state });
        state = move.state;
        total += move.cost;
        party = [];
        busy = false;
        flight = null;
        controls();
        draw();
        Studio.status(
          state === 31
            ? "Expedition complete in " + total + " minutes."
            : "The lantern has changed banks.",
        );
      },
    );
  }
  function apply() {
    const t = Model.parse(by("times").value);
    if (!t) {
      Studio.status("Enter exactly four whole times from 1 to 30.");
      return;
    }
    stop();
    times = t;
    min = Model.best(0, t).cost;
    state = 0;
    total = 0;
    records = [];
    party = [];
    flight = null;
    busy = false;
    controls();
    draw();
    Studio.status("Choose one or two walkers on the near bank.");
  }
  function reset() {
    by("times").value = "1, 2, 5, 10";
    apply();
  }
  buttons({
    apply,
    cross,
    back: () => {
      if (busy) return;
      const last = records.pop();
      if (last) {
        state = last.before;
        total -= last.cost;
        party = [];
        controls();
        draw();
      }
    },
    hint: () => {
      if (busy || state === 31) return;
      party = Model.best(state, times).path[0].slice();
      controls();
      draw();
      Studio.status("Suggested party selected. Cross to carry the light.");
    },
  });
  clickMap((type, i) => {
    if (type === "walker") choose(i);
  });
  buttons({ save: () => save("lantern-crossing"), reset: reset });
  reset();
})();
