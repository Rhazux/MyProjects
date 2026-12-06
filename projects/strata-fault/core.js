const Model = (() => {
  const bounds = [
      0, 32, 55, 90, 112, 126, 163, 195, 225, 249, 286, 330, 390, 470,
    ],
    colors = [
      "#b78253",
      "#dbb67b",
      "#a25238",
      "#e2cb92",
      "#54a9aa",
      "#755344",
      "#c8895c",
      "#e7ce99",
      "#a46749",
      "#64574d",
      "#c99966",
      "#d5b887",
      "#845744",
    ];
  const face = (y) => 368 + (y - 180) * 0.34,
    fold = (x) => 144 + 17 * Math.sin(x / 90) + 12 * Math.cos(x / 176);
  function contact(x, n, t) {
    return fold(x - t * 0.34) + bounds[n] + t;
  }
  function layer(x, y, t) {
    const offset = x >= face(y) ? t : 0;
    let i = -1;
    while (i + 1 < colors.length && y >= contact(x, i + 1, offset)) i++;
    return i;
  }
  function core(x, t) {
    return Array.from({ length: 190 }, (_, i) => layer(x, 110 + 2 * i, t));
  }
  return { bounds, colors, face, fold, contact, layer, core };
})();
if (typeof module !== "undefined") module.exports = Model;
