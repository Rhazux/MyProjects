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

  let tiles, placed, book, focus, type;
  const cellName = (i) =>
    String.fromCharCode(65 + (i % 5)) + (Math.floor(i / 5) + 1);
  function glyph(x, y, w, mask, detail) {
    let s = rect(x, y, w, w, detail ? "#c5cfa7" : "#becea6", detail ? 3 : 2);
    const c = w / 2,
      k = w * 0.48,
      ends = [
        [0, -k],
        [k, 0],
        [0, k],
        [-k, 0],
      ];
    for (let d = 0; d < 4; d++)
      if (mask & (1 << d)) {
        const [dx, dy] = ends[d];
        s +=
          line(x + c, y + c, x + c + dx, y + c + dy, "#f0e2b9", w * 0.28) +
          line(x + c, y + c, x + c + dx, y + c + dy, "#55999b", w * 0.18);
      }
    if (detail) {
      for (const [a, b] of [
        [0.23, 0.23],
        [0.76, 0.75],
      ]) {
        const u = x + w * a,
          v = y + w * b;
        s +=
          rect(u - 5, v - 2, 10, 8, "#f1deb3", 1) +
          path("M" + (u - 7) + " " + (v - 2) + "l7-6 7 6z", "#ad6648") +
          rect(u - 1, v + 2, 2, 4, "#78694f");
      }
      s +=
        circle(x + w * 0.78, y + w * 0.25, 4, "#6b8c62") +
        circle(x + w * 0.24, y + w * 0.78, 3, "#69916d");
    }
    return s;
  }
  function draw() {
    const result = Model.propagate(tiles, placed),
      gridX = 48,
      gridY = 57,
      w = 68;
    let s =
      rect(0, 0, 760, 450, "#28483e") +
      rect(20, 18, 399, 407, "#ddcf9f", 11) +
      rect(29, 31, 381, 382, "#879879", 5);
    for (let i = 0; i < 5; i++) {
      s +=
        label(
          gridX + (i + 0.5) * w,
          51,
          String.fromCharCode(65 + i),
          12,
          "#f7f0cf",
          mid,
        ) + label(37, gridY + (i + 0.55) * w, i + 1, 12, "#f7f0cf", mid);
    }
    result.domains.forEach((list, i) => {
      const x = gridX + (i % 5) * w,
        y = gridY + Math.floor(i / 5) * w;
      s +=
        '<g data-act="place" data-n="' +
        i +
        '">' +
        rect(x, y, w - 1, w - 1, "#e3dbb6", 3);
      const only = placed[i] ?? (list.length === 1 ? list[0] : null);
      if (only !== null) {
        s += glyph(x + 1, y + 1, w - 3, tiles[only], true);
      } else {
        list.forEach(
          (t, k) =>
            (s += glyph(
              x + 7 + (k % 4) * 14,
              y + 16 + Math.floor(k / 4) * 19,
              12,
              tiles[t],
              false,
            )),
        );
      }
      if (result.conflict.includes(i))
        s += rect(
          x + 2,
          y + 2,
          w - 5,
          w - 5,
          "none",
          3,
          'stroke="#b54135" stroke-width="5"',
        );
      else if (i === focus)
        s += rect(
          x + 3,
          y + 3,
          w - 7,
          w - 7,
          "none",
          3,
          'stroke="#405651" stroke-width="3" stroke-dasharray="4 3"',
        );
      s += "</g>";
    });
    s +=
      rect(437, 37, 295, 376, "#eee3bb", 12) +
      label(459, 79, "Block contracts", 25, "#345041");
    for (let i = 0; i < 8; i++) {
      const col = i % 2,
        row = Math.floor(i / 2),
        x = 456 + col * 132,
        y = 101 + row * 62;
      s +=
        '<g data-act="type" data-n="' +
        i +
        '">' +
        rect(x - 4, y - 4, 127, 53, type === i ? "#b5c6a5" : "#e4d8ac", 6) +
        glyph(x, y, 40, tiles[i], false) +
        label(x + 45, y + 25, Model.names[i], 12, "#334d3e") +
        "</g>";
    }
    s +=
      line(460, 352, 707, 352, "#aaae8b") +
      label(
        460,
        379,
        result.conflict.length
          ? "Contract mismatch"
          : placed.every((v) => v !== null)
            ? "District complete"
            : "Canal edges agree",
        17,
        result.conflict.length ? "#a23c2e" : "#405941",
      ) +
      label(460, 400, "Selected square  " + cellName(focus), 12, "#53624f");
    show(
      s,
      placed.filter((v) => v !== null).length +
        " fixed blocks · " +
        result.domains.filter((v) => v.length === 1).length +
        " determined squares · " +
        (result.conflict.length
          ? "Mismatch near " + result.conflict.map(cellName).join(" / ")
          : "Consistent contracts"),
    );
  }
  function snapshot() {
    book.push({ tiles: [...tiles], placed: [...placed] });
    if (book.length > 50) book.shift();
  }
  function pick(t) {
    type = t;
    by("type").value = t;
    draw();
  }
  function place(i) {
    snapshot();
    focus = i;
    by("square").value = i;
    placed[i] = type;
    draw();
    Studio.status("Placed " + Model.names[type] + " at " + cellName(i) + ".");
  }
  function reset() {
    tiles = [...Model.library];
    placed = Array(25).fill(null);
    placed[6] = 3;
    placed[13] = 2;
    placed[19] = 5;
    focus = 12;
    type = 1;
    book = [];
    by("square").value = focus;
    by("type").value = type;
    by("edge").value = 0;
    draw();
    Studio.status("Select a contract from the library and stamp a square.");
  }
  by("type").innerHTML = Model.names
    .map((n, i) => '<option value="' + i + '">' + n + "</option>")
    .join("");
  by("square").innerHTML = Array.from(
    { length: 25 },
    (_, i) => '<option value="' + i + '">' + cellName(i) + "</option>",
  ).join("");
  by("type").onchange = (e) => pick(+e.target.value);
  by("square").onchange = (e) => {
    focus = +e.target.value;
    draw();
  };
  buttons({
    place: () => place(focus),
    undo: () => {
      const old = book.pop();
      if (old) {
        tiles = old.tiles;
        placed = old.placed;
        draw();
      }
    },
    edgeflip: () => {
      snapshot();
      tiles[type] ^= 1 << +by("edge").value;
      draw();
      Studio.status(
        "Changed the " + Model.names[type] + " contract everywhere.",
      );
    },
    complete: () => {
      const budget = { left: 700 },
        solved = Model.complete(tiles, placed, budget);
      if (!solved) {
        Studio.status(
          budget.left <= 0
            ? "This district has many possible contracts. Fix one more square to narrow the search."
            : "No completion fits. Undo or replace a conflicting block.",
        );
        return;
      }
      snapshot();
      placed = solved;
      draw();
      Studio.status("Every connected edge agrees. The district is complete.");
    },
    reset,
    save: () => save("tile-treaty"),
  });
  clickMap((a, n) => (a === "type" ? pick(n) : place(n)));
  reset();
})();
