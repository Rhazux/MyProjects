const { levels, Puzzle, project } = Crossfold;
const game = new Puzzle(),
  el = (id) => document.getElementById(id);
const viewNames = { front: "Front", top: "Top", right: "Right" };
for (const [view, name] of Object.entries(viewNames)) {
  const fig = document.createElement("figure"),
    caption = document.createElement("figcaption"),
    grid = document.createElement("div");
  caption.textContent = name;
  grid.id = view;
  grid.className = "grid";
  grid.setAttribute("role", "img");
  fig.append(caption, grid);
  el("views").append(fig);
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("span");
    cell.setAttribute("aria-hidden", "true");
    grid.append(cell);
  }
}
for (let i = 0; i < 9; i++) {
  const btn = document.createElement("button");
  btn.className = "voxel";
  btn.onclick = () => {
    game.toggle(btn.dataset.key);
    draw();
  };
  el("cells").append(btn);
}
function draw() {
  const preview = el("solid");
  preview.replaceChildren();
  const projectPoint = (x, y, z) => [
    110 + (x - y) * 23,
    92 + (x + y) * 8 - z * 19,
  ];
  function face(points, fill) {
    const n = document.createElementNS(preview.namespaceURI, "polygon");
    n.setAttribute(
      "points",
      points.map((p) => projectPoint(...p).join(",")).join(" "),
    );
    n.setAttribute("fill", fill);
    n.setAttribute("stroke", "#496882");
    n.setAttribute("stroke-width", ".7");
    preview.append(n);
  }
  for (let x = 0; x < 3; x++)
    for (let y = 0; y < 3; y++)
      face(
        [
          [x, y, 0],
          [x + 1, y, 0],
          [x + 1, y + 1, 0],
          [x, y + 1, 0],
        ],
        "#e2e8eb",
      );
  const blocks = [...game.cells]
    .map((k) => Array.from(k, Number))
    .sort((a, b) => a[2] - b[2] || a[0] - a[1] - (b[0] - b[1]));
  for (const [x, worldY, z] of blocks) {
    const y = 2 - worldY;
    face(
      [
        [x + 1, y, z],
        [x + 1, y + 1, z],
        [x + 1, y + 1, z + 1],
        [x + 1, y, z + 1],
      ],
      "#527997",
    );
    face(
      [
        [x, y + 1, z],
        [x + 1, y + 1, z],
        [x + 1, y + 1, z + 1],
        [x, y + 1, z + 1],
      ],
      "#709eb3",
    );
    face(
      [
        [x, y, z + 1],
        [x + 1, y, z + 1],
        [x + 1, y + 1, z + 1],
        [x, y + 1, z + 1],
      ],
      "#b4d7da",
    );
  }
  const current = project(game.cells);
  el("level").textContent =
    "Drawing " +
    (game.index + 1) +
    " of " +
    levels.length +
    " · " +
    levels[game.index].name;
  let differences = 0;
  for (const [view, name] of Object.entries(viewNames)) {
    const descriptions = [];
    [...el(view).children].forEach((tile, i) => {
      const target = game.target[view].has(i),
        built = current[view].has(i);
      const state = target
        ? built
          ? "match"
          : "missing"
        : built
          ? "extra"
          : "empty";
      tile.className = "tile " + state;
      tile.textContent = { match: "■", missing: "□", extra: "×", empty: "·" }[
        state
      ];
      if (target !== built) differences++;
      descriptions.push(
        "row " +
          (1 + Math.floor(i / 3)) +
          ", column " +
          (1 + (i % 3)) +
          " " +
          state,
      );
    });
    el(view).setAttribute(
      "aria-label",
      name + " view. " + descriptions.join(". "),
    );
  }
  [...el("cells").children].forEach((button, i) => {
    const x = i % 3,
      y = 2 - Math.floor(i / 3),
      z = el("layer").value,
      key = "" + x + y + z;
    button.dataset.key = key;
    button.setAttribute("aria-label", "x " + x + ", y " + y + ", z " + z);
    button.setAttribute("aria-pressed", game.cells.has(key));
    button.textContent = game.cells.has(key) ? "■" : "·";
    button.disabled = game.finished;
  });
  el("progress").textContent = game.finished
    ? "Collection complete. You solved all five drawings."
    : differences
      ? differences + " projection cells still differ."
      : "All three silhouettes match.";
  el("undo").disabled = !game.history.length || game.finished;
  el("advance").disabled = !game.solved || game.finished;
  el("advance").textContent =
    game.index === levels.length - 1 ? "Finish collection" : "Next level";
  el("reset").textContent = game.finished ? "Replay last level" : "Reset level";
}
el("layer").onchange = draw;
el("undo").onclick = () => {
  game.undo();
  draw();
};
el("reset").onclick = () => {
  game.reset();
  el("layer").value = "0";
  draw();
};
el("advance").onclick = () => {
  game.advance();
  el("layer").value = "0";
  draw();
};
draw();
