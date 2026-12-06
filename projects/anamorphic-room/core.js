"use strict";
const Model = (() => {
  const surfaces = {
    left: -1.55,
    right: 1.55,
    floor: -1.08,
    ceiling: 1.35,
    back: 4,
  };
  function cast(eye, u, v) {
    const hits = [[4, "back"]];
    if (u < 0) hits.push([(surfaces.left - eye[0]) / u, "left"]);
    if (u > 0) hits.push([(surfaces.right - eye[0]) / u, "right"]);
    if (v < 0) hits.push([(surfaces.floor - eye[1]) / v, "floor"]);
    if (v > 0) hits.push([(surfaces.ceiling - eye[1]) / v, "ceiling"]);
    hits.sort((a, b) => a[0] - b[0]);
    const [d, face] = hits[0];
    return { p: [eye[0] + u * d, eye[1] + v * d, d], face };
  }
  function view(eye, p) {
    return [(p[0] - eye[0]) / p[2], (p[1] - eye[1]) / p[2]];
  }
  return { cast, view, surfaces };
})();
if (typeof module !== "undefined") module.exports = Model;
