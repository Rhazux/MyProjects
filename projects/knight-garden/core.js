const side = 6;
function knight(a, b) {
  const dx = Math.abs((a % side) - (b % side)),
    dy = Math.abs(Math.floor(a / side) - Math.floor(b / side));
  return dx * dy === 2;
}
function legal(path, stones) {
  const here = path.at(-1);
  return Array.from({ length: side * side }, (_, i) => i).filter(
    (i) => knight(here, i) && !stones.has(i) && !path.includes(i),
  );
}
function ride(path, stones, to) {
  return legal(path, stones).includes(to) ? [...path, to] : path;
}
function plan(name) {
  return name === "orchard"
    ? { path: [14], stones: new Set([0, 5, 21, 30]) }
    : { path: [0], stones: new Set([9, 25]) };
}

const exampleTours = {
  courtyard: [
    0, 13, 24, 32, 28, 17, 4, 8, 12, 1, 14, 6, 2, 10, 21, 29, 33, 20, 31, 18, 7,
    15, 19, 30, 26, 34, 23, 27, 35, 22, 11, 3, 16, 5,
  ],
  orchard: [
    14, 1, 12, 25, 33, 29, 16, 3, 11, 22, 35, 27, 31, 18, 7, 20, 9, 17, 4, 8,
    19, 6, 2, 10, 23, 34, 26, 13, 24, 32, 28, 15,
  ],
};
const Model = { side, knight, legal, ride, plan, exampleTours };
if (typeof module !== "undefined") module.exports = Model;
