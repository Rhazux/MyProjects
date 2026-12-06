const Model = (() => {
  const floors = [
    ["#######", "#S.*.E#", "#.#.#.#", "#.*...#", "#######"],
    ["#######", "#S#..E#", "#*#.*.#", "#.....#", "#######"],
  ];
  const examples = [
      "F*2 INK R F*2 R F INK R*2 F*3 L F*2",
      "WALL-R F INK F L F*3 L F INK R F L F",
    ],
    vectors = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ],
    tokens = ["F", "L", "R", "INK", "WALL-R"];
  function parse(source) {
    const words = source.trim().toUpperCase().split(/\s+/).filter(Boolean);
    if (!words.length) throw Error("Punch at least one command.");
    const result = [];
    for (const word of words) {
      const v = /^(F|L|R|INK|WALL-R)(?:\*([2-9]))?$/.exec(word);
      if (!v) throw Error("Unknown punch " + word + ".");
      for (let i = 0; i < Number(v[2] || 1); i++) result.push(v[1]);
      if (result.length > 100)
        throw Error("Use at most 100 expanded commands.");
    }
    return result;
  }
  function start() {
    return { x: 1, y: 1, dir: 0, seals: [], history: [], halt: "" };
  }
  function advance(old, cmd, rows) {
    const s = { ...old, seals: [...old.seals], history: [...old.history] },
      [dx, dy] = vectors[s.dir],
      wall = rows[s.y + dy]?.[s.x + dx] === "#";
    if (cmd === "F") {
      if (wall) s.halt = "The courier met a wall.";
      else {
        s.x += dx;
        s.y += dy;
      }
    } else if (cmd === "R" || (cmd === "WALL-R" && wall))
      s.dir = (s.dir + 1) % 4;
    else if (cmd === "L") s.dir = (s.dir + 3) % 4;
    else if (
      cmd === "INK" &&
      rows[s.y][s.x] === "*" &&
      !s.seals.includes(s.x + "," + s.y)
    )
      s.seals.push(s.x + "," + s.y);
    if (
      rows[s.y][s.x] === "E" &&
      s.seals.length === rows.join("").split("*").length - 1
    )
      s.halt = "Delivery complete.";
    s.history.push({
      command: cmd,
      x: s.x,
      y: s.y,
      dir: s.dir,
      seals: s.seals.length,
    });
    return s;
  }
  return { floors, examples, tokens, parse, start, advance };
})();
if (typeof module !== "undefined") module.exports = Model;
