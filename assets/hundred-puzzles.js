const Puzzle = (() => {
  const { stage, rect, label } = Bench;
  const action = (type, id) => 'data-act="' + type + '" data-n="' + id + '"';
  function tile(x, y, w, h, fill, stroke, rx = 5, attrs = "") {
    return rect(
      x,
      y,
      w,
      h,
      fill,
      rx,
      'stroke="' + stroke + '" stroke-width="2" ' + attrs,
    );
  }
  function heading(x, y, text, color = "#fff4dd") {
    return label(
      x,
      y,
      text,
      15,
      color,
      'letter-spacing="2" font-weight="bold"',
    );
  }
  function opts(node, items, sel) {
    node.replaceChildren(
      ...items.map(
        ([value, name]) =>
          new Option(name, String(value), false, value === sel),
      ),
    );
  }
  function gridKeys(width, height, get, set, fire) {
    stage.addEventListener("keydown", (event) => {
      const dirs = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      };
      if (dirs[event.key]) {
        event.preventDefault();
        const n = get(),
          [dx, dy] = dirs[event.key];
        const x = Math.max(0, Math.min(width - 1, (n % width) + dx)),
          y = Math.max(0, Math.min(height - 1, Math.floor(n / width) + dy));
        set(y * width + x);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        fire(get());
      }
    });
  }
  return { tile, heading, gridKeys, opts, action };
})();
