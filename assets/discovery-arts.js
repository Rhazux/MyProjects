"use strict";
const Arts = (() => {
  const by = (id) => document.getElementById(id);
  const surface = by("exhibit");
  const ctx = surface.getContext("2d");
  const W = surface.width,
    H = surface.height;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  function rect(x, y, w, h, fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  function poly(points, fill, stroke, width = 1, close = true) {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach((p) => ctx.lineTo(...p));
    if (close) ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function line(x, y, x2, y2, c, w = 1) {
    poly(
      [
        [x, y],
        [x2, y2],
      ],
      null,
      c,
      w,
      false,
    );
  }
  function circle(x, y, r, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function label(
    msg,
    x,
    y,
    color = "#fff",
    size = 13,
    align = "left",
    family = "monospace",
  ) {
    ctx.font = "600 " + size + "px " + family;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(msg, x, y);
    ctx.textAlign = "left";
  }
  function point(e) {
    const r = surface.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * W) / r.width,
      ((e.clientY - r.top) * H) / r.height,
    ];
  }
  function gesture(start, move, end = () => {}) {
    let owner = null;
    surface.addEventListener("pointerdown", (e) => {
      if (owner !== null) return;
      owner = e.pointerId;
      surface.setPointerCapture(owner);
      surface.focus({ preventScroll: true });
      start(...point(e));
    });
    surface.addEventListener("pointermove", (e) => {
      if (e.pointerId === owner) move(...point(e));
    });
    function finish(e) {
      if (e.pointerId !== owner) return;
      owner = null;
      end(...point(e));
    }
    surface.addEventListener("pointerup", finish);
    surface.addEventListener("pointercancel", finish);
  }
  function key(handler) {
    surface.addEventListener("keydown", (e) => {
      if (handler(e.key, e)) e.preventDefault();
    });
  }
  function action(id, fn) {
    by(id).addEventListener("click", fn);
  }
  function input(id, fn) {
    by(id).addEventListener("input", fn);
  }
  function announce(s) {
    Studio.status(s);
  }
  function save(name) {
    Studio.png(surface, name + ".png");
  }
  return {
    by,
    surface,
    ctx,
    W,
    H,
    clamp,
    rect,
    poly,
    line,
    circle,
    label,
    gesture,
    key,
    action,
    input,
    announce,
    save,
  };
})();
