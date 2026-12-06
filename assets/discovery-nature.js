const Nature = (() => {
  const el = (id) => document.getElementById(id),
    canvas = el("exhibit"),
    g = canvas.getContext("2d");
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function rect(x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  function path(points, fill, stroke, width = 2, close = Boolean(fill)) {
    if (!points.length) return;
    g.beginPath();
    g.moveTo(...points[0]);
    points.slice(1).forEach((p) => g.lineTo(...p));
    if (close) g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.lineJoin = "round";
      g.lineCap = "round";
      g.stroke();
    }
  }
  function dot(x, y, r, fill, stroke, width = 2) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.stroke();
    }
  }
  function label(txt, x, y, color, size = 17, align = "left", serif = false) {
    g.fillStyle = color;
    g.textAlign = align;
    g.font = serif
      ? "italic " + size + "px Georgia, serif"
      : "600 " + size + "px ui-monospace, Consolas, monospace";
    g.fillText(txt, x, y);
    g.textAlign = "left";
  }
  function gradient(y, h, c1, c2) {
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, c1);
    gr.addColorStop(1, c2);
    return gr;
  }
  function seed(i) {
    const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return v - Math.floor(v);
  }
  function bind(draw, reset, slug, handlers = {}) {
    let pointer = null;
    const pos = (e) => {
      const b = canvas.getBoundingClientRect();
      return [
        (1000 * (e.clientX - b.left)) / b.width,
        (600 * (e.clientY - b.top)) / b.height,
      ];
    };
    canvas.onpointerdown = (e) => {
      if (pointer !== null) return;
      pointer = e.pointerId;
      canvas.setPointerCapture(pointer);
      canvas.focus({ preventScroll: true });
      handlers.down?.(...pos(e));
      draw();
    };
    canvas.onpointermove = (e) => {
      if (e.pointerId === pointer) {
        handlers.move?.(...pos(e));
        draw();
      }
    };
    const release = (e) => {
      if (e.pointerId === pointer) {
        pointer = null;
        handlers.up?.();
        draw();
      }
    };
    canvas.onpointerup = release;
    canvas.onpointercancel = release;
    canvas.onlostpointercapture = release;
    canvas.onkeydown = (e) => {
      if (handlers.key?.(e.key)) {
        e.preventDefault();
        draw();
      }
    };
    el("reset").onclick = () => {
      reset();
      draw();
      Studio.status("Starting setup restored.");
    };
    el("save").onclick = () => {
      Studio.png(canvas, slug + ".png");
      Studio.status("Exhibit saved as a PNG.");
    };
    reset();
    draw();
  }
  function range(id, handler, format = (v) => v) {
    const input = el(id);
    const update = () => {
      el(id + "Out").textContent = format(Number(input.value));
      handler(Number(input.value));
    };
    input.oninput = update;
    return update;
  }
  return {
    el,
    canvas,
    g,
    clamp,
    rect,
    path,
    dot,
    label,
    gradient,
    seed,
    bind,
    range,
    reading: (s) => (el("reading").textContent = s),
  };
})();
