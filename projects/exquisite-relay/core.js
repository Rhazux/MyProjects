"use strict";
const Model = (() => {
  const names = ["Head", "Body", "Feet"];
  const blank = () => ({
    active: 0,
    revealed: false,
    parts: names.map(() => ({ plate: -1, strokes: [] })),
  });
  function pass(doc) {
    if (doc.revealed) return;
    if (doc.active < 2) doc.active++;
    else doc.revealed = true;
  }
  function visible(doc) {
    return doc.revealed ? [0, 1, 2] : [doc.active];
  }
  function append(part, stroke) {
    if (part.strokes.length >= 80) return false;
    part.strokes.push(stroke);
    return true;
  }
  return { names, blank, pass, visible, append };
})();
if (typeof module !== "undefined") module.exports = Model;
