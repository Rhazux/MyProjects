(function () {
  const { el, download, status } = Studio;
  let events = [],
    at = 0,
    sets,
    ways,
    policy;
  function draw() {
    const e = events[at - 1],
      next = events[at],
      slots = e ? e.slots : Array.from({ length: sets }, () => []);
    el("chips").replaceChildren();
    slots.forEach((s, j) => {
      const row = document.createElement("div");
      row.className = "set";
      row.append("SET " + j);
      for (let i = 0; i < ways; i++) {
        const chip = document.createElement("span");
        chip.className =
          "chip" + (e && e.set === j && s[i] === e.block ? " active" : "");
        chip.textContent =
          s[i] === undefined ? "empty" : "0x" + s[i].toString(16).toUpperCase();
        row.append(chip);
      }
      el("chips").append(row);
    });
    el("event").textContent = e
      ? `Block ${e.block} · ${e.hit ? "hit" : "miss"} in set ${e.set}${e.evicted === null ? "" : " · evicted " + e.evicted}`
      : "Cache empty · first read is block " + next.block;
    el("score").textContent =
      `${at} / ${events.length} reads · ${e?.hits || 0} hits · ${policy} oldest → newest`;
    el("next").disabled = el("hit").disabled = el("miss").disabled = !next;
    el("prev").disabled = !at;
    el("ribbon").replaceChildren();
    events.forEach((event, i) => {
      const b = document.createElement("button");
      b.textContent = String(event.block);
      b.setAttribute("aria-label", `Read ${i + 1}, block ${event.block}`);
      b.setAttribute("aria-pressed", i + 1 === at);
      b.onclick = () => {
        at = i + 1;
        status("");
        draw();
      };
      el("ribbon").append(b);
    });
  }
  function load(start = 0) {
    try {
      const addresses = Model.parse(el("input").value);
      sets = Number(el("sets").value);
      ways = Number(el("ways").value);
      policy = el("policy").value;
      events = Model.replay(addresses, sets, ways, policy);
      at = start;
      draw();
      status("");
    } catch (e) {
      status(e.message + " Current trace retained.");
    }
  }
  function advance(guess) {
    const e = events[at++];
    draw();
    status(
      guess === undefined
        ? ""
        : (guess === e.hit ? "Correct. " : "Try the next one. ") +
            `Block ${e.block} was ${e.hit ? "present" : "absent"} before this read.`,
    );
  }
  el("apply").onclick = () => load();
  el("next").onclick = () => advance();
  el("prev").onclick = () => {
    at--;
    draw();
    status("");
  };
  el("hit").onclick = () => advance(true);
  el("miss").onclick = () => advance(false);
  el("csv").onclick = () =>
    download(
      "cache-walk-trace.csv",
      "read,block,set,outcome,evicted\n" +
        events
          .map((e, i) =>
            [
              i + 1,
              e.block,
              e.set,
              e.hit ? "hit" : "miss",
              e.evicted ?? "",
            ].join(","),
          )
          .join("\n") +
        "\n",
      "text/csv",
    );
  el("reset").onclick = () => {
    el("sets").value = el("ways").value = "2";
    el("policy").value = "LRU";
    el("input").value = Model.example;
    load(3);
  };
  el("reset").click();
})();
