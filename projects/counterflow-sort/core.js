const full = [
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 3],
  [1, 2],
];
function exchange(input, [a, b]) {
  const next = [...input];
  if (next[a] > next[b]) [next[a], next[b]] = [next[b], next[a]];
  return next;
}
function trace(input, gates) {
  const rows = [[...input]];
  for (const g of gates) rows.push(exchange(rows.at(-1), g));
  return rows;
}
function permutations(values) {
  if (!values.length) return [[]];
  return values.flatMap((v, i) =>
    permutations(values.filter((_, k) => i !== k)).map((t) => [v, ...t]),
  );
}
function inspect(gates) {
  const all = permutations([1, 2, 3, 4]);
  const bad = all.filter((input) =>
    trace(input, gates)
      .at(-1)
      .some((n, i) => n !== i + 1),
  );
  return { passed: all.length - bad.length, first: bad[0] };
}

const Model = { full, trace, exchange, inspect };
if (typeof module !== "undefined") module.exports = Model;
