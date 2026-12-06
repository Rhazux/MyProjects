const Model = (() => {
  function optics(radius, index, u, v) {
    const f = radius / (2 * (index - 1));
    const q = u > f + 1e-8 ? (u * f) / (u - f) : null;
    const spread = Math.abs(1 + v / u - v / f),
      blur = spread * 11;
    return { f, q, blur, magnification: -v / u, sharp: spread < 0.018 };
  }
  function atScreen(aperture, objectHeight, u, v, f) {
    return aperture + v * ((aperture - objectHeight) / u - aperture / f);
  }
  function target(o) {
    if (o.q === null)
      return {
        error:
          "The object is at or within the focal length. Move it farther from the lens.",
      };
    if (o.q < 24 || o.q > 175)
      return {
        error:
          "The real image lies beyond the screen travel. Move the object or reshape the lens.",
      };
    return { value: o.q };
  }
  return { optics, atScreen, target };
})();
if (typeof module !== "undefined") module.exports = Model;
