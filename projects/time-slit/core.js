const Slit = (() => {
  function destination(count, width, direction) {
    return count < 0 || count >= width
      ? -1
      : direction < 0
        ? width - 1 - count
        : count;
  }
  function expose(column, film, width, n, direction) {
    const x = destination(n, width, direction);
    if (x === -1) return false;
    for (let y = 0; y < column.length / 4; y++) {
      film.set(column.subarray(y * 4, y * 4 + 4), (y * width + x) * 4);
    }
    return true;
  }
  return { destination, expose };
})();
if (typeof module !== "undefined") module.exports = Slit;
