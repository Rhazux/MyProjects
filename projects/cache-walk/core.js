const Model = (function () {
  const example = "0 2 0 4 2 1 3 1 5 0";
  function parse(text) {
    const parts = text.trim().split(/[\s,]+/);
    if (
      !text.trim() ||
      parts.length > 128 ||
      parts.some((s) => !/^(?:0x[\da-f]+|\d+)$/i.test(s) || Number(s) > 65535)
    )
      throw Error("Enter 1–128 block addresses between 0 and 65535.");
    return parts.map(Number);
  }
  function replay(addresses, sets, ways, policy) {
    const slots = Array.from({ length: sets }, () => []),
      events = [];
    let hits = 0;
    for (const block of addresses) {
      const set = block % sets,
        line = slots[set],
        position = line.indexOf(block),
        hit = position >= 0;
      let evicted = null;
      if (hit) {
        hits++;
        if (policy === "LRU") {
          line.splice(position, 1);
          line.push(block);
        }
      } else {
        if (line.length === ways) evicted = line.shift();
        line.push(block);
      }
      events.push({
        block,
        set,
        hit,
        evicted,
        hits,
        slots: slots.map((a) => a.slice()),
      });
    }
    return events;
  }
  return { example, parse, replay };
})();
if (typeof module !== "undefined") module.exports = Model;
