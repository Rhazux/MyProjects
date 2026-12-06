const $ = Studio.el;
const stage = $("stage");
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
function at(event) {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    stage.getScreenCTM().inverse(),
  );
  return { x: clamp(point.x, 0, 800), y: clamp(point.y, 0, 440) };
}
function bind(id, fn) {
  $(id).addEventListener("click", fn);
}

let frames,
  pose,
  selected,
  limb = "armL",
  playing = false,
  stamp = 0,
  frame = 0,
  dirty = false,
  drag = null;
const names = {
  armL: "Left paw",
  armR: "Right paw",
  legL: "Left foot",
  legR: "Right foot",
};
const copy = (p) => ({
  armL: [...p.armL],
  armR: [...p.armR],
  legL: [...p.legL],
  legR: [...p.legR],
  ear: p.ear,
});
const silhouette = "#3b3035",
  joint = "#a87f57";
function rod(p, id, handles) {
  const [a, b, c] = Shadow.joints(id, p[id]),
    leg = id.startsWith("leg");
  const points = [a, b, c]
    .map((q) => q.x.toFixed(2) + " " + q.y.toFixed(2))
    .join(" L");
  const withPins = [a, b]
    .map(
      (q) =>
        '<circle cx="' +
        q.x +
        '" cy="' +
        q.y +
        '" r="3" fill="' +
        joint +
        '"/>',
    )
    .join("");
  const direction = (Math.atan2(c.y - b.y, c.x - b.x) * 180) / Math.PI;
  return (
    '<path d="M' +
    points +
    '" stroke="' +
    silhouette +
    '" stroke-width="' +
    (leg ? 19 : 14) +
    '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
    '<ellipse cx="' +
    (c.x + 4) +
    '" cy="' +
    c.y +
    '" rx="' +
    (leg ? 18 : 12) +
    '" ry="' +
    (leg ? 7 : 8) +
    '" transform="rotate(' +
    (leg ? 0 : direction) +
    " " +
    c.x +
    " " +
    c.y +
    ')" fill="' +
    silhouette +
    '"/>' +
    withPins +
    (handles
      ? '<path d="M' +
        c.x +
        " " +
        c.y +
        "l" +
        (id.endsWith("L") ? -95 : 95) +
        ' 185" stroke="#675543" opacity=".53" stroke-width="2"/><circle cx="' +
        c.x +
        '" cy="' +
        c.y +
        '" r="12" fill="none" stroke="' +
        (id === limb ? "#ca753b" : "#876b49") +
        '" stroke-dasharray="3 3"/><circle data-joint="' +
        id +
        '" cx="' +
        c.x +
        '" cy="' +
        c.y +
        '" r="24" fill="transparent"/>'
      : "")
  );
}
function bunny(p, handles) {
  return (
    "<g>" +
    rod(p, "legL", handles) +
    rod(p, "legR", handles) +
    '<path d="M375 207Q395 188 420 203Q435 216 430 243L439 273Q445 293 417 300Q390 309 367 289Q356 274 369 252Z" fill="' +
    silhouette +
    '"/><circle cx="364" cy="271" r="13" fill="' +
    silhouette +
    '"/>' +
    '<g transform="rotate(' +
    p.ear +
    ' 400 164)" fill="' +
    silhouette +
    '"><path d="M380 172Q342 108 354 79Q369 72 385 124L397 163Z"/><path d="M395 165Q402 82 424 70Q437 72 427 102L413 167Z"/></g>' +
    '<path d="M368 171Q378 143 403 146Q429 147 437 170L451 183Q452 190 437 194Q424 214 397 208Q372 207 368 187Z" fill="' +
    silhouette +
    '"/><circle cx="416" cy="172" r="3.3" fill="#ead09b"/><path d="M437 189l22 4m-23-1l20 8" stroke="' +
    silhouette +
    '" stroke-width="2"/>' +
    rod(p, "armL", handles) +
    rod(p, "armR", handles) +
    "</g>"
  );
}
const curtain = (flip) =>
  '<g transform="' +
  (flip ? "translate(800 0) scale(-1 1)" : "") +
  '"><path d="M0 0h215q-32 89-94 121q-11 60-50 86-24 96-18 167H0Z" fill="#654049"/><path d="M17 0q20 107 63 178M49 0q11 87 49 139m-23-139q14 76 41 117m-13-117q17 58 37 96" stroke="#88515b" opacity=".7" stroke-width="6" fill="none"/><path d="M49 191l33 9m-29-2l25 9" stroke="#ca9665" stroke-width="5"/></g>';
const back =
  '<defs><radialGradient id="lamp"><stop stop-color="#ffebae"/><stop offset=".64" stop-color="#eecb91"/><stop offset="1" stop-color="#b88e71"/></radialGradient><pattern id="scrim" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 2h4" stroke="#9e7654" opacity=".08"/></pattern></defs><rect width="800" height="440" fill="url(#lamp)"/><rect width="800" height="440" fill="url(#scrim)"/><ellipse cx="400" cy="392" rx="136" ry="8" fill="#ac835f" opacity=".35"/>' +
  curtain(false) +
  curtain(true) +
  '<path d="M0 403q95-9 206 0t194 0t194 0t206 0v37H0Z" fill="#5b4041"/><path d="M0 412q95-9 206 0t194 0t194 0t206 0" fill="none" stroke="#ac7d63" stroke-width="3"/>';
