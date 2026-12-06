const $ = Making.el,
  board = $("exhibit"),
  phases = [
    "Reach",
    "Stretch",
    "Float",
    "Gather",
    "Tuck",
    "Plant",
    "Push",
    "Leap",
  ];
let strip = Model.cycle.slice(),
  selected = 0,
  turns = 0,
  running = false;
function hare(phase, x, y, k = 1, ink = "#422f42", opacity = 1) {
  const legs = Model.legs(phase),
    lift = Math.sin((phase * Math.PI) / 4) * 4;
  return `<g transform="translate(${x} ${y + lift * k}) scale(${k})" fill="${ink}" stroke="${ink}" opacity="${opacity}"><g fill="none" stroke-width="5" stroke-linecap="round">${legs
    .map((q, i) => {
      const a = i < 2 ? 10 : -12;
      return `<path d="M${a} 1l${(i % 2 ? 7 : -7) + q * 8} 9l${q * 12} 4"/>`;
    })
    .join(
      "",
    )}</g><ellipse rx="23" ry="12"/><ellipse cx="22" cy="-9" rx="11" ry="8" transform="rotate(-13 22 -9)"/><path d="M18 -12Q-2 ${-30 + legs[0] * 3} 2 -31Q15 -30 24 -14M22 -13Q7 -32 14 -33Q23 -29 27 -15"/><circle cx="-24" cy="-3" r="6"/><circle cx="26" cy="-11" r="1.5" fill="#f3d9ac" stroke="none"/></g>`;
}
function draw() {
  const now = Model.sample(turns, strip),
    aperture = $("view").value === "slit",
    off = now.fraction * 76;
  const cards = Array.from({ length: 11 }, (_, i) => {
    const f = (now.frame + i + 6) % 8,
      x = -58 + i * 78 - off;
    return `<g><rect x="${x}" y="230" width="72" height="84" rx="4" fill="${f === selected ? "#eed296" : "#dbc4a1"}"/>${hare(strip[f], x + 35, 278, 0.8)}${Making.label(x + 6, 305, String(f + 1), { fill: "#664856", size: 12 })}</g>`;
  }).join("");
  board.innerHTML = `<defs><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#a66751"/><stop offset="1" stop-color="#493445"/></linearGradient><pattern id="wall" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 29L29 0" stroke="#dac4a6" opacity=".21"/></pattern><clipPath id="strip"><rect x="30" y="214" width="490" height="114" rx="10"/></clipPath><clipPath id="port"><circle cx="620" cy="170" r="83"/></clipPath></defs>
 <rect width="760" height="450" fill="#e5d7bd"/><rect width="760" height="450" fill="url(#wall)"/><path d="M0 348Q230 324 455 348T760 341V450H0" fill="#937661"/><ellipse cx="278" cy="397" rx="166" ry="14" fill="#695756"/><path d="M253 291h48v72l47 18v12H208v-12l45-18Z" fill="#56414d" stroke="#342e3c" stroke-width="4"/>
 <ellipse cx="276" cy="202" rx="248" ry="66" fill="#322e3c" stroke="#62505a" stroke-width="7"/><path d="M28 202q248 107 496 0v118q-248 76-496 0Z" fill="url(#wood)" stroke="#4b3546" stroke-width="6"/><g clip-path="url(#strip)" data-strip="${(turns % 1).toFixed(4)}">${cards}</g>
 ${Array.from({ length: 16 }, (_, i) => {
   const a = (i / 16 - turns) * Math.PI * 2;
   return Math.sin(a) > 0
     ? `<path d="M${276 + 239 * Math.cos(a)} ${190 + 52 * Math.sin(a)}v32" stroke="#342d38" stroke-width="7"/>`
     : "";
 }).join("")}
 <circle cx="620" cy="170" r="93" fill="#6d5059" stroke="#443744" stroke-width="5"/><g clip-path="url(#port)"><circle cx="620" cy="170" r="84" fill="#f4d8a4"/><path d="M528 200h184" stroke="#aa8a6d" stroke-width="3"/>${!aperture ? hare(strip[(now.frame + 1) % 8], 638, 172, 1.43, "#704453", 0.23) : ""}${hare(now.phase, 615 + (aperture ? 0 : now.fraction * 24 - 12), 175, 1.55)}${running && aperture ? `<rect x="532" y="80" width="176" height="180" fill="#342d37" opacity="${0.1 + 0.19 * Math.sin(now.fraction * Math.PI)}"/>` : ""}</g>
 ${Making.label(622, 298, aperture ? "SLIT VIEW" : "OPEN SHUTTER", { fill: "#4c3b42", anchor: "middle" })}${Making.label(40, 78, "EIGHT-FRAME / GALLOP", { fill: "#755c56", size: 19 })}`;
  $("rpmText").value = $("rpm").value + " rpm";
  $("measure").value =
    "Aperture frame " +
    (now.frame + 1) +
    " · " +
    phases[now.phase] +
    " · " +
    (running ? "turning" : "stopped");
  $("stop").disabled = !running;
}
const player = Making.player(draw);
function frameButtons() {
  for (const b of $("slots").children)
    b.setAttribute("aria-pressed", Number(b.dataset.i) === selected);
  $("pose").value = strip[selected];
}
for (const i of Model.cycle) {
  const b = document.createElement("button");
  b.textContent = i + 1;
  b.dataset.i = i;
  b.setAttribute("aria-label", "Slot " + (i + 1));
  b.onclick = () => {
    selected = i;
    frameButtons();
    draw();
  };
  $("slots").append(b);
  $("pose").add(new Option(phases[i], i));
}
function brake() {
  player.stop();
  running = false;
  draw();
}
$("spin").onclick = () => {
  brake();
  const start = turns;
  const speed = +$("rpm").value,
    duration = (3 * 60000) / speed;
  running = true;
  Studio.status("Drum turning through three revolutions.");
  player.play(
    duration,
    (p) => {
      turns = start + p * 3;
    },
    () => {
      running = false;
      Studio.status("Three revolutions complete.");
    },
  );
};
$("rpm").oninput = () => {
  if (running) $("spin").click();
  else draw();
};
$("view").onchange = draw;
$("pose").onchange = () => {
  strip = Model.replace(strip, selected, +$("pose").value);
  brake();
  turns = selected / 8;
  draw();
  Studio.status("Picture installed in slot " + (selected + 1) + ".");
};
$("reverse").onclick = () => {
  brake();
  strip.reverse();
  frameButtons();
  draw();
};
$("stop").onclick = () => {
  brake();
  Studio.status("Brake engaged.");
};
$("restore").onclick = () => {
  brake();
  strip = Model.cycle.slice();
  turns = 0;
  selected = 0;
  $("rpm").value = 36;
  $("view").value = "slit";
  frameButtons();
  draw();
};
$("save").onclick = () => {
  const out = Studio.svg("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 640 100",
  });
  out.innerHTML =
    '<rect width="640" height="100" fill="#efdbb9"/>' +
    strip
      .map(
        (pose, i) =>
          hare(pose, i * 80 + 39, 52, 0.95) +
          Making.label(i * 80 + 8, 90, i + 1 + " " + phases[pose], {
            size: 10,
            fill: "#544452",
          }),
      )
      .join("");
  Studio.download("zoetrope-picture-strip.svg", out.outerHTML, "image/svg+xml");
};
frameButtons();
draw();
