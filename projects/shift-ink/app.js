(function () {
  const { el, png } = Studio,
    { size, colors, moth, strip } = Model;
  const originalColors = colors.slice();
  let revision = 0;
  let frames,
    selected,
    ink = 1,
    history = [],
    timer = null,
    shown = 0,
    cursor = [7, 7],
    stroke = false;
  function pixels(ctx, data, w, scale, alpha = 1) {
    ctx.globalAlpha = alpha;
    data.forEach((v, i) => {
      if (v) {
        ctx.fillStyle = colors[v];
        ctx.fillRect((i % w) * scale, Math.floor(i / w) * scale, scale, scale);
      }
    });
    ctx.globalAlpha = 1;
  }
  function grid() {
    const ctx = el("grid").getContext("2d"),
      s = 24;
    for (let i = 0; i < 256; i++) {
      ctx.fillStyle =
        ((i % 16) + Math.floor(i / 16)) % 2 ? "#272539" : "#302d42";
      ctx.fillRect((i % 16) * s, Math.floor(i / 16) * s, s, s);
    }
    if (el("onion").checked && frames.length > 1)
      pixels(
        ctx,
        frames[(selected + frames.length - 1) % frames.length],
        16,
        s,
        0.22,
      );
    pixels(ctx, frames[selected], 16, s);
    if (document.activeElement === el("grid")) {
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.strokeRect(cursor[0] * s + 1, cursor[1] * s + 1, s - 2, s - 2);
    }
  }
  function preview() {
    const ctx = el("preview").getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, 0, 144);
    bg.addColorStop(0, "#241e3e");
    bg.addColorStop(0.7, "#614559");
    bg.addColorStop(1, "#b1807e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 144, 144);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 3 ? "#d3bacc" : "#fff0ce";
      ctx.fillRect((i * 37 + 11) % 144, (i * 17 + 2) % 99, 1, 1);
    }
    ctx.fillStyle = "#332f48";
    ctx.beginPath();
    ctx.moveTo(0, 144);
    for (let x = 0; x <= 144; x += 4)
      ctx.lineTo(x, 112 + 8 * Math.sin(x / 15) + 4 * Math.cos(x / 6));
    ctx.lineTo(144, 144);
    ctx.fill();
    ctx.save();
    ctx.translate(16, 6);
    pixels(ctx, frames[timer ? shown : selected], 16, 7);
    ctx.restore();
  }
  function draw() {
    grid();
    preview();
    el("frames").replaceChildren();
    frames.forEach((f, i) => {
      const b = document.createElement("button"),
        c = document.createElement("canvas");
      c.width = c.height = 16;
      pixels(c.getContext("2d"), f, 16, 1);
      b.append(c, "" + (i + 1));
      b.setAttribute("aria-label", "Frame " + (i + 1));
      b.setAttribute("aria-pressed", i === selected);
      b.onclick = () => {
        stop();
        selected = i;
        draw();
      };
      el("frames").append(b);
    });
    el("copy").disabled = frames.length >= 12;
    el("remove").disabled = frames.length === 1;
    el("undo").disabled = !history.length;
    el("measure").textContent =
      frames.length + " frames · " + 16 * frames.length + " × 16 px strip";
  }
  function remember() {
    history.push([frames.map((f) => f.slice()), selected]);
    if (history.length > 40) history.shift();
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    el("play").textContent = "Play loop";
  }
  function paint() {
    frames[selected][cursor[1] * 16 + cursor[0]] = ink;
    if (el("mirror").checked)
      frames[selected][cursor[1] * 16 + 15 - cursor[0]] = ink;
    grid();
    preview();
  }
  function position(e) {
    const r = el("grid").getBoundingClientRect();
    return [
      Math.floor(((e.clientX - r.left) * 16) / r.width),
      Math.floor(((e.clientY - r.top) * 16) / r.height),
    ].map((x) => Math.max(0, Math.min(15, x)));
  }
  el("grid").onpointerdown = (e) => {
    stop();
    remember();
    stroke = true;
    el("grid").setPointerCapture(e.pointerId);
    cursor = position(e);
    paint();
  };
  el("grid").onpointermove = (e) => {
    if (stroke) {
      cursor = position(e);
      paint();
    }
  };
  el("grid").onlostpointercapture = () => {
    stroke = false;
    draw();
  };
  el("grid").onfocus = el("grid").onblur = grid;
  el("grid").onkeydown = (e) => {
    const d = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (d) {
      e.preventDefault();
      cursor = cursor.map((n, i) => Math.max(0, Math.min(15, n + d[i])));
      grid();
    }
    if (e.key === " ") {
      e.preventDefault();
      stop();
      remember();
      paint();
      draw();
    }
  };
  function swatch(name, i) {
    const b = document.createElement("button");
    b.className = "ink";
    b.style.setProperty("--swatch", colors[i] || "#888");
    b.textContent = name;
    b.setAttribute("aria-pressed", i === ink);
    b.onclick = () => {
      ink = i;
      for (const [j, node] of [...el("palette").children].entries())
        node.setAttribute("aria-pressed", j === ink);
    };
    el("palette").append(b);
  }
  ["Erase", "Lamp", "Coral", "Lilac", "Mint"].forEach(swatch);
  el("newInk").onclick = () => {
    const color = el("color").value;
    let i = colors.indexOf(color);
    if (i < 0) {
      if (colors.length >= 17) {
        Studio.status("The palette holds sixteen inks plus transparency.");
        return;
      }
      i = colors.push(color) - 1;
      swatch(color, i);
    }
    el("palette").children[i].click();
  };
  el("blank").onclick = () => {
    stop();
    remember();
    frames = [Array(256).fill(0)];
    selected = 0;
    draw();
  };
  el("onion").onchange = grid;
  el("copy").onclick = () => {
    stop();
    remember();
    frames.splice(selected + 1, 0, frames[selected].slice());
    selected++;
    draw();
  };
  el("remove").onclick = () => {
    stop();
    remember();
    frames.splice(selected, 1);
    selected = Math.min(selected, frames.length - 1);
    draw();
  };
  el("undo").onclick = () => {
    stop();
    [frames, selected] = history.pop();
    draw();
  };
  function play() {
    shown = selected;
    Studio.showScene(el("preview"));
    timer = setInterval(
      () => {
        shown = (shown + 1) % frames.length;
        preview();
      },
      1000 / Number(el("fps").value),
    );
    el("play").textContent = "Pause loop";
  }
  el("play").onclick = () => {
    if (timer) {
      stop();
      preview();
    } else play();
  };
  el("fps").oninput = () => {
    if (timer) {
      stop();
      play();
    }
  };
  el("export").onclick = () => {
    const c = document.createElement("canvas");
    c.width = size * frames.length;
    c.height = size;
    pixels(c.getContext("2d"), strip(frames), c.width, 1);
    png(c, "shift-ink-sprite-strip.png");
  };
  el("saveProject").onclick = () =>
    Studio.download(
      "shift-ink-sprite.json",
      JSON.stringify({
        version: 1,
        colors,
        frames,
        fps: Number(el("fps").value),
      }),
      "application/json",
    );
  function rebuildPalette() {
    el("palette").replaceChildren();
    colors.forEach((v, i) =>
      swatch(
        i === 0
          ? "Erase"
          : originalColors[i] === v
            ? ["", "Lamp", "Coral", "Lilac", "Mint"][i]
            : v,
        i,
      ),
    );
  }
  el("openProject").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const id = ++revision;
    e.target.value = "";
    try {
      if (f.size > 65536) throw Error("Use a sprite file under 64 KiB.");
      const d = Model.unpack(await f.text());
      if (id !== revision) return;
      stop();
      colors.splice(0, colors.length, ...d.colors);
      frames = d.frames;
      selected = 0;
      ink = 1;
      history = [];
      el("fps").value = d.fps;
      rebuildPalette();
      draw();
      Studio.status("Loaded " + f.name);
    } catch (err) {
      if (id === revision)
        Studio.status("Could not load sprite. " + err.message);
    }
  };
  el("reset").onclick = () => {
    revision++;
    stop();
    colors.splice(0, colors.length, ...originalColors);
    el("fps").value = 6;
    el("mirror").checked = false;
    ink = 1;
    rebuildPalette();
    Studio.status("");
    frames = [0, 1, 2, 3].map(moth);
    selected = 0;
    history = [];
    draw();
  };
  el("reset").click();
})();
