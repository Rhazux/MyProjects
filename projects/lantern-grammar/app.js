(function () {
  const { el, svg, status } = Studio,
    { watches, code, message, signal } = Model;
  let watch = 0,
    reply = "",
    solved = false,
    transmitting = false,
    epoch = 0;
  for (let i = 0; i < 75; i++) {
    const x = (i * 113) % 760,
      y = 172 + ((i * 19) % 58);
    el("sea").append(
      svg("path", {
        d: `M${x} ${y}q11 -2 23 0`,
        fill: "none",
        stroke: "#b5c7c7",
        opacity: 0.18,
      }),
    );
  }
  function draw() {
    const w = watches[watch];
    el("chapter").textContent = `Watch ${watch + 1} / 4 · ${w.name}`;
    el("task").textContent = "Signal " + message(watch, ...w.target);
    el("log").replaceChildren();
    for (const [n, k] of w.samples) {
      const row = document.createElement("div"),
        mark = document.createElement("code");
      row.className = "entry";
      mark.textContent = signal(code(watch, n, k));
      row.append(message(watch, n, k), mark);
      el("log").append(row);
    }
    el("buffer").textContent = reply ? signal(reply) : "Awaiting flashes";
    el("buffer").setAttribute(
      "aria-label",
      reply
        ? reply
            .split("")
            .map((v) => (v === "." ? "short" : "long"))
            .join(" ")
        : "No flashes",
    );
    el("next").disabled = !solved;
    el("short").disabled = el("long").disabled =
      solved || transmitting || reply.length >= 10;
    el("undo").disabled = !reply || solved || transmitting;
    el("send").disabled = !reply || solved || transmitting;
    el("next").textContent = watch === 3 ? "Replay watches" : "Next watch";
  }
  function reset(n) {
    epoch++;
    watch = n;
    reply = "";
    solved = transmitting = false;
    el("light").style.opacity = ".55";
    status("");
    draw();
  }
  el("short").onclick = () => {
    reply += ".";
    draw();
  };
  el("long").onclick = () => {
    reply += "-";
    draw();
  };
  el("undo").onclick = () => {
    reply = reply.slice(0, -1);
    draw();
  };
  el("send").onclick = async () => {
    const token = ++epoch;
    Studio.showScene(el("light").ownerSVGElement);
    transmitting = true;
    draw();
    status("Transmitting…");
    for (const v of reply) {
      el("light").style.opacity = "1";
      await new Promise((r) => setTimeout(r, v === "." ? 100 : 230));
      if (token !== epoch) return;
      el("light").style.opacity = ".12";
      await new Promise((r) => setTimeout(r, 75));
      if (token !== epoch) return;
    }
    el("light").style.opacity = ".55";
    transmitting = false;
    const expected = code(watch, ...watches[watch].target);
    solved = reply === expected;
    status(
      solved
        ? watch === 3
          ? "All four watches answered. The harbour is clear."
          : "Reply received. The next watch is open."
        : reply.length !== expected.length
          ? "No reply. Compare the number of flashes with the log."
          : "No reply. Check the order of short and long flashes.",
    );
    draw();
  };
  el("next").onclick = () => reset((watch + 1) % 4);
  el("reset").onclick = () => reset(0);
  draw();
})();
