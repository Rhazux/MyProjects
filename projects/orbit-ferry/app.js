const { $, box } = Field;
let route,
  index = 0,
  flying = false;
const sky = Array.from(
  { length: 104 },
  (_, i) =>
    '<circle cx="' +
    ((i * 179 + 31) % 720) +
    '" cy="' +
    ((i * i * 31 + 12) % 420) +
    '" r="' +
    (i % 4 === 0 ? 1.6 : 0.8) +
    '" fill="' +
    (i % 3 ? "#a4bfcd" : "#fff4cf") +
    '"/>',
).join("");
function coords(p) {
  return [360 + p.x * scale, 212 + p.y * scale];
}
let scale = 1;
function plan() {
  Field.stop();
  flying = false;
  index = 0;
  route = Model.flight(+$("phase").value, +$("impulse").value);
  scale = Math.min(
    1.42,
    185 /
      Math.max(
        ...route.points.map((p) =>
          Math.max(Math.abs(p.y), Math.abs(p.x) * 0.58),
        ),
        Model.radius,
      ),
  );
  const mark = coords(route.points[Math.max(0, route.burn)]),
    planet = 37 * scale;
  box.innerHTML = `<defs><radialGradient id="space"><stop stop-color="#23445b"/><stop offset="1" stop-color="#0d152a"/></radialGradient><linearGradient id="sea" x2="1" y2="1"><stop stop-color="#a9e3cb"/><stop offset=".5" stop-color="#4f98a2"/><stop offset="1" stop-color="#182e55"/></linearGradient><clipPath id="disc"><circle cx="360" cy="212" r="${planet}"/></clipPath></defs><rect width="720" height="420" fill="url(#space)"/>${sky}<circle cx="360" cy="212" r="${Model.radius * scale}" fill="none" stroke="#7097a4" stroke-dasharray="4 7"/><polyline points="${Field.line(route.points.map(coords))}" fill="none" stroke="#8195a3" stroke-width="1" opacity=".6"/><circle cx="360" cy="212" r="${planet + 4}" fill="#91d0bf" opacity=".3"/><circle cx="360" cy="212" r="${planet}" fill="url(#sea)"/><g clip-path="url(#disc)" stroke="#d3e7c4" opacity=".55" fill="none"><path d="M253 196q80 26 121 3t81-1m-181 22q57 16 101-3t75-5m-174 25q62 9 110-12" stroke-width="5"/></g><path d="M${mark[0] - 7} ${mark[1]}l7 -7 7 7 -7 7Z" stroke="#ffb874" fill="#573e45"/><polyline id="track" fill="none" stroke="#ffcc80" stroke-width="3"/><g id="craft"><path id="flame" d="M-9 -4l-18 4 18 4Z" fill="#ff875a"/><path d="M-11 -7l19 2 7 5 -7 5 -19 2 3-7Z" fill="#efead8" stroke="#283c4a" stroke-width="1.6"/><path d="M-4 -5l-7 -8 12 3 3 5m-8 9 -7 8 12-3 3-5" fill="#91c5ce"/><circle cx="5" cy="0" r="3" fill="#477386"/></g>`;
  $("phaseOut").value = $("phase").value + "°";
  $("impulseOut").value =
    (+$("impulse").value > 0 ? "+" : "") + $("impulse").value + "%";
  draw(0);
  Field.status("Click the chart to mark a burn position, or use the slider.");
}
function draw(i) {
  index = i;
  const p = route.points[i],
    [x, y] = coords(p),
    fired = i >= route.burn;
  Field.set("craft", {
    transform: `translate(${x} ${y}) rotate(${(Math.atan2(p.vy, p.vx) * 180) / Math.PI})`,
  });
  Field.set("flame", { opacity: fired && i < route.burn + 65 ? 1 : 0 });
  Field.set("track", {
    points: Field.line(
      route.points
        .slice(0, i + 1)
        .filter((_, j) => j % 3 === 0 || j === i)
        .map(coords),
    ),
  });
  $("finish").disabled = !flying;
  $("measure").textContent =
    (flying
      ? fired
        ? "Post-burn coast"
        : "Approaching burn"
      : i
        ? "Arrival fix"
        : "Parking orbit") +
    " · orbital radius " +
    p.r.toFixed(1) +
    " units";
}
function finish() {
  Field.stop();
  flying = false;
  draw(route.points.length - 1);
  Field.status("Flight logged. Fly again or try a different impulse.");
}
$("fly").onclick = () => {
  flying = true;
  Field.status("Ferry under way.");
  Field.play(
    5200,
    (t) => draw(Math.floor(t * (route.points.length - 1))),
    finish,
  );
};
$("finish").onclick = finish;
$("phase").oninput = $("impulse").oninput = plan;
box.onclick = (e) => {
  const p = Field.at(e);
  $("phase").value = String(
    Math.min(
      300,
      Math.round(
        (((Math.atan2(212 - p.y, p.x - 360) * 180) / Math.PI + 360) % 360) / 5,
      ) * 5,
    ),
  );
  plan();
};
$("reverse").onclick = () => {
  $("impulse").value = String(-Number($("impulse").value));
  plan();
};
$("reset").onclick = () => {
  $("phase").value = 65;
  $("impulse").value = 12;
  plan();
};
$("save").onclick = () => Field.xml("orbit-ferry-flight.svg");
plan();
