const { $, box } = Field;
let state,
  steps = 0,
  busy = false;
const positions = [120, 360, 603],
  levelY = (x) => 268 - 93 * x;
function staticScene() {
  const bricks = Array.from({ length: 145 }, (_, i) => {
    const x = (i % 29) * 26 + (Math.floor(i / 29) % 2) * 12,
      y = 318 + Math.floor(i / 29) * 14;
    return (
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="24" height="12" rx="1" fill="' +
      ["#9f856a", "#a68c70", "#937e67"][i % 3] +
      '"/>'
    );
  }).join("");
  box.innerHTML = `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#98b9c9"/><stop offset="1" stop-color="#f2d4a0"/></linearGradient><pattern id="water" width="38" height="16" patternUnits="userSpaceOnUse"><path d="M1 7q8 3 17 0" fill="none" stroke="#88c9bb" opacity=".55"/></pattern></defs><rect width="720" height="420" fill="url(#sky)"/><circle cx="596" cy="68" r="36" fill="#fff2bd"/><path d="M0 164Q90 99 180 147T355 140T535 130T720 122V255H0Z" fill="#829685"/><path d="M0 194Q60 166 171 182T380 159T550 162T720 147V274H0Z" fill="#677f72"/><g transform="translate(397 112)"><path d="M0 29h49v35H0Z" fill="#d2af80"/><path d="M-5 30l29 -23 31 23Z" fill="#804e43"/><path d="M13 44h10v20H13Zm18-5h10v10H31Z" fill="#46615c"/></g><path d="M0 301h230v-17h252V150h238v270H0Z" fill="#8a775f"/><rect y="317" width="720" height="103" fill="#796953"/>${bricks}<g id="liquid"></g><g stroke="#594d42" stroke-width="8"><path d="M240 325V164m240 162V131"/></g><g id="gates"></g><g id="boat"><path d="M-61 -9H62l-12 15q-41 8-89 2Z" fill="#343a41" stroke="#27383b" stroke-width="2"/><path d="M-57 -8H58l-5 5H-53Z" fill="#c96148"/><path d="M-41 -11l7-21h53l13 21Z" fill="#e5c889" stroke="#754c3b" stroke-width="2"/><path d="M-32 -28h10v11h-11Zm16 0h12v11h-12Zm18 0h13v11H2Z" fill="#40686f"/><path d="M25 -18h9v-24h-8Z" fill="#533f37"/><path d="M23 -41h14" stroke="#d7a24f" stroke-width="4"/></g><g fill="#f3e7d0" font-family="monospace" font-size="12"><text x="23" y="402">LOWER REACH</text><text x="296" y="402">LOCK CHAMBER</text><text x="557" y="402">UPPER REACH</text></g>`;
}
function render(level, x, y, lo, hi) {
  const top = levelY(level);
  $("liquid").innerHTML = [
    [0, 240, 268],
    [240, 240, top],
    [480, 240, 175],
  ]
    .map(
      ([x, w, sy]) =>
        `<rect x="${x}" y="${sy}" width="${w}" height="${316 - sy}" fill="#438485"/><rect x="${x}" y="${sy}" width="${w}" height="${316 - sy}" fill="url(#water)"/><path d="M${x} ${sy}h${w}" stroke="#c5e1cd" stroke-width="3"/>`,
    )
    .join("");
  $("gates").innerHTML = [
    [240, lo, 268],
    [480, hi, 175],
  ]
    .map(([x, open, base]) => {
      const yy = base - 18 + open * (326 - (base - 18));
      return (
        '<rect x="' +
        (x - 6) +
        '" y="' +
        yy +
        '" width="12" height="' +
        Math.max(1, 326 - yy) +
        '" fill="#72533d" stroke="#4c4037"/>'
      );
    })
    .join("");
  Field.set("boat", { transform: `translate(${x} ${y - 3})` });
}
const by = (s) => levelY(s.boat === 1 ? s.level : s.boat === 0 ? 0 : 1);
function summary() {
  const name = ["lower reach", "chamber", "upper reach"][state.boat];
  $("measure").textContent =
    "Boat at " +
    name +
    " · chamber " +
    (state.level ? "high" : "low") +
    " · " +
    steps +
    " operations";
  $("low").textContent =
    (state.open === "low" ? "Close" : "Open") + " lower gate";
  $("high").textContent =
    (state.open === "high" ? "Close" : "Open") + " upper gate";
}
function operate(key) {
  if (busy) return;
  let next;
  try {
    next = Model.action(state, key);
  } catch (error) {
    Field.status(error.message);
    return;
  }
  const old = state;
  busy = true;
  for (const id of ["low", "high", "fill", "drain", "sail"])
    $(id).disabled = true;
  Field.status(
    key === "sail"
      ? "Narrowboat under way."
      : key === "fill" || key === "drain"
        ? "Water moving through the sluice."
        : "Gate moving.",
  );
  Field.play(
    key === "sail" ? 1500 : key === "fill" || key === "drain" ? 1150 : 520,
    (t) => {
      const a = t * t * (3 - 2 * t),
        mix = (v, w) => v + (w - v) * a;
      render(
        mix(old.level, next.level),
        mix(positions[old.boat], positions[next.boat]),
        mix(by(old), by(next)),
        mix(+(old.open === "low"), +(next.open === "low")),
        mix(+(old.open === "high"), +(next.open === "high")),
      );
    },
    () => {
      state = next;
      steps++;
      busy = false;
      for (const id of ["low", "high", "fill", "drain", "sail"])
        $(id).disabled = false;
      summary();
      Field.status(
        state.boat === state.goal
          ? "Passage complete. The narrowboat is moored in the destination reach."
          : "Operation complete.",
      );
    },
  );
}
for (const id of ["low", "high", "fill", "drain", "sail"])
  $(id).onclick = () => operate(id);
function reset() {
  Field.stop();
  busy = false;
  steps = 0;
  state = Model.start($("job").value);
  for (const id of ["low", "high", "fill", "drain", "sail"])
    $(id).disabled = false;
  staticScene();
  render(state.level, positions[state.boat], by(state), 0, 0);
  summary();
  Field.status("Open the gate beside the boat to start its passage.");
}
$("reset").onclick = $("job").onchange = reset;
$("save").onclick = () => Field.xml("lock-keeper-passage.svg");
reset();
