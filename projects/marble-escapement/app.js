const $ = (id) => document.getElementById(id);
function download(blob, name) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function position(event, svg) {
  const p = new DOMPoint(event.clientX, event.clientY);
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
const stage = $("exhibit");
let plan = demo(),
  selectedRail = 0,
  selectedBell = 0,
  result = null,
  frame = 0,
  playing = false,
  start = 0,
  lastSound = -1,
  ctx,
  soundOn = false,
  drag;
for (const n of Object.keys(notes)) $("note").add(new Option(n, n));
function invalidate() {
  playing = false;
  result = null;
  frame = 0;
  lastSound = -1;
}
function populate(id, items, index, name) {
  const select = $(id);
  select.replaceChildren();
  items.forEach((v, i) => select.add(new Option(name + " " + (i + 1), i)));
  select.selectedIndex = index;
}
function controls() {
  populate("rail", plan.rails, selectedRail, "Rail");
  populate("bell", plan.bells, selectedBell, "Bell");
  const r = plan.rails[selectedRail],
    b = plan.bells[selectedBell];
  ["ax", "ay", "bx", "by"].forEach((id, i) => {
    $(id).value = r ? r[i] : "";
    $(id).disabled = !r;
  });
  ["cx", "cy", "note"].forEach((id, i) => {
    $(id).value = b ? b[i] : "";
    $(id).disabled = !b;
  });
  $("fit").disabled = $("removeRail").disabled = !r;
  $("hang").disabled = $("removeBell").disabled = !b;
  $("origin").value = plan.origin;
  $("xread").textContent = plan.origin + " units";
  draw();
}
function draw() {
  let art =
    '<defs><linearGradient id="wood" x2="0.4" y2="1"><stop stop-color="#503828"/><stop offset="1" stop-color="#372820"/></linearGradient><pattern id="pegs" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 0h32" stroke="#ad805c" opacity=".18"/><circle cx="16" cy="16" r="1.8" fill="#211e19"/><circle cx="16" cy="17" r=".65" fill="#b08a5e"/></pattern><linearGradient id="metal" x2="0.8" y2="1"><stop stop-color="#f8dfa1"/><stop offset=".48" stop-color="#c88a3a"/><stop offset="1" stop-color="#8f552a"/></linearGradient><radialGradient id="ball" cx=".28" cy=".25"><stop stop-color="#fff5da"/><stop offset=".35" stop-color="#f5a46f"/><stop offset="1" stop-color="#a43d31"/></radialGradient></defs><rect width="640" height="360" fill="url(#wood)"/><rect width="640" height="360" fill="url(#pegs)"/>';
  for (const x of [10, 630])
    for (const y of [10, 350])
      art +=
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="4" fill="#b79561"/><path d="M' +
        (x - 2) +
        " " +
        (y + 2) +
        'l4-4" stroke="#48351f"/>';
  art +=
    '<path d="M' +
    (plan.origin - 10) +
    ' 0v9l6 10h8l6-10V0" fill="#aa9677" stroke="#e1d3bb"/>';
  plan.rails.forEach(([ax, ay, bx, by], i) => {
    art +=
      '<path d="M' +
      ax +
      " " +
      (ay + 4) +
      "L" +
      bx +
      " " +
      (by + 4) +
      '" stroke="#1b1916" opacity=".6" stroke-width="8"/><path d="M' +
      ax +
      " " +
      ay +
      "L" +
      bx +
      " " +
      by +
      '" stroke="url(#metal)" stroke-width="7" stroke-linecap="round"/>';
    for (const [x, y, j] of [
      [ax, ay, 0],
      [bx, by, 1],
    ])
      art +=
        '<g data-rail="' +
        i +
        '" data-end="' +
        j +
        '"><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="12" fill="transparent"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="4.3" fill="' +
        (selectedRail === i ? "#fbdfa1" : "#be9858") +
        '" stroke="#513e2c"/></g>';
  });
  const hits = result ? result.hits.filter((h) => h.step <= frame) : [];
  plan.bells.forEach(([x, y, n], i) => {
    const hit = hits.some((h) => h.i === i);
    art +=
      '<g data-bell="' +
      i +
      '" transform="translate(' +
      x +
      " " +
      y +
      ')"><title>Bell ' +
      (i + 1) +
      " · " +
      n +
      '</title><path d="M0-29v13" stroke="#ccaa78" stroke-width="1.5"/><circle cy="-29" r="2" fill="#b99c6b"/><path d="M-11 3c4-3 3-9 5-13q6-9 12 0c2 4 1 8 6 13z" fill="' +
      (hit ? "#fff1a8" : "url(#metal)") +
      '" stroke="#edcd8c"/><circle cy="6" r="2.5" fill="#f3d09a"/><text x="15" y="-8" font-size="10" fill="#f1d7ad">' +
      n +
      '</text><rect x="-15" y="-29" width="30" height="39" fill="transparent"/></g>';
  });
  if (result) {
    const path = result.points
      .slice(0, frame + 1)
      .filter((_, i) => i % 3 === 0);
    art +=
      '<polyline points="' +
      path.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ") +
      '" fill="none" stroke="#8bd3c4" stroke-width="1.8" stroke-dasharray="3 3"/>';
  }
  const [x, y] = result
    ? result.points[Math.min(frame, result.points.length - 1)]
    : [plan.origin, 17];
  art +=
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="5.6" fill="url(#ball)" stroke="#ffcc9b"/>';
  stage.innerHTML = art;
  $("result").textContent = !result
    ? "Ready to drop"
    : (playing ? "Falling" : result.end) +
      " · " +
      (hits.length ? hits.map((h) => h.note).join(" → ") : "no bells");
}
function ring(note) {
  if (!soundOn || !ctx) return;
  const now = ctx.currentTime;
  for (const [ratio, amp] of [
    [1, 0.19],
    [2.65, 0.04],
  ]) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.frequency.value = notes[note] * ratio;
    gain.gain.setValueAtTime(amp, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.67);
  }
}
let animation;
function fall(instant) {
  cancelAnimationFrame(animation);
  result = simulate(plan);
  lastSound = -1;
  if (instant) {
    playing = false;
    frame = result.points.length - 1;
    draw();
    return;
  }
  if (soundOn) {
    ctx ||= new AudioContext();
    ctx.resume().catch(() => {});
  }
  playing = true;
  start = null;
  Studio.showScene($("exhibit"));
  frame = 0;
  function tick(now) {
    if (!playing) return;
    start ??= now;
    frame = Math.min(
      result.points.length - 1,
      Math.floor((now - start) * 0.12),
    );
    for (const hit of result.hits)
      if (hit.step > lastSound && hit.step <= frame) ring(hit.note);
    lastSound = frame;
    if (frame >= result.points.length - 1) playing = false;
    draw();
    if (playing) animation = requestAnimationFrame(tick);
  }
  draw();
  animation = requestAnimationFrame(tick);
}
$("drop").onclick = () => fall(false);
$("finish").onclick = () => fall(true);
$("mute").onclick = () => {
  soundOn = !soundOn;
  $("mute").setAttribute("aria-pressed", String(soundOn));
  $("mute").textContent = soundOn ? "Sound on" : "Sound off";
};
function change(text) {
  invalidate();
  controls();
  $("status").textContent = text;
}
$("rail").onchange = (e) => {
  selectedRail = +e.target.value;
  controls();
};
$("bell").onchange = (e) => {
  selectedBell = +e.target.value;
  controls();
};
$("fit").onclick = () => {
  const r = ["ax", "ay", "bx", "by"].map((id) => $(id).valueAsNumber);
  if (!railOK(r)) {
    $("status").textContent =
      "Rails need left-to-right endpoints at least 18 units apart, with X in 8–632 and Y in 36–340.";
    return;
  }
  plan.rails[selectedRail] = r;
  change("Rail fitted.");
};
$("hang").onclick = () => {
  const b = [$("cx").valueAsNumber, $("cy").valueAsNumber, $("note").value];
  if (!bellOK(b)) {
    $("status").textContent = "Choose a bell position inside the cabinet.";
    return;
  }
  plan.bells[selectedBell] = b;
  change("Bell fitted.");
};
$("newRail").onclick = () => {
  if (plan.rails.length >= 16) {
    $("status").textContent = "The rack holds sixteen rails.";
    return;
  }
  plan.rails.push([220, 95, 330, 125]);
  selectedRail = plan.rails.length - 1;
  change("New rail ready to position.");
};
$("removeRail").onclick = () => {
  plan.rails.splice(selectedRail, 1);
  selectedRail = Math.max(0, selectedRail - 1);
  change("Rail removed.");
};
$("newBell").onclick = () => {
  if (plan.bells.length >= 12) {
    $("status").textContent = "The rack holds twelve bells.";
    return;
  }
  plan.bells.push([420, 90, "A4"]);
  selectedBell = plan.bells.length - 1;
  change("Bell added.");
};
$("removeBell").onclick = () => {
  plan.bells.splice(selectedBell, 1);
  selectedBell = Math.max(0, selectedBell - 1);
  change("Bell removed.");
};
$("origin").oninput = (e) => {
  plan.origin = +e.target.value;
  change("Release position moved.");
};
stage.onpointerdown = (e) => {
  const rail = e.target.closest("[data-rail]"),
    bell = e.target.closest("[data-bell]");
  if (!rail && !bell) return;
  drag = rail
    ? { rail: +rail.dataset.rail, end: +rail.dataset.end }
    : { bell: +bell.dataset.bell };
  if (rail) selectedRail = drag.rail;
  else selectedBell = drag.bell;
  invalidate();
  stage.setPointerCapture(e.pointerId);
  controls();
};
stage.onpointermove = (e) => {
  if (!drag) return;
  const p = position(e, stage),
    x = Math.round(p.x),
    y = Math.round(p.y);
  if ("rail" in drag) {
    const r = [...plan.rails[drag.rail]];
    r[drag.end * 2] = x;
    r[drag.end * 2 + 1] = y;
    if (railOK(r)) plan.rails[drag.rail] = r;
  } else {
    const b = [x, y, plan.bells[drag.bell][2]];
    if (bellOK(b)) plan.bells[drag.bell] = b;
  }
  controls();
};
stage.onlostpointercapture = () => {
  drag = null;
};
$("save").onclick = () => {
  fall(true);
  const copy = stage.cloneNode(true);
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  download(
    new Blob([new XMLSerializer().serializeToString(copy)], {
      type: "image/svg+xml",
    }),
    "marble-trajectory.svg",
  );
};
$("reset").onclick = () => {
  plan = demo();
  selectedRail = selectedBell = 0;
  change("Original music box restored.");
};
controls();
