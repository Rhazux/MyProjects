const { $, box } = Field,
  ctx = box.getContext("2d"),
  buf = document.createElement("canvas");
buf.width = 240;
buf.height = 140;
const bc = buf.getContext("2d"),
  pixels = bc.createImageData(240, 140),
  distances = [new Float32Array(33600), new Float32Array(33600)];
let sources = [],
  front = 452,
  playing = false,
  drag = false;
function recalc() {
  for (let y = 0; y < 140; y++)
    for (let x = 0; x < 240; x++) {
      const i = y * 240 + x;
      for (let j = 0; j < 2; j++)
        distances[j][i] = Math.hypot(
          x * 3 - sources[j].x,
          y * 3 - sources[j].y,
        );
    }
}
function draw() {
  const phase = (Number($("phase").value) * Math.PI) / 180,
    wave = Number($("wave").value);
  for (let i = 0; i < 33600; i++) {
    const a =
      Model.component(distances[0][i], wave, 0, front) +
      Model.component(distances[1][i], wave, phase, front);
    const crest = Math.max(0, a / 2),
      trough = Math.max(0, -a / 2);
    pixels.data[i * 4] = 23 + 181 * crest + 8 * trough;
    pixels.data[i * 4 + 1] = 81 + 139 * crest - 28 * trough;
    pixels.data[i * 4 + 2] = 92 + 85 * crest - 15 * trough;
    pixels.data[i * 4 + 3] = 255;
  }
  bc.putImageData(pixels, 0, 0);
  ctx.drawImage(buf, 0, 0, 720, 420);
  for (let n = 0; n < 720; n += 24) {
    ctx.fillStyle = "#ece7c199";
    ctx.fillRect(n, 0, 1, n % 96 === 0 ? 10 : 4);
  }
  for (let n = 0; n < 420; n += 24)
    ctx.fillRect(0, n, n % 96 === 0 ? 10 : 4, 1);
  sources.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
    ctx.fillStyle = i ? "#f6c970" : "#ff9b81";
    ctx.fill();
    ctx.strokeStyle = "#132f39";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#162f39";
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.fillText(i ? "B" : "A", p.x, p.y + 5);
  });
  const centre = Model.height(360, 210, sources, wave, phase, front);
  $("measure").textContent =
    "Centre displacement " +
    centre.toFixed(2) +
    " · source spacing " +
    Math.round(
      Math.hypot(sources[0].x - sources[1].x, sources[0].y - sources[1].y),
    ) +
    " px";
  $("waveOut").value = wave + " px";
  $("phaseOut").value = $("phase").value + "°";
  $("freeze").disabled = !playing;
}
function sync() {
  const p = sources[+$("source").value];
  $("x").value = Math.round(p.x / 7.2);
  $("y").value = Math.round(p.y / 4.2);
  $("xOut").value = $("x").value + "%";
  $("yOut").value = $("y").value + "%";
}
function move(x, y) {
  const i = Number($("source").value);
  sources[i] = {
    x: Field.clamp(x, 57.6, 662.4),
    y: Field.clamp(y, 50.4, 369.6),
  };
  recalc();
  sync();
  draw();
}
function pos(e) {
  const r = box.getBoundingClientRect();
  return [
    ((e.clientX - r.left) * 720) / r.width,
    ((e.clientY - r.top) * 420) / r.height,
  ];
}
box.onpointerdown = (e) => {
  drag = true;
  box.setPointerCapture(e.pointerId);
  const [x, y] = pos(e);
  const near = sources.findIndex((p) => Math.hypot(x - p.x, y - p.y) < 22);
  if (near >= 0) $("source").value = near;
  move(x, y);
};
box.onpointermove = (e) => {
  if (drag) move(...pos(e));
};
box.onpointerup = box.onpointercancel = () => {
  drag = false;
};
$("source").onchange = sync;
$("x").oninput = $("y").oninput = () =>
  move(+$("x").value * 7.2, +$("y").value * 4.2);
$("wave").oninput = $("phase").oninput = draw;
$("send").onclick = () => {
  playing = true;
  Field.status("Both wave trains are spreading from their sources.");
  Field.play(
    5600,
    (t) => {
      front = t * 870;
      draw();
    },
    () => {
      playing = false;
      draw();
      Field.status("Wave print held. Launch another train or move an emitter.");
    },
  );
};
$("freeze").onclick = () => {
  Field.stop();
  playing = false;
  draw();
  Field.status("Wave front held.");
};
$("save").onclick = () => Studio.png(box, "ripple-duet-wave-print.png");
function reset() {
  Field.stop();
  playing = false;
  sources = [
    { x: 230.4, y: 210 },
    { x: 489.6, y: 210 },
  ];
  front = 452;
  $("source").value = 0;
  $("wave").value = 60;
  $("phase").value = 0;
  recalc();
  sync();
  draw();
  Field.status("Drag a source on the tray or move it with its sliders.");
}
$("reset").onclick = reset;
reset();
