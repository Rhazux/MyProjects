const Making = (() => {
  const el = Studio.el;
  function point(svg, event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
  }
  function svgFile(name, svg) {
    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", "760");
    copy.setAttribute("height", "450");
    Studio.download(name, copy.outerHTML, "image/svg+xml");
  }
  function player(draw) {
    let handle = 0,
      ticket = 0;
    function stop() {
      ticket++;
      cancelAnimationFrame(handle);
      handle = 0;
    }
    function play(ms, step, end) {
      stop();
      Studio.showScene(el("exhibit"));
      const current = ticket,
        progress = Studio.frameClock(ms);
      const frame = (now) => {
        if (ticket !== current) return;
        const t = progress(now);
        step(t);
        draw();
        if (t < 1) handle = requestAnimationFrame(frame);
        else {
          handle = 0;
          if (end) end();
          draw();
        }
      };
      step(0);
      draw();
      handle = requestAnimationFrame(frame);
    }
    return { play, stop };
  }
  const label = (x, y, text, attrs = {}) => {
    const safe = String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return (
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-family="monospace" font-size="' +
      (attrs.size || 13) +
      '" fill="' +
      (attrs.fill || "#efeadb") +
      '" text-anchor="' +
      (attrs.anchor || "start") +
      '">' +
      safe +
      "</text>"
    );
  };
  return { el, point, svgFile, player, label };
})();
