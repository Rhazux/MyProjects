const Field = (() => {
  const $ = Studio.el,
    box = $("exhibit");
  let request = 0;
  function stop() {
    cancelAnimationFrame(request);
    request = 0;
  }
  function play(duration, draw, done) {
    stop();
    const bounds = box.getBoundingClientRect();
    if (
      window.innerWidth <= 730 &&
      (bounds.bottom <
        Math.min(bounds.height * 0.72, window.innerHeight * 0.52) ||
        bounds.top > window.innerHeight * 0.45)
    )
      box.scrollIntoView({ block: "start", behavior: "instant" });
    const start = performance.now();
    draw(0);
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      draw(t);
      if (t < 1) request = requestAnimationFrame(tick);
      else {
        request = 0;
        if (done) done();
      }
    }
    request = requestAnimationFrame(tick);
  }
  function at(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      box.getScreenCTM().inverse(),
    );
    return { x: p.x, y: p.y };
  }
  function status(s) {
    Studio.status(s);
  }
  function xml(filename) {
    const copy = box.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", "720");
    copy.setAttribute("height", "420");
    Studio.download(filename, copy.outerHTML, "image/svg+xml");
  }
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const line = (pts) =>
    pts.map((p) => p.map((n) => n.toFixed(2)).join(",")).join(" ");
  function set(id, attrs) {
    const node = $(id);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  }
  function range(id, suffix, fn) {
    const node = $(id);
    const read = () => {
      $(id + "Out").value = node.value + suffix;
      fn?.();
    };
    node.addEventListener("input", read);
    return read;
  }
  return { $, box, stop, play, at, status, xml, clamp, line, set, range };
})();
