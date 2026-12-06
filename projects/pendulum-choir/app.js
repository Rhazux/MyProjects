const { $, box } = Field;
let angles,
  live,
  frames,
  drag = false,
  playing = false,
  elapsed = 0;
const anchor = (i) => 65 + i * 74;
const hue = [
  "#eab16d",
  "#dfb16a",
  "#d9c078",
  "#d3c87a",
  "#c9ce87",
  "#afd09a",
  "#96c5a4",
  "#86bbad",
  "#82aeb7",
];
function build() {
  box.innerHTML = `<defs><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#aa8354"/><stop offset="1" stop-color="#67482e"/></linearGradient><radialGradient id="back"><stop stop-color="#4b5348"/><stop offset="1" stop-color="#292f2c"/></radialGradient></defs><rect width="720" height="420" fill="url(#back)"/><g stroke="#697363" opacity=".35">${Array.from({ length: 8 }, (_, i) => '<path d="M25 ' + (109 + i * 33) + 'h670"/>').join("")}</g><rect x="22" y="34" width="676" height="24" rx="8" fill="url(#wood)" stroke="#d3a270"/><path d="M24 50v327m672-327v327" stroke="#805e43" stroke-width="8"/><g id="bobs">${angles.map((_, i) => `<circle cx="${anchor(i)}" cy="58" r="4" fill="#d9c392"/><line id="cord${i}" x1="${anchor(i)}" y1="58" stroke="#d7ccb2" stroke-width="2"/><g id="pend${i}"><circle r="13" fill="${hue[i]}" stroke="#3b372d" stroke-width="2"/><ellipse cx="-4" cy="-4" rx="4" ry="3" fill="#fbf2cc" opacity=".8"/><text y="4" fill="#38392e" text-anchor="middle" font-family="monospace" font-size="9">${i + 1}</text></g>`).join("")}</g><g stroke="#7b8878" fill="none"><path d="M37 353h647"/></g><polyline id="profile" fill="none" stroke="#e9b869" stroke-width="2.5"/><text x="37" y="398" fill="#d4d4bc" font-family="monospace" font-size="13">ANGULAR DISPLACEMENT  /  LEFT TO RIGHT</text>`;
}
function render(values, t) {
  live = values.slice();
  elapsed = t;
  const lengths = Model.lengths($("pattern").value),
    points = [];
  values.forEach((angle, i) => {
    const x = anchor(i) + Math.sin(angle) * lengths[i],
      y = 58 + Math.cos(angle) * lengths[i];
    Field.set("cord" + i, { x2: x, y2: y });
    Field.set("pend" + i, {
      transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})`,
    });
    points.push([anchor(i), 353 - Math.sin(angle) * 43]);
  });
  Field.set("profile", { points: Field.line(points) });
  const spread = ((Math.max(...values) - Math.min(...values)) * 180) / Math.PI;
  $("measure").textContent =
    t.toFixed(1) + " s · angular spread " + spread.toFixed(1) + "°";
  $("hold").disabled = !playing;
  $("coupleOut").value = $("couple").value;
  $("pullOut").value = $("pull").value + "°";
}
function mount() {
  Field.stop();
  playing = false;
  render(
    angles.map((a) => (a * Math.PI) / 180),
    0,
  );
}
$("release").onclick = () => {
  frames = Model.perform(angles, $("pattern").value, +$("couple").value);
  playing = true;
  Field.status("Rack released. Watch the bobs separate and reform.");
  Field.play(
    9000,
    (t) =>
      render(frames[Math.floor(t * (frames.length - 1))], t * Model.period),
    () => {
      playing = false;
      render(frames.at(-1), Model.period);
      Field.status(
        "Fourteen model seconds have passed. The final pose is held.",
      );
    },
  );
};
$("hold").onclick = () => {
  Field.stop();
  playing = false;
  render(live, elapsed);
  Field.status(
    "Rack held at this instant. Release repeats your starting angles.",
  );
};
$("pattern").onchange = $("couple").oninput = mount;
$("bob").onchange = () => {
  $("pull").value = angles[+$("bob").value];
  $("pullOut").value = $("pull").value + "°";
};
$("pull").oninput = () => {
  angles[+$("bob").value] = +$("pull").value;
  mount();
};
box.onpointerdown = (e) => {
  const p = Field.at(e),
    i = Field.clamp(Math.round((p.x - 65) / 74), 0, 8);
  $("bob").value = i;
  drag = true;
  box.setPointerCapture(e.pointerId);
  place(p);
};
function place(p) {
  const i = +$("bob").value,
    deg = Field.clamp(
      Math.round(
        (Math.atan2(p.x - anchor(i), Math.max(1, p.y - 58)) * 180) / Math.PI,
      ),
      -36,
      36,
    );
  angles[i] = deg;
  $("pull").value = deg;
  mount();
}
box.onpointermove = (e) => {
  if (drag) place(Field.at(e));
};
box.onpointerup = box.onpointercancel = () => {
  drag = false;
};
$("save").onclick = () => Field.xml("pendulum-choir-portrait.svg");
function reset() {
  angles = Array(9).fill(23);
  $("bob").value = 0;
  $("pattern").value = "wave";
  $("couple").value = 0;
  $("pull").value = 23;
  build();
  mount();
  Field.status("Draw back any bob or release the wave-reunion example.");
}
$("reset").onclick = reset;
reset();
