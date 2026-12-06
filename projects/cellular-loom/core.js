function step(row, rule) {
  const n = row.length;
  return row.map(
    (v, i) =>
      (rule >> ((row[(i + n - 1) % n] << 2) | (v << 1) | row[(i + 1) % n])) & 1,
  );
}
function cloth(seed, rule, count) {
  const rows = [[...seed]];
  for (let i = 1; i < count; i++) rows.push(step(rows.at(-1), rule));
  return rows;
}
function singleton(n = 41) {
  return Array.from({ length: n }, (_, i) => Number(i === Math.floor(n / 2)));
}

const Model = { step, cloth, singleton };
if (typeof module !== "undefined") module.exports = Model;
