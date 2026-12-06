const Bench = (() => {
  const stage = Studio.el("exhibit");
  const by = Studio.el;
  const esc = (v) =>
    String(v).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&apos;",
        })[c],
    );
  const label = (x, y, content, size = 15, fill = "#183d37", extra = "") =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-family="Trebuchet MS, sans-serif" font-size="' +
    size +
    '" fill="' +
    fill +
    '" ' +
    extra +
    ">" +
    esc(content) +
    "</text>";
  const rect = (x, y, w, h, fill, rx = 0, extra = "") =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    rx +
    '" fill="' +
    fill +
    '" ' +
    extra +
    "/>";
  const circle = (x, y, r, fill, extra = "") =>
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" fill="' +
    fill +
    '" ' +
    extra +
    "/>";
  const path = (d, fill, stroke = "none", width = 1, extra = "") =>
    '<path d="' +
    d +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '" stroke-linecap="round" stroke-linejoin="round" ' +
    extra +
    "/>";
  const line = (x, y, u, v, color, width = 1, extra = "") =>
    path("M" + x + " " + y + "L" + u + " " + v, "none", color, width, extra);
  const mid = 'text-anchor="middle"';
  let animation = 0;
  function stop() {
    cancelAnimationFrame(animation);
    animation = 0;
  }
  function animate(ms, paint, done) {
    stop();
    Studio.showScene(stage);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(1);
      done?.();
      return;
    }
    const clock = Studio.frameClock(ms);
    function tick(stamp) {
      const t = clock(stamp);
      paint(t);
      if (t < 1) animation = requestAnimationFrame(tick);
      else {
        animation = 0;
        done?.();
      }
    }
    animation = requestAnimationFrame(tick);
  }
  function show(svg, message) {
    stage.innerHTML = svg;
    by("measure").textContent = message;
  }
  function save(name) {
    const copy = stage.cloneNode(true);
    copy.removeAttribute("id");
    copy.setAttribute("width", "760");
    copy.setAttribute("height", "450");
    Studio.download(
      name + ".svg",
      new XMLSerializer().serializeToString(copy),
      "image/svg+xml;charset=utf-8",
    );
    Studio.status("Drawing saved as SVG.");
  }
  function coords(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      stage.getScreenCTM().inverse(),
    );
    return { x: p.x, y: p.y };
  }
  function clickMap(fn) {
    stage.addEventListener("click", (e) => {
      const el = e.target.closest("[data-act]");
      if (el) fn(el.dataset.act, Number(el.dataset.n));
    });
  }
  function buttons(map) {
    for (const [id, fn] of Object.entries(map))
      by(id).addEventListener("click", fn);
  }
  return {
    stage,
    by,
    esc,
    label,
    rect,
    circle,
    path,
    line,
    mid,
    animate,
    stop,
    show,
    save,
    coords,
    clickMap,
    buttons,
  };
})();
