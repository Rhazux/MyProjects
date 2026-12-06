"use strict";
(() => {
  const {
    by,
    surface,
    ctx,
    rect,
    line,
    circle,
    poly,
    label,
    action,
    announce,
  } = Arts;
  const warp = ["#fbdfab", "#bd835b", "#f9ebce", "#96605a"];
  let rows,
    mask,
    fromLeft,
    flight = 0,
    busy = false,
    frame = 0;
  function cloth(g, list, x, y, w, h) {
    const sx = w / 28;
    list.forEach((row, r) => {
      const yy = y + r * h;
      g.fillStyle = row.yarn;
      g.fillRect(x, yy, w, h);
      for (let i = 0; i < 28; i++) {
        const xx = x + i * sx;
        if (row.over[i]) {
          g.fillStyle = warp[i % 4];
          g.fillRect(xx + 1, yy, sx - 2, h + 0.3);
          g.fillStyle = "#ffffff55";
          g.fillRect(xx + sx * 0.3, yy, 1.3, h);
        } else {
          g.fillStyle = "#ffffff44";
          g.fillRect(xx, yy + 1, sx, 1.3);
          g.fillStyle = "#402e3c44";
          g.fillRect(xx, yy + h - 2, sx, 1);
        }
      }
    });
  }
  function draw() {
    rect(0, 0, 800, 490, "#50323c");
    for (let x = 0; x < 800; x += 28) {
      line(x, 0, x + 130, 490, "#553540");
    }
    const left = 148,
      top = 113,
      span = 504,
      sx = 18;
    for (const x of [83, 680]) {
      rect(x, 70, 37, 344, "#b5794d");
      rect(x + 4, 70, 7, 344, "#e2a873");
      circle(x + 18, 90, 5, "#5c3940");
      circle(x + 18, 394, 5, "#5c3940");
    }
    for (const y of [83, 382]) {
      rect(99, y, 607, 20, "#a36b4c");
      rect(99, y, 607, 4, "#e5ad78");
    }
    for (let i = 0; i < 28; i++) {
      const x = left + (i + 0.5) * sx,
        raised = mask & (1 << Heddle.shaft(i, by("thread").value));
      line(x, 101, x, top + 74, warp[i % 4], 3);
      const deflect = raised ? -11 : 13;
      line(x, top + 45, x + deflect * 0.33, top + 82 + deflect, warp[i % 4], 3);
      line(
        x + deflect * 0.33,
        top + 82 + deflect,
        x,
        top + 118,
        warp[i % 4],
        3,
      );
      line(x, top + 118, x, 384, warp[i % 4], 2);
    }
    const visible = rows.slice(-18);
    cloth(ctx, visible, left, 382 - visible.length * 9, span, 9);
    let shuttle = fromLeft ? 110 : 690;
    if (busy) shuttle = fromLeft ? 110 + 580 * flight : 690 - 580 * flight;
    const sy = 188;
    poly(
      [
        [shuttle - 45, sy],
        [shuttle - 23, sy - 10],
        [shuttle + 20, sy - 10],
        [shuttle + 45, sy],
        [shuttle + 23, sy + 10],
        [shuttle - 22, sy + 10],
      ],
      "#d29a6a",
      "#492d32",
      2,
    );
    rect(shuttle - 17, sy - 5, 34, 10, by("yarn").value);
    for (let n = -14; n <= 14; n += 4)
      line(shuttle + n, sy - 4, shuttle + n + 1, sy + 4, "#fff4c977");
    if (busy)
      line(
        fromLeft ? left : left + span,
        sy + 6,
        shuttle,
        sy + 6,
        by("yarn").value,
        4,
      );
    label("SHAFT DRAW", 32, 41, "#f1d6b1");
    label(rows.length + " PICKS", 768, 41, "#f1d6b1", 15, "right");
    for (let i = 0; i < 4; i++) {
      const x = 245 + i * 80,
        y = mask & (1 << i) ? 429 : 449;
      line(x, 434, x, y, "#ceb293", 6);
      circle(x, y, 16, mask & (1 << i) ? "#e9b65e" : "#897275", "#f4d8b8", 2);
      label(String(i + 1), x, y + 5, "#4f3237", 16, "center");
      by("s" + i).setAttribute(
        "aria-pressed",
        String(Boolean(mask & (1 << i))),
      );
    }
  }
  function toggle(i) {
    mask ^= 1 << i;
    draw();
  }
  function stop() {
    cancelAnimationFrame(frame);
    busy = false;
    by("throw").disabled = false;
  }
  function send() {
    if (busy) return;
    if (rows.length >= 160) {
      announce("The beam holds 160 picks. Save the cloth or unpick a row.");
      return;
    }
    const draft = Heddle.pick(mask, by("thread").value, by("yarn").value),
      tick = Studio.frameClock(480);
    Studio.showScene(surface);
    busy = true;
    by("throw").disabled = true;
    function move(now) {
      flight = tick(now);
      if (flight === 1) {
        rows.push(draft);
        fromLeft = !fromLeft;
        stop();
        announce(
          "Pick " +
            rows.length +
            " woven. The shuttle is on the " +
            (fromLeft ? "left." : "right."),
        );
      }
      draw();
      if (busy) frame = requestAnimationFrame(move);
    }
    frame = requestAnimationFrame(move);
  }
  function reset() {
    stop();
    rows = Heddle.example();
    mask = 3;
    fromLeft = true;
    by("thread").value = "point";
    by("yarn").value = "#bf4358";
    draw();
    announce("Fifteen-pick point twill on the beam.");
  }
  for (let i = 0; i < 4; i++) action("s" + i, () => toggle(i));
  Arts.gesture(
    (x, y) => {
      if (y > 400 && x >= 205 && x <= 525)
        toggle(Math.min(3, Math.floor((x - 205) / 80)));
      else if (y > 142 && y < 218) send();
    },
    () => {},
  );
  Arts.key((k) => {
    if (/^[1-4]$/.test(k)) {
      toggle(+k - 1);
      return true;
    }
    if (k === " ") {
      send();
      return true;
    }
  });
  Arts.input("thread", draw);
  Arts.input("yarn", draw);
  action("throw", send);
  action("unpick", () => {
    stop();
    if (rows.length) {
      rows.pop();
      fromLeft = !fromLeft;
    }
    draw();
    announce(
      rows.length + (rows.length === 1 ? " pick remains." : " picks remain."),
    );
  });
  action("clear", () => {
    stop();
    rows = [];
    fromLeft = true;
    draw();
    announce("Bare warp ready.");
  });
  action("reset", reset);
  action("save", () => {
    if (!rows.length) {
      announce("Weave a pick before saving.");
      return;
    }
    const c = document.createElement("canvas");
    c.width = 532;
    c.height = rows.length * 15 + 28;
    const g = c.getContext("2d");
    g.fillStyle = "#50323c";
    g.fillRect(0, 0, c.width, c.height);
    cloth(g, rows, 14, 14, 504, 15);
    Studio.png(c, "woven-cloth.png");
  });
  reset();
})();
