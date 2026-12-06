const $ = Studio.el;
const stage = $("stage");
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
function at(event) {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    stage.getScreenCTM().inverse(),
  );
  return { x: clamp(point.x, 0, 800), y: clamp(point.y, 0, 440) };
}
function bind(id, fn) {
  $(id).addEventListener("click", fn);
}

const step = 56,
  left = 67,
  topY = 53,
  cols = 13,
  rows = 7;
const palette = {
  ivory: ["#ede6ce", "#3e4843"],
  coral: ["#ed9273", "#733c36"],
  mint: ["#92c6ab", "#264f46"],
};
let stones,
  starter,
  cur,
  sequence = [],
  count = 0,
  timer = null;
$("heading").innerHTML = Domino.names
  .map((name, i) => '<option value="' + i + '">' + name + "</option>")
  .join("");
const px = (x) => left + step * x,
  py = (y) => topY + step * y;
function stone(s, down) {
  const [body, ink] = palette[s.paint],
    x = px(s.x),
    y = py(s.y),
    angle = s.dir * 45;
  const mark =
    s.paint === "mint"
      ? '<circle cx="-4" cy="-4" r="2"/><circle cx="4" cy="4" r="2"/>'
      : s.paint === "coral"
        ? '<path d="M-5 3l10-6" fill="none" stroke="' +
          ink +
          '" stroke-width="2.5"/>'
        : '<circle r="2.8"/>';
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") rotate(" +
    angle +
    ')"><g transform="translate(' +
    (down ? 10 : 1) +
    ' 4)"><rect x="-7" y="-15" width="' +
    (down ? 32 : 17) +
    '" height="32" rx="4" fill="#143a33"/></g><rect x="-7" y="-16" width="' +
    (down ? 32 : 17) +
    '" height="32" rx="4" fill="' +
    body +
    '" stroke="#354d3e"/><g fill="' +
    ink +
    '" transform="translate(' +
    (down ? 8 : 1) +
    ' 0)">' +
    mark +
    '</g><path d="M10-6l7 6-7 6" fill="none" stroke="' +
    body +
    '" stroke-width="2"/></g>'
  );
}
function draw() {
  const fallen = new Set(sequence.slice(0, count).flat()),
    grid = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++)
      grid.push(
        '<path d="M' +
          (px(x) - 3) +
          " " +
          py(y) +
          'h6m-3-3v6" stroke="#709487" stroke-width="1"/>',
      );
  const st = starter ? starter.split(",").map(Number) : null;
  stage.innerHTML =
    '<defs><radialGradient id="felt"><stop stop-color="#416e60"/><stop offset="1" stop-color="#284e46"/></radialGradient><pattern id="tw" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 5l5-5m0 7l2-2" stroke="#e9e3bf" opacity=".055"/></pattern></defs><rect width="800" height="440" fill="url(#felt)"/><rect width="800" height="440" fill="url(#tw)"/><rect x="17" y="16" width="766" height="408" rx="18" stroke="#b09b70" fill="none"/>' +
    grid.join("") +
    (st
      ? '<circle cx="' +
        px(st[0]) +
        '" cy="' +
        py(st[1]) +
        '" r="23" stroke="#f4c76d" stroke-width="2" fill="none"/>'
      : "") +
    stones.map((s) => stone(s, fallen.has(Domino.key(s.x, s.y)))).join("") +
    '<rect x="' +
    (px(cur.x) - 22) +
    '" y="' +
    (py(cur.y) - 22) +
    '" width="44" height="44" rx="4" fill="none" stroke="#f4ca7a" stroke-dasharray="6 6" stroke-width="2"/>';
  $("readout").value = fallen.size + " of " + stones.length + " fallen";
  $("detail").textContent =
    "Cursor " +
    (cur.x + 1) +
    " / " +
    (cur.y + 1) +
    " · " +
    Domino.names[+$("heading").value];
  $("tip").disabled = !starter;
  $("step").disabled = !starter;
  $("starter").disabled = !stones.some((s) => s.x === cur.x && s.y === cur.y);
}
function stop() {
  clearInterval(timer);
  timer = null;
}
function rewind() {
  stop();
  sequence = [];
  count = 0;
  draw();
}
function stamp() {
  const now = { ...cur, dir: +$("heading").value, paint: $("paint").value },
    i = stones.findIndex((s) => s.x === cur.x && s.y === cur.y);
  if (i === -1) stones.push(now);
  else stones[i] = now;
  if (!starter) starter = Domino.key(cur.x, cur.y);
  rewind();
  Studio.status(
    "Stamped " +
      Domino.names[now.dir] +
      " at " +
      (cur.x + 1) +
      ", " +
      (cur.y + 1) +
      ".",
  );
}
function lift() {
  stones = stones.filter((s) => s.x !== cur.x || s.y !== cur.y);
  if (starter === Domino.key(cur.x, cur.y))
    starter = stones.length ? Domino.key(stones[0].x, stones[0].y) : null;
  rewind();
  Studio.status("Cursor square is empty.");
}
function nextWave() {
  if (!sequence.length) sequence = Domino.waves(stones, starter);
  if (count < sequence.length) count++;
  draw();
  if (count >= sequence.length) {
    stop();
    const left = stones.length - sequence.flat().length;
    Studio.status(
      left ? left + " standing beyond the chain." : "Every stone fell.",
    );
    return false;
  }
  Studio.status(
    "Wave " + count + " reached " + sequence[count - 1].length + " stone(s).",
  );
  return true;
}
stage.onpointerdown = (e) => {
  const p = at(e);
  cur = {
    x: clamp(Math.round((p.x - left) / step), 0, cols - 1),
    y: clamp(Math.round((p.y - topY) / step), 0, rows - 1),
  };
  stamp();
};
stage.onkeydown = (e) => {
  const move = {
    ArrowRight: [1, 0],
    ArrowLeft: [-1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[e.key];
  if (move) {
    e.preventDefault();
    cur.x = clamp(cur.x + move[0], 0, cols - 1);
    cur.y = clamp(cur.y + move[1], 0, rows - 1);
    draw();
  } else if (e.key === " ") {
    e.preventDefault();
    stamp();
  } else if (e.key === "Delete") {
    e.preventDefault();
    lift();
  }
};
$("heading").onchange = draw;
bind("stamp", stamp);
bind("remove", lift);
bind("stand", rewind);
bind("step", () => {
  stop();
  nextWave();
});
bind("tip", () => {
  rewind();
  Studio.showScene(stage);
  if (nextWave()) timer = setInterval(nextWave, 220);
});
bind("starter", () => {
  starter = Domino.key(cur.x, cur.y);
  rewind();
  Studio.status("Starter set at cursor.");
});
function start(example) {
  stop();
  stones = example ? Domino.fork() : [];
  starter = example ? "1,3" : null;
  cur = example ? { x: 8, y: 5 } : { x: 1, y: 3 };
  $("heading").value = 0;
  $("paint").value = "ivory";
  rewind();
  Studio.status(
    example
      ? "Bridge the break in the coral lane, or tip the fork as it stands."
      : "Stamp the first stone to establish a starter.",
  );
}
bind("example", () => start(true));
bind("clear", () => start(false));
bind("export", () => {
  const doc = stage.cloneNode(true);
  doc.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  doc.setAttribute("width", "800");
  doc.setAttribute("height", "440");
  Studio.download(
    "domino-dispatch-table.svg",
    new XMLSerializer().serializeToString(doc),
    "image/svg+xml",
  );
});
start(true);
