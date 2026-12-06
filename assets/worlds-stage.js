const World = (() => {
  const get = Studio.el;
  const create = Studio.svg;
  function add(parent, tag, attributes, text) {
    const el = create(tag, attributes, text);
    parent.append(el);
    return el;
  }
  function point(svg, event) {
    const pos = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
    return { x: pos.x, y: pos.y };
  }
  function save(svg, name) {
    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", 760);
    copy.setAttribute("height", 420);
    copy.removeAttribute("id");
    copy.removeAttribute("tabindex");
    Studio.download(name, copy.outerHTML, "image/svg+xml");
  }
  function animator() {
    let id = 0;
    function stop() {
      if (id) cancelAnimationFrame(id);
      id = 0;
    }
    function start(seconds, frame, finish = () => {}) {
      stop();
      let begin;
      frame(0);
      function tick(now) {
        begin ??= now;
        const t = Math.min(1, Math.max(0, (now - begin) / (1000 * seconds)));
        frame(t);
        if (t < 1) id = requestAnimationFrame(tick);
        else {
          id = 0;
          finish();
        }
      }
      id = requestAnimationFrame(tick);
    }
    return { start, stop };
  }
  function reveal() {
    const stage = get("exhibit"),
      r = stage.getBoundingClientRect();
    if (
      r.bottom < 80 ||
      r.top > innerHeight - 100 ||
      Math.min(r.bottom, innerHeight) - Math.max(0, r.top) <
        Math.min(140, r.height * 0.65)
    )
      stage.scrollIntoView({ block: "center", behavior: "instant" });
  }
  document.addEventListener(
    "click",
    (event) => {
      if (event.target.closest("button.primary")) reveal();
    },
    true,
  );
  return { get, create, add, point, save, animator, reveal };
})();
