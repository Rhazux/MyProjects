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
const colors = ["#9be3da", "#edad9c", "#e7d18a", "#bfb0ec"];
const names = ["Alto", "Bell", "Flute", "Pearl"];
let fills = [...initial],
  active = 0,
  ctx,
  voice,
  take,
  armed = false,
  firstMark,
  gesture,
  timer,
  replay;
const example = () =>
  [0, 1, 2, 3, 2].map((n, i) => ({
    glass: n,
    hz: pitch(n, initial[n]),
    start: i * 0.46,
    length: 0.39,
  }));
take = example();
function render() {
  let art =
    '<defs><linearGradient id="room" x2="0.7" y2="1"><stop stop-color="#334c4c"/><stop offset="1" stop-color="#11232b"/></linearGradient><linearGradient id="sheen"><stop stop-color="#8fcbcc" stop-opacity=".32"/><stop offset=".22" stop-color="#fff" stop-opacity=".06"/><stop offset=".6" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#c1d6e5" stop-opacity=".38"/></linearGradient></defs><rect width="760" height="325" fill="url(#room)"/>';
  for (let i = 0; i < 15; i++)
    art +=
      '<path d="M' +
      (i * 75 - 380) +
      " 0l-160 240h32L" +
      (i * 75 - 350) +
      ' 0" fill="#9db6a8" opacity=".045"/>';
  art +=
    '<path d="M0 235h760v90H0z" fill="#514437"/><path d="M0 247h760m-760 16h760m-760 34h760" stroke="#766254" stroke-width="2"/>';
  fills.forEach((v, i) => {
    const x = 101 + 186 * i,
      y = 57 + (i % 2) * 13,
      w = [58, 52, 49, 60][i],
      bottom = y + 127,
      water = bottom - 7 - v * 1.12;
    const bowl =
      "M" +
      (x - w) +
      " " +
      y +
      " C" +
      (x - w - 2) +
      " " +
      (y + 70) +
      " " +
      (x - w + 8) +
      " " +
      bottom +
      " " +
      x +
      " " +
      bottom +
      " S" +
      (x + w + 2) +
      " " +
      (y + 68) +
      " " +
      (x + w) +
      " " +
      y +
      " Z";
    art +=
      '<g data-glass="' +
      i +
      '"><ellipse cx="' +
      x +
      '" cy="249" rx="60" ry="9" fill="#0c1a21" opacity=".48"/><ellipse cx="' +
      x +
      '" cy="242" rx="34" ry="7" fill="url(#sheen)" stroke="#bbcbcb"/><path d="M' +
      x +
      " " +
      bottom +
      'V238" stroke="#b3c9c7" stroke-width="5"/><clipPath id="b' +
      i +
      '"><path d="' +
      bowl +
      '"/></clipPath><path d="' +
      bowl +
      '" fill="url(#sheen)" stroke="#c2d7d4" stroke-width="2"/><g clip-path="url(#b' +
      i +
      ')"><rect x="' +
      (x - w - 2) +
      '" y="' +
      water +
      '" width="' +
      (w * 2 + 4) +
      '" height="130" fill="' +
      colors[i] +
      '" opacity=".52"/><ellipse cx="' +
      x +
      '" cy="' +
      water +
      '" rx="' +
      w +
      '" ry="5" fill="' +
      colors[i] +
      '" opacity=".9"/></g><ellipse cx="' +
      x +
      '" cy="' +
      y +
      '" rx="' +
      w +
      '" ry="8" fill="#9db1ad" fill-opacity=".09" stroke="' +
      (active === i ? colors[i] : "#cad8d0") +
      '" stroke-width="' +
      (active === i ? 4 : 2) +
      '"/><path d="M' +
      (x - w + 9) +
      " " +
      (y + 18) +
      'q0 32 9 57" fill="none" stroke="#fff" opacity=".55" stroke-width="3"/><text x="' +
      x +
      '" y="285" fill="#f3e7d3" text-anchor="middle" font-size="16" letter-spacing="2">' +
      names[i].toUpperCase() +
      '</text><text x="' +
      x +
      '" y="306" fill="#d8dfce" text-anchor="middle" font-size="13">' +
      Math.round(pitch(i, v)) +
      " Hz</text></g>";
  });
  $("exhibit").innerHTML = art;
  $("fill").value = fills[active];
  $("measure").textContent =
    names[active] +
    " · " +
    fills[active] +
    "% · " +
    pitch(active, fills[active]).toFixed(1) +
    " Hz";
  [...$("picker").children].forEach((b, i) =>
    b.setAttribute("aria-pressed", String(i === active)),
  );
  $("score").textContent = take.length
    ? take.map((n) => names[n.glass]).join(" · ")
    : "Your next notes will appear here.";
}
let glowFrame = 0;
function animateRims() {
  cancelAnimationFrame(glowFrame);
  const time = replay?.currentTime ?? 0;
  const sounding = replay
    ? take
        .filter((n) => time >= n.start && time < n.start + n.length)
        .map((n) => n.glass)
    : [];
  if (voice) sounding.push(voice.glass);
  for (const [i, group] of [
    ...$("exhibit").querySelectorAll("[data-glass]"),
  ].entries()) {
    let ring = group.querySelector(".ring-ripple");
    if (!sounding.includes(i)) {
      ring?.remove();
      continue;
    }
    if (!ring) {
      ring = Studio.svg("ellipse", {
        class: "ring-ripple",
        cx: 101 + 186 * i,
        cy: 57 + (i % 2) * 13,
        fill: "none",
        stroke: colors[i],
        "stroke-width": 3,
      });
      group.append(ring);
    }
    const phase = (performance.now() % 440) / 440;
    ring.setAttribute("rx", 54 + phase * 24);
    ring.setAttribute("ry", 8 + phase * 14);
    ring.setAttribute("opacity", 1 - phase * 0.75);
  }
  if (replay || voice) glowFrame = requestAnimationFrame(animateRims);
}
function finish() {
  clearTimeout(timer);
  if (!voice) return;
  const now = ctx.currentTime;
  voice.gain.gain.cancelScheduledValues(now);
  voice.gain.gain.setTargetAtTime(0, now, 0.03);
  voice.osc.stop(now + 0.15);
  if (armed && take.length < 64)
    take.push({
      glass: voice.glass,
      hz: voice.hz,
      start: voice.start,
      length: Math.min(8, Math.max(0.09, now - voice.began)),
    });
  voice = null;
  render();
  animateRims();
}
function sound() {
  if (voice) return;
  ctx ||= new AudioContext();
  ctx.resume().catch(() => {});
  const now = ctx.currentTime,
    hz = pitch(active, fills[active]);
  if (armed && firstMark === null) firstMark = now;
  if (armed && (take.length >= 64 || now - firstMark > 45)) {
    armed = false;
    $("record").textContent = "Record new take";
    $("status").textContent = "Take reached its recording limit.";
  }
  const osc = ctx.createOscillator(),
    gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0, now);
  gain.gain.setTargetAtTime(0.32, now, 0.04);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  voice = {
    osc,
    gain,
    began: now,
    glass: active,
    hz,
    start: firstMark !== null ? now - firstMark : 0,
  };
  animateRims();
  timer = setTimeout(finish, 8000);
}
names.forEach((name, i) => {
  const b = document.createElement("button");
  b.textContent = String(i + 1);
  b.setAttribute("aria-label", name);
  b.onclick = () => {
    finish();
    active = i;
    render();
  };
  $("picker").append(b);
});
$("fill").oninput = (e) => {
  finish();
  fills[active] = Number(e.target.value);
  render();
};
const stage = $("exhibit");
stage.onpointerdown = (e) => {
  const p = position(e, stage),
    i = Math.max(0, Math.min(3, Math.round((p.x - 101) / 186)));
  active = i;
  render();
  stage.setPointerCapture(e.pointerId);
  gesture = {
    x: 101 + 186 * i,
    y: 57 + (i % 2) * 13,
    last: Math.atan2((p.y - (57 + (i % 2) * 13)) * 2, p.x - (101 + 186 * i)),
    travel: 0,
  };
};
stage.onpointermove = (e) => {
  if (!gesture) return;
  const p = position(e, stage),
    angle = Math.atan2((p.y - gesture.y) * 2, p.x - gesture.x);
  gesture.travel += Math.abs(turn(gesture.last, angle));
  gesture.last = angle;
  if (gesture.travel > 0.22) {
    sound();
    clearTimeout(timer);
    timer = setTimeout(finish, 230);
  }
};
stage.onlostpointercapture = () => {
  gesture = null;
  finish();
};
$("sustain").onpointerdown = (e) => {
  e.preventDefault();
  e.currentTarget.setPointerCapture(e.pointerId);
  sound();
};
$("sustain").onlostpointercapture = finish;
$("sustain").onkeydown = (e) => {
  if ([" ", "Enter"].includes(e.key)) {
    e.preventDefault();
    sound();
  }
};
$("sustain").onkeyup = finish;
$("sustain").onblur = finish;
window.addEventListener("blur", finish);
$("record").onclick = () => {
  finish();
  armed = !armed;
  if (armed) {
    take = [];
    firstMark = null;
  }
  $("record").textContent = armed ? "Finish take" : "Record new take";
  $("status").textContent = armed
    ? "Recording your next rim gestures."
    : "Take ready.";
  render();
};
function stopReplay() {
  if (replay) {
    replay.pause();
    URL.revokeObjectURL(replay.src);
    replay = null;
    animateRims();
  }
}
$("listen").onclick = () => {
  finish();
  stopReplay();
  if (!take.length) {
    $("status").textContent = "Play a glass to record a note first.";
    return;
  }
  replay = new Audio(
    URL.createObjectURL(new Blob([wave(take)], { type: "audio/wav" })),
  );
  Studio.showScene(stage);
  animateRims();
  replay.onended = stopReplay;
  replay.play().catch(() => {
    stopReplay();
    $("status").textContent = "Playback unavailable. Try exporting the take.";
  });
};
$("save").onclick = () => {
  finish();
  if (take.length)
    download(
      new Blob([wave(take)], { type: "audio/wav" }),
      "glass-quartet.wav",
    );
  else $("status").textContent = "Play a glass to record a note first.";
};
$("reset").onclick = () => {
  finish();
  stopReplay();
  fills = [...initial];
  active = 0;
  armed = false;
  take = example();
  $("record").textContent = "Record new take";
  $("status").textContent = "Quartet restored.";
  render();
};
render();
