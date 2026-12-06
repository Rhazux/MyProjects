const Model = (() => {
  const defaults = () => [
    { shape: "Leaf", r: 88, u: 0.39, color: "#e1a56e" },
    { shape: "Lozenge", r: 131, u: 0.71, color: "#6bc4b9" },
    { shape: "Bead", r: 45, u: 0.55, color: "#efe0a0" },
    { shape: "Sliver", r: 121, u: 0.13, color: "#c87ba5" },
    { shape: "Lozenge", r: 67, u: 0.85, color: "#87b7df" },
  ];
  function point(piece, pairs) {
    const a = (Math.PI / pairs) * piece.u;
    return { x: Math.cos(a) * piece.r, y: Math.sin(a) * piece.r };
  }
  function fold(x, y, pairs, rotation) {
    const step = Math.PI / pairs,
      turn = 2 * Math.PI;
    const angle =
      (((Math.atan2(y, x) - (rotation * Math.PI) / 180) % turn) + turn) % turn;
    const n = Math.floor(angle / step),
      remainder = angle / step - n;
    return {
      r: Math.max(10, Math.min(155, Math.hypot(x, y))),
      u: Math.max(0.03, Math.min(0.97, n % 2 ? 1 - remainder : remainder)),
    };
  }
  function sector(i, pairs) {
    return i % 2
      ? "rotate(" + ((i + 1) * 180) / pairs + ") scale(1 -1)"
      : "rotate(" + (i * 180) / pairs + ")";
  }
  return { defaults, point, fold, sector };
})();
if (typeof module !== "undefined") module.exports = Model;
