const faces = {
  U: [1, 1],
  R: [0, 1],
  F: [2, 1],
  D: [1, -1],
  L: [0, -1],
  B: [2, -1],
};
function solved() {
  const stickers = [];
  for (const [color, [axis, sign]] of Object.entries(faces)) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const p = [0, 0, 0],
          n = [0, 0, 0];
        p[axis] = sign;
        p[(axis + 1) % 3] = a;
        p[(axis + 2) % 3] = b;
        n[axis] = sign;
        stickers.push({ p, n, color });
      }
  }
  return stickers;
}
function spin(v, axis, angle) {
  const a = (axis + 1) % 3,
    b = (axis + 2) % 3,
    out = [...v],
    c = Math.cos(angle),
    s = Math.sin(angle);
  out[a] = v[a] * c - v[b] * s;
  out[b] = v[a] * s + v[b] * c;
  return out;
}
function move(stickers, face, direction = 1) {
  const [axis, sign] = faces[face],
    angle = (-sign * direction * Math.PI) / 2;
  return stickers.map((sticker) =>
    sticker.p[axis] !== sign
      ? sticker
      : {
          color: sticker.color,
          p: spin(sticker.p, axis, angle).map(Math.round),
          n: spin(sticker.n, axis, angle).map(Math.round),
        },
  );
}
function readFace(stickers, face) {
  const [axis, sign] = faces[face];
  const right = {
      U: [1, 0, 0],
      D: [1, 0, 0],
      R: [0, 0, -1],
      L: [0, 0, 1],
      F: [1, 0, 0],
      B: [-1, 0, 0],
    }[face],
    up = {
      U: [0, 0, -1],
      D: [0, 0, 1],
      R: [0, 1, 0],
      L: [0, 1, 0],
      F: [0, 1, 0],
      B: [0, 1, 0],
    }[face],
    o = [];
  for (const st of stickers.filter((s) => s.n[axis] === sign)) {
    const dot = (v) => st.p.reduce((sum, n, i) => sum + n * v[i], 0);
    o[(dot(up) < 0 ? 2 : 0) + (dot(right) > 0 ? 1 : 0)] = st.color;
  }
  return o;
}

const Model = { faces, solved, spin, move, readFace };
if (typeof module !== "undefined") module.exports = Model;
