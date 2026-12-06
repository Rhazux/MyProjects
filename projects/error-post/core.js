function encode(n) {
  const row = Array(7).fill(0);
  [3, 5, 6, 7].forEach((pos, i) => {
    row[pos - 1] = (n >> i) & 1;
  });
  for (const parity of [1, 2, 4])
    row[parity - 1] = row.reduce(
      (p, b, i) => p ^ ((i + 1) & parity ? b : 0),
      0,
    );
  return row;
}
function syndrome(row) {
  return row.reduce((sum, bit, i) => (bit ? sum ^ (i + 1) : sum), 0);
}
function fix(row) {
  const out = [...row],
    s = syndrome(row);
  if (s) out[s - 1] ^= 1;
  return out;
}
function read(row) {
  return [3, 5, 6, 7].reduce((n, pos, i) => n | (row[pos - 1] << i), 0);
}
function packet(ascii) {
  return [encode(ascii >> 4), encode(ascii & 15)];
}
function decode(rows) {
  return (read(rows[0]) << 4) | read(rows[1]);
}

const Model = { encode, syndrome, fix, read, packet, decode };
if (typeof module !== "undefined") module.exports = Model;
