"use strict";
const Plate = (() => {
  const { by, rect, label, clamp } = Arts;
  function frame(bg, name, detail, ink) {
    rect(0, 0, 800, 490, bg);
    label(name, 26, 34, ink, 16);
    label(detail, 774, 34, ink, 13, "right");
  }
  function pencil(tool, change) {
    let p = [400, 245],
      drawing = false;
    const pad = document.createElement("div");
    const cursor = document.createElement("span");
    pad.className = "drawing-pad";
    cursor.className = "drawing-cursor";
    cursor.hidden = true;
    cursor.setAttribute("aria-hidden", "true");
    Arts.surface.before(pad);
    pad.append(Arts.surface, cursor);
    let usingKeys = false;
    Arts.surface.addEventListener("blur", () => {
      cursor.hidden = true;
    });
    Arts.surface.addEventListener("focus", () => {
      if (usingKeys) marker();
    });
    Arts.gesture(
      (x, y) => {
        usingKeys = false;
        cursor.hidden = true;
        drawing = true;
        p = [x, y];
        tool.start(x, y);
        change();
      },
      (x, y) => {
        if (drawing) {
          p = [x, y];
          tool.move(x, y);
          change();
        }
      },
      (x, y) => {
        if (drawing) {
          drawing = false;
          tool.end(x, y);
          change();
        }
      },
    );
    Arts.key((k, e) => {
      const d = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      }[k];
      if (d) {
        p = [
          clamp(p[0] + d[0] * (e.shiftKey ? 30 : 8), 20, 780),
          clamp(p[1] + d[1] * (e.shiftKey ? 30 : 8), 54, 454),
        ];
        if (drawing) tool.move(...p);
        change();
        marker();
        return true;
      }
      if (k === " " || k === "Enter") {
        drawing = !drawing;
        if (drawing) tool.start(...p);
        else tool.end(...p);
        change();
        marker();
        return true;
      }
      return false;
    });
    function marker() {
      usingKeys = true;
      cursor.style.left = (p[0] / Arts.W) * 100 + "%";
      cursor.style.top = (p[1] / Arts.H) * 100 + "%";
      cursor.hidden = false;
    }
  }
  function wav(samples, rate = 16000) {
    const bytes = new Uint8Array(44 + samples.length * 2),
      view = new DataView(bytes.buffer);
    const tag = (i, s) => {
      for (let k = 0; k < s.length; k++) bytes[i + k] = s.charCodeAt(k);
    };
    tag(0, "RIFF");
    view.setUint32(4, bytes.length - 8, true);
    tag(8, "WAVE");
    tag(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    tag(36, "data");
    view.setUint32(40, samples.length * 2, true);
    samples.forEach((v, i) =>
      view.setInt16(44 + i * 2, Math.round(clamp(v, -1, 1) * 32767), true),
    );
    return bytes;
  }
  function player() {
    let context = null,
      source = null,
      frameId = 0,
      ticket = 0;
    function stop() {
      ticket++;
      cancelAnimationFrame(frameId);
      if (source) {
        source.onended = null;
        try {
          source.stop();
        } catch {}
        source.disconnect();
        source = null;
      }
    }
    async function play(samples, rate, draw, finished) {
      stop();
      const key = ticket;
      let audioStart = null;
      Studio.showScene(Arts.surface);
      try {
        context ??= new AudioContext();
        await context.resume();
        if (key !== ticket) return;
        const b = context.createBuffer(1, samples.length, rate);
        b.copyToChannel(samples, 0);
        source = context.createBufferSource();
        source.buffer = b;
        source.connect(context.destination);
        audioStart = context.currentTime;
        source.start(audioStart);
      } catch {
        if (key !== ticket) return;
      }
      const fallback = performance.now(),
        duration = samples.length / rate;
      function frame(t) {
        if (key !== ticket) return;
        const elapsed =
          audioStart === null
            ? (t - fallback) / 1000
            : context.currentTime - audioStart;
        const f = clamp(elapsed / duration, 0, 1);
        draw(f);
        if (f < 1) frameId = requestAnimationFrame(frame);
        else {
          stop();
          finished();
        }
      }
      frameId = requestAnimationFrame(frame);
    }
    return { play, stop };
  }
  function range(id, handler, format = String) {
    const node = by(id);
    function sync() {
      by(id + "Out").value = format(+node.value);
      handler(+node.value);
    }
    node.oninput = sync;
    return sync;
  }
  function saveRegion(name, x, y, width, height) {
    const image = document.createElement("canvas");
    image.width = width;
    image.height = height;
    image
      .getContext("2d")
      .drawImage(Arts.surface, x, y, width, height, 0, 0, width, height);
    Studio.png(image, name + ".png");
  }
  return { frame, pencil, wav, player, range, saveRegion };
})();
