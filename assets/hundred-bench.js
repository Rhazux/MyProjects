const B = (() => {
  const {
    el,
    canvas,
    g,
    rect,
    path,
    dot,
    label,
    gradient,
    seed,
    clamp,
    reading,
  } = Nature;
  let request = 0;
  function stop() {
    if (request) cancelAnimationFrame(request);
    request = 0;
  }
  function play(seconds, step, draw, done) {
    stop();
    Studio.showScene(canvas);
    let elapsed = 0,
      previous = null;
    function tick(now) {
      const dt =
        previous === null ? 0 : Math.min(0.045, (now - previous) / 1000);
      previous = now;
      elapsed += dt;
      const active = step(dt, elapsed);
      draw();
      if (elapsed < seconds && active !== false)
        request = requestAnimationFrame(tick);
      else {
        request = 0;
        done?.();
        draw();
      }
    }
    request = requestAnimationFrame(tick);
  }
  function bind(draw, reset, slug, handlers) {
    Nature.bind(
      draw,
      () => {
        stop();
        reset();
      },
      slug,
      handlers,
    );
  }
  function range(id, handle, format = (v) => v) {
    return Nature.range(id, handle, format);
  }
  function set(id, n, format = (v) => v) {
    el(id).value = n;
    if (el(id + "Out")) el(id + "Out").value = format(n);
  }
  function button(id, fn) {
    el(id).onclick = fn;
  }
  function circle(x, y, rx, ry, color, stroke, w = 1) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (color) {
      g.fillStyle = color;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = w;
      g.stroke();
    }
  }
  function board(top, bottom) {
    rect(0, 0, 1000, 600, gradient(0, 600, top, bottom));
  }
  return {
    el,
    canvas,
    g,
    rect,
    path,
    dot,
    label,
    gradient,
    seed,
    clamp,
    reading,
    play,
    stop,
    bind,
    range,
    set,
    button,
    circle,
    board,
    status: Studio.status,
  };
})();
