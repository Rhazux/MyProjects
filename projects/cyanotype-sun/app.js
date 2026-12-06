const $ = Studio.el;
const sheet = $("surface"),
  ctx = sheet.getContext("2d"),
  mask = document.createElement("canvas");
mask.width = sheet.width;
mask.height = sheet.height;
const cover = mask.getContext("2d", { willReadFrequently: true }),
  labels = { fern: "Fern", fan: "Fan leaf", flower: "Cosmos" };
let specimens = [],
  selected = 0,
  dose,
  total = 0,
  rinsed = false,
  drag = null;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function stem(g, x, y, xx, yy, width) {
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + (xx - x) * 0.35, y + (yy - y) * 0.57, xx, yy);
  g.stroke();
}
function blade(g, x, y, tx, ty, wide) {
  const dx = tx - x,
    dy = ty - y,
    len = Math.hypot(dx, dy),
    nx = (-dy / len) * wide,
    ny = (dx / len) * wide;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo((x + tx) / 2 + nx, (y + ty) / 2 + ny, tx, ty);
  g.quadraticCurveTo((x + tx) / 2 - nx, (y + ty) / 2 - ny, x, y);
  g.fill();
}
function botanical(g, p, opaque) {
  g.save();
  g.translate(p.x, p.y);
  g.rotate((p.angle * Math.PI) / 180);
  g.fillStyle = g.strokeStyle = opaque ? "#263f2e" : "#334a39";
  if (p.type === "fern") {
    stem(g, 0, 142, 0, -140, 3);
    for (let i = 0; i < 15; i++) {
      const y = 95 - i * 15,
        span = 60 * Math.sin(((i + 2) / 18) * Math.PI) + 8;
      for (const side of [-1, 1]) {
        stem(g, 0, y, side * span, y - 31, 1.3);
        for (let j = 1; j <= 7; j++) {
          const t = j / 8,
            x = side * span * t,
            yy = y - 31 * t;
          blade(g, x, yy, x + side * (14 - 6 * t), yy - 16 + 7 * t, 3);
          blade(g, x, yy, x + side * (12 - 4 * t), yy + 4, 2.4);
        }
      }
    }
  } else if (p.type === "fan") {
    stem(g, -12, 110, 0, 0, 3.8);
    for (let i = -21; i <= 21; i++) {
      const a = (i / 21) * 1.1,
        r =
          104 -
          Math.abs(i) * 0.42 +
          Math.sin(i * 1.7) * 3 -
          (Math.abs(i) < 3 ? 10 : 0);
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, r, -Math.PI / 2 + a - 0.024, -Math.PI / 2 + a + 0.026);
      g.fill();
    }
  } else {
    stem(g, 6, 104, 0, 0, 3);
    blade(g, 4, 70, 43, 21, 10);
    blade(g, 2, 47, -28, 13, 6);
    for (let i = 0; i < 10; i++) {
      g.save();
      g.rotate((i * Math.PI) / 5);
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(-22, -29, -14, -56, 0, -54);
      g.bezierCurveTo(16, -59, 22, -23, 0, 0);
      g.fill();
      g.restore();
    }
    g.beginPath();
    g.arc(0, 0, 9, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
function image() {
  const data = ctx.createImageData(sheet.width, sheet.height);
  const base = [205, 199, 147],
    lut = Array.from({ length: 256 }, (_, i) => SunPrint.tone(i / 8));
  for (let i = 0; i < dose.length; i++) {
    const c = rinsed ? lut[Math.min(255, Math.round(dose[i] * 8))] : base,
      grit = (((i * 19 + Math.floor(i / 600) * 7) % 17) - 8) * 0.55;
    const dark = rinsed ? 0 : Math.min(dose[i] * 2.2, 46);
    for (let k = 0; k < 3; k++) data.data[4 * i + k] = c[k] + grit - dark;
    data.data[4 * i + 3] = 255;
  }
  ctx.putImageData(data, 0, 0);
}
function draw() {
  image();
  if (!rinsed) {
    specimens.forEach((s, i) => {
      botanical(ctx, s, false);
      if (i === selected) {
        ctx.save();
        ctx.strokeStyle = "#fff9d8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });
  }
  $("piece").replaceChildren(
    ...specimens.map((s, i) => new Option(labels[s.type] + " " + (i + 1), i)),
  );
  $("piece").value = selected;
  const p = specimens[selected];
  for (const key of ["x", "y", "angle"]) {
    $(key).disabled = !p;
    if (p) $(key).value = p[key];
  }
  $("remove").disabled = !p;
  $("arrange").disabled = $("sun").disabled = rinsed;
  $("wash").disabled = total === 0;
  $("save").disabled = !rinsed;
  $("reading").textContent =
    total +
    " s cumulative exposure · " +
    (rinsed ? "washed print" : specimens.length + " specimens");
}
function reset() {
  specimens = SunPrint.example();
  selected = 0;
  total = 0;
  rinsed = false;
  dose = new Float32Array(sheet.width * sheet.height);
  draw();
  Studio.status("Fresh sheet on the contact board.");
}
for (const type of Object.keys(labels))
  $(type).onclick = () => {
    if (specimens.length >= 12) {
      Studio.status("Lift a specimen before adding a thirteenth.");
      return;
    }
    specimens.push({ type, x: 300, y: 210, angle: 0 });
    selected = specimens.length - 1;
    draw();
  };
$("piece").onchange = () => {
  selected = +$("piece").value;
  draw();
};
for (const key of ["x", "y", "angle"])
  $(key).oninput = () => {
    if (specimens[selected]) specimens[selected][key] = +$(key).value;
    draw();
  };
$("remove").onclick = () => {
  specimens.splice(selected, 1);
  selected = Math.max(0, Math.min(selected, specimens.length - 1));
  draw();
};
function pos(e) {
  const r = sheet.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * 600) / r.width,
    y: ((e.clientY - r.top) * 420) / r.height,
  };
}
sheet.onpointerdown = (e) => {
  if (rinsed || !specimens.length) return;
  const p = pos(e);
  let nearest = Infinity;
  specimens.forEach((s, i) => {
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < nearest) {
      nearest = d;
      selected = i;
    }
  });
  if (nearest > 128) return;
  drag = { dx: specimens[selected].x - p.x, dy: specimens[selected].y - p.y };
  sheet.setPointerCapture(e.pointerId);
  draw();
};
sheet.onpointermove = (e) => {
  if (!drag) return;
  const p = pos(e),
    s = specimens[selected];
  s.x = Math.round(clamp(p.x + drag.dx, 0, 600));
  s.y = Math.round(clamp(p.y + drag.dy, 0, 420));
  draw();
};
sheet.onpointercancel = sheet.onpointerup = () => {
  drag = null;
};
$("dose").oninput = () => {
  $("seconds").textContent = $("dose").value + " s";
};
$("dose").oninput();
$("expose").onclick = () => {
  const seconds = +$("dose").value;
  if (total + seconds > 60) {
    Studio.status(
      "This sheet has a 60-second limit. Reduce the dose or rinse now.",
    );
    return;
  }
  cover.clearRect(0, 0, 600, 420);
  specimens.forEach((s) => botanical(cover, s, true));
  SunPrint.accumulate(dose, cover.getImageData(0, 0, 600, 420).data, seconds);
  total += seconds;
  draw();
  Studio.status(
    "Exposure recorded. Move a specimen to double-expose the sheet.",
  );
};
$("wash").onclick = () => {
  rinsed = true;
  draw();
  Studio.status("The print is fixed. Save it or start with a fresh sheet.");
};
$("save").onclick = () => Studio.png(sheet, "cyanotype-sun-contact-print.png");
$("reset").onclick = reset;
reset();
