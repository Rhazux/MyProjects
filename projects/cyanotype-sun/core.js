const SunPrint = (() => {
  function accumulate(dose, cover, seconds) {
    for (let i = 0; i < dose.length; i++)
      dose[i] += seconds * (1 - cover[i * 4 + 3] / 255);
  }
  function tone(seconds) {
    const t = 1 - Math.exp(-seconds / 4.5),
      light = [246, 239, 210],
      blue = [10, 48, 103];
    return light.map((v, i) => Math.round(v + (blue[i] - v) * t));
  }
  function example() {
    return [
      { type: "fern", x: 142, y: 218, angle: -20 },
      { type: "fan", x: 377, y: 259, angle: 27 },
      { type: "flower", x: 465, y: 130, angle: -26 },
    ];
  }
  return { accumulate, tone, example };
})();
if (typeof module !== "undefined") module.exports = SunPrint;
