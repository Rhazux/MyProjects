"use strict";
(() => {
  const {
    by,
    surface,
    ctx,
    rect,
    poly,
    line,
    circle,
    label,
    action,
    input,
    announce,
    clamp,
  } = Arts;
  let layers, pick, mode, temp, start, initialOffset, serial;
  const W = 720,
    H = 350,
    X = 40,
    Y = 65;
  const toBoard = (x, y) => [clamp(x - X, 0, W), clamp(y - Y, 0, H)];
  function sheet(points, color, seed) {
    return { edge: Model.profile(points, seed), color, offset: 0 };
  }
  function draw(withTearGuide = true) {
    Plate.frame(
      "#ede0c5",
      "TORN PAPER / COAST STUDY",
      layers.length + " SHEETS",
      "#5b5349",
    );
    rect(X - 6, Y - 6, W + 12, H + 12, "#baa989");
    rect(X, Y, W, H, "#e2cbad");
    ctx.save();
    ctx.beginPath();
    ctx.rect(X, Y, W, H);
    ctx.clip();
    ctx.translate(X, Y);
    rect(0, 0, W, H, "#d7cdb5");
    circle(540, 74, 40, "#f8e0a6");
    for (let i = 0; i < 580; i++) {
      const x = (i * 173) % 721,
        y = (i * 97) % 351;
      line(x, y, x + 2, y - 0.5, "#76654820", 0.8);
    }
    for (let i = 0; i < 3; i++) {
      const x = 118 + i * 31,
        y = 59 + (i % 2) * 13;
      poly(
        [
          [x - 8, y],
          [x, y + 3],
          [x + 9, y - 3],
        ],
        null,
        "#5a655e",
        1.3,
        false,
      );
    }
    for (const l of layers) {
      const edge = l.edge.map(([x, y]) => [x, y + l.offset]);
      poly([...edge, [W, H], [0, H]], l.color);
      poly(edge, null, "#eadfc5", 2.4, false);
      for (let i = 2; i < edge.length; i += 7) {
        let [x, y] = edge[i];
        line(x, y + 4, x + 2.2, y + 3, "#f7e8cb88", 1);
      }
    }
    if (withTearGuide && temp?.length > 1) {
      ctx.setLineDash([6, 3]);
      poly(temp, null, "#fff8df", 3, false);
      ctx.setLineDash([]);
    }
    ctx.restore();
    label("PAPER INDEX", 42, 461, "#726457", 12);
    layers.forEach((l, i) => {
      rect(177 + i * 36, 440, 27, 19, l.color);
      if (i === pick) line(177 + i * 36, 465, 204 + i * 36, 465, "#483f39", 3);
    });
    label(mode.toUpperCase() + " MODE", 755, 457, "#675d50", 12, "right");
    by("lift").value = layers[pick]?.offset || 0;
    by("liftOut").value = by("lift").value;
    by("tear").setAttribute("aria-pressed", mode === "tear");
    by("place").setAttribute("aria-pressed", mode === "place");
  }
  function reset() {
    serial = 4;
    pick = 2;
    mode = "tear";
    by("ink").value = "#ce795a";
    temp = null;
    start = null;
    layers = [
      sheet(
        [
          [0, 189],
          [110, 174],
          [247, 94],
          [398, 163],
          [550, 137],
          [720, 190],
        ],
        "#be816b",
        1,
      ),
      sheet(
        [
          [0, 215],
          [126, 188],
          [230, 197],
          [373, 145],
          [525, 187],
          [720, 174],
        ],
        "#7b9d91",
        2,
      ),
      sheet(
        [
          [0, 243],
          [143, 226],
          [279, 248],
          [417, 195],
          [574, 233],
          [720, 218],
        ],
        "#496678",
        3,
      ),
    ];
    draw();
    announce("Three coastal sheets on the board.");
  }
  function finish() {
    if (!temp) return;
    const xs = temp.map((p) => p[0]);
    if (Math.max(...xs) - Math.min(...xs) > 24 && layers.length < 12) {
      layers = Model.add(layers, sheet(temp, by("ink").value, ++serial));
      pick = layers.length - 1;
      announce("New torn sheet added.");
    } else
      announce(
        layers.length >= 12
          ? "Remove a sheet to make space."
          : "Pull farther across the paper.",
      );
    temp = null;
  }
  Plate.pencil(
    {
      start(x, y) {
        start = toBoard(x, y);
        initialOffset = layers[pick]?.offset || 0;
        if (mode === "tear") temp = [start];
      },
      move(x, y) {
        const p = toBoard(x, y);
        if (mode === "tear") temp?.push(p);
        else if (layers[pick] && start)
          layers[pick].offset = Math.round(
            clamp(initialOffset + p[1] - start[1], -115, 115),
          );
      },
      end(x, y) {
        if (mode === "tear" && temp) {
          temp.push(toBoard(x, y));
          finish();
        }
        start = null;
      },
    },
    draw,
  );
  for (const id of ["place", "tear"])
    action(id, () => {
      mode = id;
      draw();
    });
  action("sample", () => {
    temp = [
      [0, 253],
      [170, 270],
      [340, 205],
      [520, 237],
      [720, 205],
    ].map(([x, y]) => [x, y + (serial % 5) * 7]);
    finish();
    draw();
  });
  action("next", () => {
    pick = (pick + 1) % Math.max(1, layers.length);
    draw();
  });
  action("front", () => {
    if (layers.length) {
      layers = Model.forward(layers, pick);
      pick = layers.length - 1;
    }
    draw();
  });
  action("remove", () => {
    if (layers.length) {
      layers.splice(pick, 1);
      pick = Math.max(0, pick - 1);
    }
    draw();
  });
  input("lift", () => {
    if (layers[pick]) layers[pick].offset = +by("lift").value;
    draw();
  });
  action("save", () => {
    draw(false);
    Plate.saveRegion("torn-coast", X, Y, W, H);
    draw();
  });
  action("reset", reset);
  reset();
})();
