const { fixture, parse, encode, boundary, maxBytes } = SpliceLedger;
const el = (id) => document.getElementById(id);
let cue,
  first,
  last,
  context,
  source,
  playVersion = 0,
  importVersion = 0;
let windowStart = 0,
  windowEnd = 0;
let cursorFrame = 0;
function showPlayhead(sample) {
  const x =
    800 *
    Math.max(
      0,
      Math.min(1, (sample - windowStart) / (windowEnd - windowStart)),
    );
  el("playhead").setAttribute("d", `M${x} 0v150 m-6 -150h12l-6 10z`);
}
function stop() {
  cancelAnimationFrame(cursorFrame);
  el("playhead").removeAttribute("d");
  playVersion++;
  if (source) {
    source.onended = null;
    source.stop();
    source.disconnect();
    source = null;
  }
  el("stop").disabled = true;
}
function render() {
  const n = cue.samples.length;
  el("first").value = first;
  el("last").value = last;
  el("start").value = first / cue.rate;
  el("end").value = last / cue.rate;
  const position = (i) =>
    800 *
    Math.max(0, Math.min(1, (i - windowStart) / (windowEnd - windowStart)));
  const x = position(first),
    end = position(last);
  el("region").setAttribute("x", x);
  el("region").setAttribute("width", end - x);
  el("edges").setAttribute("d", "M" + x + " 0v150 M" + end + " 0v150");
  const count = last - first;
  el("selection").textContent =
    count.toLocaleString("en-US") +
    (count === 1 ? " sample · " : " samples · ") +
    (2 * count).toLocaleString("en-US") +
    " PCM bytes · [" +
    first +
    ", " +
    last +
    ")";
  el("play").disabled = el("save").disabled = !count;
  const zoomed = windowStart !== 0 || windowEnd !== n;
  el("zoom").disabled = !zoomed && !count;
  el("zoom").textContent = zoomed ? "Show whole cue" : "Zoom to selection";
}
function loadCue(next, name, isExample = false) {
  stop();
  cue = next;
  const n = cue.samples.length;
  first = isExample ? 2000 : 0;
  last = isExample ? 6000 : n;
  el("name").textContent = name;
  el("format").textContent =
    cue.rate.toLocaleString("en-US") + " Hz · mono / 16-bit";
  el("length").textContent = (n / cue.rate).toFixed(3) + " s";
  el("first").max = el("last").max = n;
  windowStart = 0;
  windowEnd = n;
  drawWave();
  render();
}
function drawWave() {
  const n = windowEnd - windowStart;
  el("origin").textContent = (windowStart / cue.rate).toFixed(3) + " s";
  el("length").textContent = (windowEnd / cue.rate).toFixed(3) + " s";
  const bins = Math.min(800, n),
    marks = [];
  for (let bin = 0; bin < bins; bin++) {
    let low = 32767,
      high = -32768;
    for (
      let j = Math.floor((bin * n) / bins);
      j < Math.floor(((bin + 1) * n) / bins);
      j++
    ) {
      low = Math.min(low, cue.samples[windowStart + j]);
      high = Math.max(high, cue.samples[windowStart + j]);
    }
    const x = ((bin + 0.5) * 800) / bins;
    marks.push(
      "M" +
        x +
        " " +
        (75 - (high * 70) / 32768) +
        "V" +
        (75 - (low * 70) / 32768),
    );
  }
  el("peaks").setAttribute("d", marks.join(" "));
}
el("zoom").onclick = () => {
  if (windowStart !== 0 || windowEnd !== cue.samples.length) {
    windowStart = 0;
    windowEnd = cue.samples.length;
  } else {
    windowStart = first;
    windowEnd = last;
  }
  drawWave();
  render();
};
function move(side, index) {
  stop();
  if (side === "first") {
    first = index;
    last = Math.max(first, last);
  } else {
    last = index;
    first = Math.min(first, last);
  }
  render();
  el("status").textContent =
    last === first
      ? "Empty selection. Move either boundary to select audio."
      : "";
}
for (const [number, slider] of [
  ["start", "first"],
  ["end", "last"],
]) {
  el(slider).oninput = (e) => move(slider, Number(e.target.value));
  el(number).onchange = (e) => {
    try {
      move(slider, boundary(e.target.value, cue.rate, cue.samples.length));
    } catch (error) {
      render();
      el("status").textContent = error.message;
    }
  };
}
el("play").onclick = async () => {
  stop();
  const version = playVersion;
  try {
    context ||= new AudioContext();
    await context.resume();
    if (version !== playVersion) return;
    const buffer = context.createBuffer(1, last - first, cue.rate),
      channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++)
      channel[i] = cue.samples[first + i] / 32768;
    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    source.onended = () => {
      cancelAnimationFrame(cursorFrame);
      showPlayhead(last);
      source.disconnect();
      source = null;
      el("stop").disabled = true;
      el("status").textContent = "Audition finished.";
    };
    Studio.showScene(el("wave"));
    const began = context.currentTime;
    source.start();
    function follow() {
      if (version !== playVersion || !source) return;
      showPlayhead(
        Math.min(last, first + (context.currentTime - began) * cue.rate),
      );
      cursorFrame = requestAnimationFrame(follow);
    }
    follow();
    el("stop").disabled = false;
    el("status").textContent = "Playing selected samples.";
  } catch (error) {
    if (version === playVersion)
      el("status").textContent = "Playback unavailable: " + error.message;
  }
};
el("stop").onclick = () => {
  stop();
  el("status").textContent = "Audition stopped.";
};
el("save").onclick = () => {
  const url = URL.createObjectURL(
    new Blob([encode(cue, first, last)], { type: "audio/wav" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "splice-ledger-" + first + "-" + last + ".wav";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  el("status").textContent = "Exported " + link.download + ".";
};
el("file").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const version = ++importVersion;
  e.target.value = "";
  try {
    if (file.size > maxBytes) throw Error("The file exceeds 4 MiB.");
    const data = await file.arrayBuffer();
    if (version !== importVersion) return;
    loadCue(parse(data), file.name);
    el("status").textContent = "Loaded " + file.name + ".";
  } catch (error) {
    if (version === importVersion)
      el("status").textContent = error.message + " Current cue retained.";
  }
};
function reset() {
  importVersion++;
  loadCue(fixture(), "Five-note study", true);
  el("status").textContent = "";
}
el("reset").onclick = reset;
reset();