function draw(p = pose) {
  stage.innerHTML = back + bunny(p, !playing);
  $("upper").value = pose[limb][0];
  $("lower").value = pose[limb][1];
  $("ear").value = pose.ear;
  $("first").value = pose[limb][0] + "°";
  $("second").value = pose[limb][1] + "°";
  $("earOut").value = pose.ear + "°";
  $("readout").value = frames.length + " / 12 poses";
  $("detail").textContent = playing
    ? "On stage"
    : (dirty ? "Unpinned gesture" : "Pose " + (selected + 1)) +
      " · " +
      names[limb];
  $("play").textContent = playing ? "Stop performance" : "Perform loop";
  $("add").disabled = playing || frames.length >= 12;
  $("delete").disabled = playing || frames.length <= 1;
  $("replace").disabled = playing;
  for (const id of ["upper", "lower", "ear", "duration", "limb"])
    $(id).disabled = playing;
}
function reel() {
  const bar = $("reel");
  bar.replaceChildren();
  frames.forEach((f, i) => {
    const b = document.createElement("button");
    b.textContent = "Pose " + (i + 1);
    b.setAttribute("aria-pressed", i === selected);
    b.onclick = () => load(i);
    bar.append(b);
  });
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
}
function load(i) {
  stop();
  selected = i;
  pose = copy(frames[i]);
  dirty = false;
  reel();
  draw();
}
function reset() {
  stop();
  frames = Shadow.poses.map(copy);
  limb = "armL";
  $("limb").value = limb;
  $("duration").value = "800";
  load(0);
  Studio.status("Drag a paw or foot by its ring, or adjust the hinges.");
}
$("limb").onchange = () => {
  limb = $("limb").value;
  draw();
};
for (const id of ["upper", "lower", "ear"])
  $(id).oninput = () => {
    if (id === "ear") pose.ear = +$("ear").value;
    else pose[limb][id === "upper" ? 0 : 1] = +$(id).value;
    dirty = true;
    draw();
  };
stage.onpointerdown = (e) => {
  if (playing) return;
  const q = at(e);
  let nearest = Infinity;
  drag = null;
  for (const id of Object.keys(Shadow.rigs)) {
    const tip = Shadow.joints(id, pose[id])[2],
      dist = Math.hypot(q.x - tip.x, q.y - tip.y);
    if (dist < 32 && dist < nearest) {
      nearest = dist;
      drag = id;
    }
  }
  if (drag) {
    limb = drag;
    $("limb").value = limb;
    stage.setPointerCapture(e.pointerId);
    draw();
  }
};
stage.onpointermove = (e) => {
  if (!drag) return;
  pose[drag] = Shadow.solve(drag, at(e), Math.sign(pose[drag][1]));
  dirty = true;
  draw();
};
stage.onpointerup = stage.onpointercancel = () => {
  drag = null;
};
bind("add", () => {
  if (frames.length >= 12) return;
  frames.splice(selected + 1, 0, copy(pose));
  load(selected + 1);
  Studio.status("Gesture added to the reel.");
});
bind("replace", () => {
  frames[selected] = copy(pose);
  load(selected);
  Studio.status("Selected pose updated.");
});
bind("delete", () => {
  if (frames.length <= 1) return;
  frames.splice(selected, 1);
  load(Math.min(selected, frames.length - 1));
});
bind("play", () => {
  if (playing) {
    stop();
    draw();
    return;
  }
  playing = true;
  Studio.showScene(stage);
  stamp = null;
  function animate(t) {
    if (!playing) return;
    stamp ??= t;
    draw(Shadow.sample(frames, (t - stamp) / +$("duration").value));
    frame = requestAnimationFrame(animate);
  }
  draw();
  frame = requestAnimationFrame(animate);
});
bind("export", () => {
  const beat = +$("duration").value,
    sub = 6,
    n = frames.length * sub,
    time = ((frames.length * beat) / 1000).toFixed(2) + "s";
  const tracks = Array.from({ length: n }, (_, i) => {
    const begin = (i / n).toFixed(6),
      end = ((i + 1) / n).toFixed(6);
    let keys, values;
    if (i === 0) {
      keys = "0;" + end + ";1";
      values = "visible;hidden;hidden";
    } else if (i === n - 1) {
      keys = "0;" + begin + ";1";
      values = "hidden;visible;visible";
    } else {
      keys = "0;" + begin + ";" + end + ";1";
      values = "hidden;visible;hidden;hidden";
    }
    return (
      '<g visibility="' +
      (i ? "hidden" : "visible") +
      '"><animate attributeName="visibility" calcMode="discrete" dur="' +
      time +
      '" repeatCount="indefinite" values="' +
      values +
      '" keyTimes="' +
      keys +
      '"/>' +
      bunny(Shadow.sample(frames, i / sub), false) +
      "</g>"
    );
  }).join("");
  Studio.download(
    "shadow-theatre-performance.svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440"><title>Shadow Theatre performance</title>' +
      back +
      tracks +
      "</svg>",
    "image/svg+xml",
  );
  Studio.status("Exported the pinned reel with six drawings per beat.");
});
bind("reset", reset);
reset();
