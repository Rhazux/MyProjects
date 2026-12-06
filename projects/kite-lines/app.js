const { $, box } = Field;
let state,
  trail = [],
  playing = false,
  hand = 0,
  label = "On the lines";
function scene() {
  const blades = Array.from(
    { length: 40 },
    (_, i) =>
      '<path d="M' +
      ((i * 57) % 720) +
      " " +
      (386 + (i % 5) * 7) +
      'q6 -13 14 -17" stroke="#8f9565" fill="none" stroke-width="2"/>',
  ).join("");
  box.innerHTML = `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#75acb5"/><stop offset="1" stop-color="#f0ddba"/></linearGradient><linearGradient id="sand" x2="1" y2="1"><stop stop-color="#d8c295"/><stop offset="1" stop-color="#beac80"/></linearGradient></defs><rect width="720" height="420" fill="url(#sky)"/><circle cx="602" cy="69" r="29" fill="#ffeac1"/><path d="M32 81q8-11 20-9 12-19 31 1 11-2 22 8Zm380 16q15-13 30-7 11-16 31 7Z" fill="#f3e6cf" opacity=".8"/><g id="gusts" fill="none" stroke="#e9f2d8" opacity=".55" stroke-width="2">${Array.from({ length: 8 }, (_, i) => '<path d="M' + (22 + ((i * 161) % 595)) + " " + (90 + ((i * 49) % 180)) + 'q20 -8 42 -3t26 -2"/>').join("")}</g><path d="M0 323q115-37 204-7t188-2q100-25 173-12t155-4v122H0Z" fill="#859f86"/><path d="M0 347q126-12 243 4t226-8 251 8v69H0Z" fill="url(#sand)"/>${blades}<polyline id="ribbon" fill="none" stroke="#b94c43" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#4b655d" stroke-width="1.5"><line id="lineL" x1="347" y1="372"/><line id="lineR" x1="370" y1="372"/></g><g id="kite"><path d="M19 0L-10 -21 -3 0 -12 23Z" fill="#e6744a" stroke="#643f37" stroke-width="2"/><path d="M19 0L-10 -21 -3 0Z" fill="#f4ce79"/><path d="M-12 23L-3 0 19 0Z" fill="#6aa7a6"/><path d="M-4 0q-10 -2 -15 5t-15 2" fill="none" stroke="#a7463a" stroke-width="3"/></g><g fill="#4a5145"><circle cx="359" cy="359" r="7"/><path d="M353 365q5-4 12 0l6 23h-26Z"/><path d="M354 371l-11-3m18 4 12-7" stroke="#4a5145" stroke-width="4"/></g>`;
}
function draw() {
  const deg = (state.heading * 180) / Math.PI,
    x = state.x,
    y = state.y;
  Field.set("kite", {
    transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg.toFixed(1)})`,
  });
  Field.set("ribbon", { points: Field.line(trail) });
  const wind = $("wind").value === "gust" ? 14 : 7;
  Field.set("gusts", {
    transform: "translate(" + Math.sin(state.t * 1.8) * wind + " 0)",
  });
  Field.set("lineL", { x2: x - 6, y2: y - 3 });
  Field.set("lineR", { x2: x + 5, y2: y + 4 });
  $("measure").textContent =
    label +
    " · " +
    state.t.toFixed(1) +
    " s · " +
    trail.length +
    " ribbon marks";
  $("trimOut").value = $("trim").value + "%";
  $("hold").disabled = !playing;
  $("left").setAttribute("aria-pressed", hand < 0);
  $("right").setAttribute("aria-pressed", hand > 0);
}
function stop() {
  Field.stop();
  playing = false;
  hand = 0;
  label = "Ribbon held";
  draw();
  Field.status("Flight held. Save the ribbon or raise the kite again.");
}
function launch() {
  Field.stop();
  state = Model.initial();
  trail = [[state.x, state.y]];
  playing = true;
  label = "Flying";
  let last = 0;
  Field.status(
    "Keep the wind window in view. Hold A or D, use the handles, or tap either half of the sky.",
  );
  Field.play(
    12000,
    (t) => {
      const target = t * 12;
      while (last + 1 / 100 <= target) {
        state = Model.advance(
          state,
          0.01,
          Field.clamp(hand + Number($("trim").value) / 100, -1, 1),
          $("wind").value,
        );
        last += 0.01;
        if (Math.round(last * 100) % 4 === 0) trail.push([state.x, state.y]);
      }
      draw();
    },
    stop,
  );
}
function setHand(v) {
  hand = v;
  draw();
}
for (const [id, direction] of [
  ["left", -1],
  ["right", 1],
]) {
  const b = $(id);
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    setHand(direction);
  };
  b.onpointerup = b.onpointercancel = () => setHand(0);
  b.onkeydown = (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setHand(direction);
    }
  };
  b.onkeyup = () => setHand(0);
  b.onblur = () => {
    if (hand === direction) setHand(0);
  };
}
box.onpointerdown = (e) => {
  box.setPointerCapture(e.pointerId);
  setHand(Field.at(e).x < 360 ? -1 : 1);
};
box.onpointermove = (e) => {
  if (box.hasPointerCapture(e.pointerId)) setHand(Field.at(e).x < 360 ? -1 : 1);
};
box.onpointerup = box.onpointercancel = () => setHand(0);
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "a") setHand(-1);
  if (e.key.toLowerCase() === "d") setHand(1);
});
document.addEventListener("keyup", (e) => {
  if (["a", "d"].includes(e.key.toLowerCase())) setHand(0);
});
window.addEventListener("blur", () => setHand(0));
$("trim").oninput = $("wind").onchange = draw;
$("launch").onclick = launch;
$("hold").onclick = stop;
$("save").onclick = () => Field.xml("kite-lines-flight-ribbon.svg");
function reset() {
  Field.stop();
  state = Model.initial();
  playing = false;
  hand = 0;
  trail = [];
  label = "On the lines";
  $("wind").value = "sea";
  $("trim").value = 0;
  scene();
  draw();
  Field.status("Raise the kite, then hold either half of the sky to steer.");
}
$("reset").onclick = reset;
reset();
