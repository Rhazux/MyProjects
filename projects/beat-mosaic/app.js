(function () {
  const { el, svg, download, status } = Studio;
  let tracks,
    tick = 0,
    timer = null,
    audio,
    version = 0;
  const palette = ["#f0a178", "#8cd7cb"],
    names = ["Kick", "Bell"];
  function bpm() {
    const v = el("tempo").valueAsNumber;
    if (!Number.isInteger(v) || v < 50 || v > 200)
      throw Error("Enter a whole tempo from 50 to 200 BPM.");
    return v;
  }
  function draw() {
    const root = el("rings");
    root.replaceChildren();
    for (const [j, pattern] of tracks.entries()) {
      const radius = 121 - j * 49;
      root.append(
        svg("circle", {
          cx: 180,
          cy: 180,
          r: radius,
          fill: "none",
          stroke: "#675667",
          "stroke-width": 2,
        }),
      );
      pattern.forEach((on, i) => {
        const a = (2 * Math.PI * i) / pattern.length,
          x = 180 + radius * Math.sin(a),
          y = 180 - radius * Math.cos(a);
        root.append(
          svg("circle", {
            cx: x,
            cy: y,
            r: tick % pattern.length === i ? 17 : 13,
            fill: on ? palette[j] : "#35303c",
            stroke: tick % pattern.length === i ? "#fff0d6" : palette[j],
            "stroke-width": 2,
          }),
          svg(
            "text",
            {
              x,
              y: y + 4,
              "text-anchor": "middle",
              fill: on ? "#25232b" : "#e6d9cd",
              "font-size": 12,
            },
            i + 1,
          ),
        );
      });
    }
    root.append(
      svg(
        "text",
        {
          x: 180,
          y: 187,
          "text-anchor": "middle",
          fill: "#fff0d6",
          "font-size": 25,
          "font-family": "monospace",
        },
        String(tick + 1).padStart(2, "0"),
      ),
    );
    const n = Model.cycle(...tracks.map((a) => a.length));
    el("cycle").textContent =
      `Step ${tick + 1} of ${n} · both rings restart after ${n} pulses.`;
    document.querySelectorAll(".steps").forEach((row, j) =>
      [...row.children].forEach((b, i) => {
        b.setAttribute("aria-pressed", tracks[j][i]);
        b.classList.toggle("current", tick % tracks[j].length === i);
      }),
    );
  }
  function rack() {
    el("tracks").replaceChildren();
    tracks.forEach((pattern, j) => {
      const div = document.createElement("section"),
        label = document.createElement("label"),
        select = document.createElement("select"),
        row = document.createElement("div");
      div.className = "track";
      row.className = "steps";
      label.textContent = names[j] + " steps";
      for (let n = 2; n <= 12; n++) select.add(new Option(n, n));
      select.value = pattern.length;
      select.onchange = () => {
        stop();
        tracks[j] = Array.from(
          { length: Number(select.value) },
          (_, i) => pattern[i] || false,
        );
        tick = 0;
        rack();
      };
      label.append(select);
      pattern.forEach((_, i) => {
        const b = document.createElement("button");
        b.textContent = i + 1;
        b.setAttribute("aria-label", names[j] + " step " + (i + 1));
        b.onclick = () => {
          pattern[i] = !pattern[i];
          draw();
        };
        row.append(b);
      });
      div.append(label, row);
      el("tracks").append(div);
    });
    draw();
  }
  function stop() {
    version++;
    clearTimeout(timer);
    timer = null;
    el("play").textContent = "Play rhythm";
  }
  function next() {
    tick = (tick + 1) % Model.cycle(...tracks.map((t) => t.length));
    draw();
  }
  function strike() {
    tracks.forEach((p, j) => {
      if (!p[tick % p.length]) return;
      const buffer = audio.createBuffer(
          1,
          Math.ceil(0.18 * audio.sampleRate),
          audio.sampleRate,
        ),
        data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++)
        data[i] = Model.sound(j, i / audio.sampleRate);
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.destination);
      source.start();
      source.onended = () => source.disconnect();
    });
  }
  el("play").onclick = async () => {
    if (timer) {
      stop();
      return;
    }
    const id = ++version;
    try {
      bpm();
      audio ||= new AudioContext();
      await audio.resume();
      if (version !== id) return;
      Studio.showScene(el("rings"));
      function pulse() {
        if (version !== id) return;
        try {
          strike();
          timer = setTimeout(() => {
            next();
            pulse();
          }, 30000 / bpm());
        } catch (e) {
          stop();
          status(e.message);
        }
      }
      el("play").textContent = "Pause rhythm";
      status("");
      pulse();
    } catch (e) {
      stop();
      status(e.message);
    }
  };
  el("step").onclick = () => {
    stop();
    next();
  };
  el("rewind").onclick = () => {
    stop();
    tick = 0;
    draw();
  };
  el("export").onclick = () => {
    try {
      download(
        "beat-mosaic-cycle.wav",
        Model.bounce(tracks, bpm()),
        "audio/wav",
      );
      status("Exported one complete cycle.");
    } catch (e) {
      status(e.message);
    }
  };
  el("reset").onclick = () => {
    stop();
    tracks = [
      [true, false, true],
      [true, false, false, true],
    ];
    tick = 0;
    el("tempo").value = 120;
    status("");
    rack();
  };
  el("reset").click();
})();
