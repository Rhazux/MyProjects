const Model = (() => {
  const examples = [
    { seed: "X", F: "FF", X: "F[+X][-X]FX", angle: 25, depth: 5 },
    { seed: "F", F: "F[+F]F[-F][F]", X: "", angle: 28, depth: 4 },
    { seed: "X", F: "FF", X: "F[-X]F[+X]-X", angle: 34, depth: 4 },
  ];
  function grow(spec) {
    const rules = { F: spec.F.trim(), X: spec.X.trim() };
    let word = spec.seed.trim();
    if (!word) throw Error("Enter a seed such as F or X.");
    for (const entry of [word, rules.F, rules.X]) {
      if (!/^[FX+\-\[\]]*$/.test(entry))
        throw Error("Use F, X, +, -, [ and ] in seeds and rules.");
      let level = 0;
      for (const c of entry) {
        if (c === "[") level++;
        if (c === "]") level--;
        if (level < 0) break;
      }
      if (level !== 0)
        throw Error("Match each opening bracket with a closing bracket.");
    }
    if (
      !Number.isInteger(spec.depth) ||
      spec.depth < 0 ||
      spec.depth > 6 ||
      !Number.isFinite(spec.angle) ||
      spec.angle < 1 ||
      spec.angle > 175
    )
      throw Error("Choose 0–6 generations and an angle from 1 to 175 degrees.");
    for (let i = 0; i < spec.depth; i++) {
      let next = "";
      for (const c of word) {
        next += rules[c] || c;
        if (next.length > 29000)
          throw Error(
            "Growth passed 29,000 symbols. Shorten a rule or use fewer generations.",
          );
      }
      word = next;
    }
    let x = 0,
      y = 0,
      angle = -Math.PI / 2,
      level = 0;
    const stack = [],
      segments = [],
      buds = [],
      turn = (spec.angle * Math.PI) / 180;
    for (const c of word) {
      if (c === "F") {
        const nx = x + Math.cos(angle),
          ny = y + Math.sin(angle);
        segments.push({ x, y, nx, ny, level });
        x = nx;
        y = ny;
      } else if (c === "+") angle += turn;
      else if (c === "-") angle -= turn;
      else if (c === "[") {
        stack.push([x, y, angle]);
        level++;
      } else if (c === "]") {
        buds.push([x, y, angle]);
        [x, y, angle] = stack.pop();
        level--;
      }
    }
    buds.push([x, y, angle]);
    return { segments, buds, symbols: word.length };
  }
  return { examples, grow };
})();
if (typeof module !== "undefined") module.exports = Model;
