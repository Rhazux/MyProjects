const Model = (() => {
  const words = [
    ...new Set(
      "COLD CORD CARD WARD WARM WORD WORM WOOD GOOD GOAD LOAD ROAD RODE RIDE RISE ROSE POSE POST MOST MIST MISS MASS MAST LAST LEST LOST COST CAST CASE CAVE SAVE SAGE PAGE PACE PACK BACK BANK BAND BOND BEND SEND SAND SANE LANE LATE DATE DATA MATE MATH PATH BATH BATS BITS BITT BITE SITE SITS SETS PETS PATS PANS PINS PING PINE LINE FINE FIND FUND FUNK DUNK DUNE TUNE TONE BONE BANE BARE CARE CURE CORE COVE MOVE LOVE LIVE LIME LIMP LAMP DAMP DAME SAME GAME GATE GAVE GAZE MAZE MARE MORE".split(
        " ",
      ),
    ),
  ].sort();
  function adjacent(a, b) {
    return (
      a.length === 4 &&
      b.length === 4 &&
      [...a].filter((c, i) => c !== b[i]).length === 1
    );
  }
  function neighbors(a) {
    return words.filter((b) => adjacent(a, b));
  }
  function shortest(a, b) {
    if (!words.includes(a) || !words.includes(b)) return [];
    const queue = [a],
      parent = new Map([[a, null]]);
    for (let i = 0; i < queue.length; i++) {
      const word = queue[i];
      if (word === b) {
        const out = [];
        for (let p = b; p !== null; p = parent.get(p)) out.unshift(p);
        return out;
      }
      for (const next of neighbors(word))
        if (!parent.has(next)) {
          parent.set(next, word);
          queue.push(next);
        }
    }
    return [];
  }
  function step(route, next) {
    return words.includes(next) &&
      adjacent(route.at(-1), next) &&
      !route.includes(next)
      ? [...route, next]
      : route;
  }
  return { words, adjacent, neighbors, shortest, step };
})();
if (typeof module !== "undefined") module.exports = Model;
