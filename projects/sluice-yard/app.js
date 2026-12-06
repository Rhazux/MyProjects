(function () {
  const { el } = Studio,
    { W, H, basin, step, brush } = Model;
  let a = basin(),
    gravity = 0,
    tick = 0,
    tool = 1,
    timer = null,
    pos = [20, 10],
    drag = false;
  const c = el("tank"),
    ctx = c.getContext("2d");
  const colors = ["#172c38", "#51cff0", "#f3bd76", "#82999c"],
    names = ["Erase", "Water", "Sand", "Stone"];
  function draw() {
    const counts = [0, 0, 0, 0];
    ctx.fillStyle = "#152934";
    ctx.fillRect(0, 0, 640, 360);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        let v = a[y * W + x];
        counts[v]++;
        if (!v) {
          if (x % 5 === 0 && y % 5 === 0) {
            ctx.fillStyle = "#36505c";
            ctx.fillRect(x * 8, y * 8, 2, 2);
          }
          continue;
        }
        ctx.fillStyle =
          v === 1 && y > 0 && a[(y - 1) * W + x] === 1 ? "#3093b6" : colors[v];
        ctx.fillRect(x * 8, y * 8, 8, 8);
        ctx.fillStyle = v === 2 ? "#9f704e" : v === 3 ? "#455d65" : "#76e0e9";
        if (v !== 1 || y === 0 || a[(y - 1) * W + x] !== 1)
          ctx.fillRect(x * 8, y * 8, 8, v === 3 ? 2 : 1);
        if (v === 2) ctx.fillRect(x * 8 + ((x + y) % 5), y * 8 + 4, 2, 2);
      }
    ctx.fillStyle = "#deb98a";
    ctx.fillRect(14 * 8, 0, 24, 5);
    const [x, y] = pos;
    ctx.strokeStyle = "white";
    ctx.strokeRect(x * 8 + 0.5, y * 8 + 0.5, 7, 7);
    el("count").textContent = counts[1] + " water · " + counts[2] + " sand";
    el("pointer").textContent = `Brush ${x}, ${y} · tick ${tick}`;
    el("direction").textContent =
      "Gravity " + ["↓ down", "← left", "↑ up", "→ right"][gravity];
  }
  function advance() {
    if (el("tap").checked) {
      for (let x = 14; x <= 16; x++) if (a[2 * W + x] === 0) a[2 * W + x] = 1;
    }
    a = step(a, gravity, tick++);
    draw();
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    el("run").textContent = "Run water";
  }
  function paint() {
    brush(a, ...pos, Number(el("radius").value), tool);
    draw();
  }
  function locate(e) {
    const r = c.getBoundingClientRect();
    pos = [
      Math.max(
        0,
        Math.min(W - 1, Math.floor(((e.clientX - r.left) * W) / r.width)),
      ),
      Math.max(
        0,
        Math.min(H - 1, Math.floor(((e.clientY - r.top) * H) / r.height)),
      ),
    ];
  }
  c.onpointerdown = (e) => {
    drag = true;
    c.setPointerCapture(e.pointerId);
    locate(e);
    paint();
  };
  c.onpointermove = (e) => {
    if (drag) {
      locate(e);
      paint();
    }
  };
  c.onlostpointercapture = () => (drag = false);
  c.onkeydown = (e) => {
    const d = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }[e.key];
    if (d) {
      e.preventDefault();
      pos = [
        Math.max(0, Math.min(W - 1, pos[0] + d[0])),
        Math.max(0, Math.min(H - 1, pos[1] + d[1])),
      ];
      draw();
    }
    if (e.key === " ") {
      e.preventDefault();
      paint();
    }
  };
  names.forEach((v, i) => {
    const b = document.createElement("button");
    b.textContent = v;
    b.style.setProperty("--swatch", colors[i]);
    b.setAttribute("aria-pressed", i === tool);
    b.onclick = () => {
      tool = i;
      [...el("tools").children].forEach((n, j) =>
        n.setAttribute("aria-pressed", j === i),
      );
    };
    el("tools").append(b);
  });
  el("run").onclick = () => {
    if (timer) stop();
    else {
      Studio.showScene(el("tank"));
      timer = setInterval(advance, 65);
      el("run").textContent = "Pause water";
    }
  };
  el("step").onclick = () => {
    stop();
    advance();
  };
  el("rotate").onclick = () => {
    gravity = (gravity + 1) % 4;
    draw();
  };
  let revision = 0;
  el("gate").onclick = () => {
    for (let x = 25; x < 30; x++) {
      const i = 24 * W + x;
      if (a[i] === 3) a[i] = 0;
    }
    el("gate").disabled = true;
    draw();
  };
  el("saveTank").onclick = () =>
    Studio.download(
      "sluice-yard-tank.json",
      JSON.stringify({
        version: 1,
        width: W,
        height: H,
        gravity,
        tick,
        cells: Array.from(a),
      }),
      "application/json",
    );
  el("openTank").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const id = ++revision;
    e.target.value = "";
    try {
      if (f.size > 65536) throw Error("Tank files are limited to 64 KiB.");
      const d = Model.unpack(await f.text());
      if (id !== revision) return;
      stop();
      a = d.cells;
      gravity = d.gravity;
      tick = d.tick;
      el("tap").checked = false;
      el("gate").disabled = true;
      draw();
      Studio.status("Loaded " + f.name);
    } catch (err) {
      if (id === revision) Studio.status("Could not load tank. " + err.message);
    }
  };
  function reset(empty) {
    revision++;
    stop();
    el("tap").checked = false;
    el("gate").disabled = empty;
    Studio.status("");
    a = empty ? new Uint8Array(W * H) : basin();
    tick = gravity = 0;
    draw();
  }
  el("clear").onclick = () => reset(true);
  el("reset").onclick = () => reset(false);
  draw();
})();
