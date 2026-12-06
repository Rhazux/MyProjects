(function () {
  const { el, download, status } = Studio;
  let src,
    cues,
    time = 1500,
    timer = null,
    revision = 0;
  const fields = [
    "Source A (s)",
    "Reel A (s)",
    "Source B (s)",
    "Reel B (s)",
  ].map((name) => {
    const l = document.createElement("label"),
      n = document.createElement("input");
    l.textContent = name;
    n.type = "number";
    n.min = 0;
    n.step = ".001";
    l.append(n);
    el("anchors").append(l);
    return n;
  });
  function stop() {
    clearInterval(timer);
    timer = null;
    el("play").textContent = "Play reel";
  }
  function show() {
    const max = Number(el("time").max);
    el("time").value = time;
    el("clock").textContent = (time / 1000).toFixed(2) + " s";
    el("boat").setAttribute(
      "transform",
      `translate(${50 + (510 * time) / max} 0)`,
    );
    el("subtitle").textContent = cues
      .filter((c) => c.start <= time && time < c.end)
      .map((c) => c.text)
      .join("\n");
    [...el("cues").children].forEach((b, i) =>
      b.setAttribute(
        "aria-current",
        cues[i].start <= time && time < cues[i].end,
      ),
    );
  }
  function draw() {
    const clashes = Model.overlaps(cues);
    el("time").max = Math.max(...cues.map((c) => c.end)) + 500;
    time = Math.min(time, +el("time").max);
    el("cues").replaceChildren();
    cues.forEach((c, i) => {
      const b = document.createElement("button"),
        label = document.createElement("span");
      b.className = "cue";
      label.textContent = (clashes.has(c) ? "Overlap · " : "") + c.text;
      b.append((c.start / 1000).toFixed(2) + " s", label);
      b.onclick = () => {
        stop();
        time = c.start;
        show();
      };
      el("cues").append(b);
    });
    el("rate").textContent =
      cues.length + " cues · " + clashes.size + " overlapping";
    show();
  }
  function install(list) {
    stop();
    src = list;
    cues = list.slice();
    const a = Math.min(...src.map((c) => c.start)),
      b = Math.max(...src.map((c) => c.end));
    [a, a, b, b].forEach((n, i) => (fields[i].value = n / 1000));
    time = a;
    draw();
  }
  el("apply").onclick = () => {
    try {
      const next = Model.retime(
        src,
        ...fields.map((f) => f.valueAsNumber * 1000),
      );
      stop();
      cues = next;
      draw();
      status("Rebuilt timings from the original cue sheet.");
    } catch (e) {
      status(e.message);
    }
  };
  el("time").oninput = (e) => {
    stop();
    time = Number(e.target.value);
    show();
  };
  el("play").onclick = () => {
    if (timer) {
      stop();
      return;
    }
    if (time >= +el("time").max) time = 0;
    Studio.showScene(el("boat").ownerSVGElement);
    const start = performance.now() - time;
    timer = setInterval(() => {
      time = Math.min(Math.round(performance.now() - start), +el("time").max);
      show();
      if (time >= +el("time").max) stop();
    }, 40);
    el("play").textContent = "Pause reel";
  };
  el("file").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const token = ++revision;
    e.target.value = "";
    try {
      if (file.size > 262144) throw Error("Use an SRT under 256 KiB.");
      const list = Model.parse(await file.text());
      if (token !== revision) return;
      install(list);
      status("Loaded " + file.name);
    } catch (err) {
      if (token === revision) status(err.message);
    }
  };
  el("export").onclick = () =>
    download(
      "subtitle-spool-retimed.srt",
      Model.serialize(cues),
      "application/x-subrip",
    );
  el("reset").onclick = () => {
    revision++;
    install(Model.parse(Model.example));
    status("");
  };
  el("reset").click();
})();
