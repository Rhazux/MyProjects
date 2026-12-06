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
  let roots, message, picks, history, frame, frames, slot;
  const palette = [
    "#f0a85e",
    "#79c5c6",
    "#f18787",
    "#b4a1dd",
    "#bfd783",
    "#efce77",
  ];
  function paint() {
    let g = rect(0, 0, 760, 450, "#213852");
    for (let y = 64; y <= 330; y += 40) g += line(22, y, 738, y, "#304a62", 1);
    g +=
      heading(26, 35, "BANNER WORKS") +
      label(
        729,
        35,
        "ROUTE  /  0 LEFT  ·  1 RIGHT",
        13,
        "#fbdfa3",
        'text-anchor="end"',
      );
    const maxDepth = (n) =>
      n.left ? 1 + Math.max(maxDepth(n.left), maxDepth(n.right)) : 0;
    const d = Math.max(1, ...roots.map(maxDepth)),
      leaves = roots.map((r) => r.key.length).reduce((a, b) => a + b),
      unit = 690 / leaves;
    let cursor = 36;
    function branch(n, depth, rootIndex) {
      const x = cursor + (unit * n.key.length) / 2,
        y = 82 + depth * Math.min(68, 215 / d);
      const top = depth === 0,
        active = frames?.[frame]?.key === n.key;
      const pick = top && roots.length > 1 ? picks.indexOf(rootIndex) : -1;
      if (n.left) {
        const old = cursor;
        for (const [bit, c] of [n.left, n.right].entries()) {
          const xx = cursor + (unit * c.key.length) / 2,
            yy = y + Math.min(68, 215 / d);
          g +=
            line(x, y, xx, yy, "#e4be84", 4) +
            label((xx + x) / 2, (y + yy) / 2 - 5, bit, 13, "#f7dd9c", mid);
          branch(c, depth + 1, rootIndex);
          cursor += unit * c.key.length;
        }
        cursor = old;
      }
      g += "<g " + (top ? action("root", rootIndex) : "") + ">";
      if (n.left) {
        g +=
          circle(
            x,
            y,
            16,
            active ? "#ffc76e" : "#5a7182",
            'stroke="#f2d594" stroke-width="2"',
          ) + label(x, y + 5, n.weight, 14, "#192d40", mid);
      } else {
        const color = palette[[...new Set(message)].sort().indexOf(n.key)];
        g +=
          line(x - 17, y - 15, x - 17, y + 43, "#dec398", 3) +
          path("M" + (x - 15) + " " + (y - 14) + "h47l-7 12 7 12h-47Z", color) +
          label(
            x + 5,
            y + 5,
            n.key,
            21,
            "#20364c",
            mid + ' font-weight="bold"',
          ) +
          label(x + 5, y + 36, n.weight + "×", 14, "#f9deb2", mid);
      }
      if (pick >= 0)
        g +=
          circle(x - 24, y - 12, 9, pick ? "#e9b08a" : "#98dbcb") +
          label(x - 24, y - 8, String(pick + 1), 11, "#20364c", mid);
      if (active)
        g += circle(
          x,
          y - 24,
          7,
          "#ffca62",
          'stroke="#fff8d8" stroke-width="2"',
        );
      g += "</g>";
    }
    roots.forEach((root, i) => {
      branch(root, 0, i);
      cursor += unit * root.key.length;
    });
    g +=
      tile(22, 345, 716, 85, "#e7d5ad", "#a99373", 8) +
      label(37, 370, "MESSAGE  " + message, 17, "#344354");
    const bits = roots.length === 1 ? Model.stream(roots[0], message) : "";
    g +=
      label(
        37,
        399,
        bits
          ? bits.slice(Math.max(0, frame - 25), Math.max(0, frame - 25) + 49)
          : "Pair the freestanding roots to make a code.",
        bits ? 19 : 16,
        "#67482c",
      ) +
      label(
        725,
        419,
        frames?.[frame]?.decoded || "",
        15,
        "#344354",
        'text-anchor="end"',
      );
    show(
      g,
      roots.length +
        " roots · " +
        (bits
          ? bits.length +
            " encoded bits · received " +
            (frames[frame].decoded || "—")
          : "building a prefix tree"),
    );
  }
  function sync() {
    const menu = roots.map((r, i) => [i, r.key + " · " + r.weight]);
    picks = [0, roots.length > 1 ? 1 : 0];
    opts(by("a"), menu, picks[0]);
    opts(by("b"), menu, picks[1]);
    frames =
      roots.length === 1
        ? Model.travel(roots[0], Model.stream(roots[0], message))
        : null;
    frame = 0;
    paint();
  }
  function load() {
    const text = by("message").value.trim().toUpperCase();
    const f = Model.forest(text);
    if (!f.length) {
      Studio.status("Use 2–24 letters and 2–6 different A–Z symbols.");
      return;
    }
    stop();
    message = text;
    roots = f;
    history = [];
    sync();
    Studio.status("Select a pair of roots to start.");
  }
  function merge(a, b) {
    const next = Model.join(roots, a, b);
    if (next === roots) {
      Studio.status("Choose two different freestanding roots.");
      return;
    }
    stop();
    history.push(roots);
    roots = next;
    sync();
    Studio.status(
      roots.length === 1
        ? "One root remains. March your message."
        : "The two banners share a new root.",
    );
  }
  function reset() {
    slot = 0;
    by("message").value = "BANANA";
    load();
  }
  buttons({
    load,
    merge: () => merge(...picks),
    cheap: () => merge(...Model.light(roots)),
    undo: () => {
      if (history.length) {
        stop();
        roots = history.pop();
        sync();
      }
    },
    send: () => {
      if (!frames) {
        Studio.status("Join the banners into one tree first.");
        return;
      }
      frame = 0;
      animate(
        Math.min(8000, frames.length * 210),
        (t) => {
          frame = Math.floor(t * (frames.length - 1));
          paint();
        },
        () => {
          Studio.status("Transmission decoded as " + message + ".");
        },
      );
    },
  });
  for (const [i, id] of ["a", "b"].entries())
    by(id).onchange = () => {
      picks[i] = +by(id).value;
      paint();
    };
  clickMap((type, i) => {
    if (type === "root" && roots.length > 1) {
      picks[slot] = i;
      by(["a", "b"][slot]).value = i;
      slot = 1 - slot;
      paint();
    }
  });
  buttons({ save: () => save("prefix-parade"), reset: reset });
  reset();
})();
