const recipes = {
  "Silver print": [48, 132, 219],
  "Deep matte": [28, 104, 210],
  "High key": [95, 169, 236],
  "Linear proof": [64, 128, 192],
};
function mapTone(points, input) {
  const x = Math.max(0, Math.min(255, input));
  const xs = [0, 64, 128, 192, 255],
    ys = [0, ...points, 255];
  const i = Math.min(3, Math.floor(x / 64));
  const fraction = (x - xs[i]) / (xs[i + 1] - xs[i]);
  return Math.round(ys[i] + fraction * (ys[i + 1] - ys[i]));
}
function histogram(gray) {
  const bins = Array(32).fill(0);
  for (const value of gray) bins[value >> 3]++;
  return bins;
}
const workshop = { recipes, mapTone, histogram };
if (typeof module !== "undefined" && module.exports) module.exports = workshop;
