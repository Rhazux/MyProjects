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

let state, picked, entries, history;
const positions = Array.from({ length: 7 }, (_, i) => 104 + i * 98);
const commonNames = {
  moss: "Cushion moss",
  fern: "Lace fern",
  succulent: "Rosette succulent",
};
$("bed").innerHTML = positions
  .map((_, i) => '<option value="' + i + '">Pocket ' + (i + 1) + "</option>")
  .join("");
function botanical(p, x, y, i) {
  if (!p)
    return '<path d="M' + (x - 12) + " " + y + 'q12-8 24 0" fill="#593e30"/>';
  const green =
    p.health < 3
      ? "#a58a4f"
      : p.species === "fern"
        ? "#467549"
        : p.species === "moss"
          ? "#789c54"
          : "#638a76";
  const k = 0.48 + p.size * 0.135;
  let shape = "";
  if (p.species === "fern") {
    for (let n = -2; n <= 2; n++) {
      const endX = n * 17,
        h = 67 - Math.abs(n) * 11;
      shape +=
        '<g transform="rotate(' +
        n * 13 +
        ')"><path d="M0 0 Q' +
        endX +
        " -30 " +
        endX +
        " -" +
        h +
        '" fill="none" stroke="#455d3c" stroke-width="2.4"/>';
      for (let j = 1; j <= 6; j++) {
        const f = j / 7,
          xx = endX * (2 * f - f * f),
          yy = -h * f,
          len = (1 - f * 0.78) * 15;
        shape +=
          '<path d="M' +
          xx +
          " " +
          yy +
          "q-" +
          len +
          " 0 -" +
          (len + 2) +
          " -11q13 2 " +
          (len + 2) +
          " 11q6-12 " +
          (len + 2) +
          " -13q-2 10 -" +
          (len + 2) +
          ' 13Z" fill="' +
          green +
          '"/>';
      }
      shape += "</g>";
    }
  } else if (p.species === "moss") {
    for (let n = 0; n < 15; n++) {
      const xx = Math.sin(n * 2.7 + i) * 27,
        yy = -(Math.sin(n * 0.8) ** 2) * 10;
      shape +=
        '<path d="M' +
        (xx - 7) +
        " " +
        yy +
        'q-4-10 4-13q5-6 10 1q8 6 1 11Z" fill="' +
        (n % 2 ? green : "#9eb765") +
        '"/>';
      if (n % 4 === 0)
        shape +=
          '<path d="M' +
          xx +
          " " +
          (yy - 5) +
          'q4-14 3-20" stroke="#5d6136" fill="none"/><ellipse cx="' +
          (xx + 3) +
          '" cy="' +
          (yy - 25) +
          '" rx="2.6" ry="3.5" fill="#c99554"/>';
    }
  } else {
    for (let n = -3; n <= 3; n++)
      shape +=
        '<g transform="rotate(' +
        n * 18 +
        ')"><path d="M0 1Q-16-18 0-' +
        (40 - Math.abs(n) * 4) +
        'Q14-17 0 1Z" fill="' +
        (n % 2 ? green : "#90b09a") +
        '" stroke="#547b69"/><path d="M0-2v-' +
        (24 - Math.abs(n) * 3) +
        '" stroke="#c2cda8"/></g>';
  }
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    k +
    ')">' +
    shape +
    "</g>"
  );
}
function draw() {
  const condensation = Array.from(
    { length: Math.floor(state.water / 3) },
    (_, i) =>
      '<ellipse cx="' +
      (62 + ((i * 79) % 678)) +
      '" cy="' +
      (89 + ((i * 37) % 120)) +
      '" rx="2.1" ry="3.7" fill="#e1f3db" opacity=".72"/>',
  ).join("");
  const soil = Array.from(
    { length: 125 },
    (_, i) =>
      '<ellipse cx="' +
      (48 + ((i * 57) % 706)) +
      '" cy="' +
      (306 + ((i * 19) % 53)) +
      '" rx="' +
      (2 + (i % 4)) +
      '" ry="1.5" fill="' +
      (i % 2 ? "#b79669" : "#513e32") +
      '"/>',
  ).join("");
  stage.innerHTML =
    `<defs><linearGradient id="glass" x2="0" y2="1"><stop stop-color="#88a99a"/><stop offset="1" stop-color="#d5ddbc"/></linearGradient><clipPath id="bottle"><path d="M47 281V163Q47 67 172 49Q405 15 628 49Q753 65 753 166V314Q752 369 696 374H106Q47 369 47 314Z"/></clipPath></defs><rect width="800" height="440" fill="#dedfc7"/><path d="M0 405q250-30 800-9" stroke="#a49e80" fill="none"/><ellipse cx="400" cy="382" rx="333" ry="19" fill="#7d876e" opacity=".35"/><g clip-path="url(#bottle)"><rect x="38" y="23" width="724" height="355" fill="url(#glass)"/><circle cx="608" cy="118" r="${18 + state.light * 3}" fill="#f3e7ad" opacity=".65"/><path d="M47 294q161-32 318-11t390-8v98H47Z" fill="#705440"/><path d="M45 320q202-20 369-3t341-12v68H45Z" fill="#957851"/>` +
    soil +
    condensation +
    positions
      .map((x, i) => botanical(state.beds[i], x, 294 + 5 * Math.sin(i), i))
      .join("") +
    '<path d="M64 206v-45q3-62 73-81" fill="none" stroke="#e9f2d9" stroke-width="8" opacity=".6"/></g><path d="M47 281V163Q47 67 172 49Q405 15 628 49Q753 65 753 166V314Q752 369 696 374H106Q47 369 47 314Z" fill="none" stroke="#668577" stroke-width="5"/>' +
    positions
      .map(
        (x, i) =>
          '<g data-bed="' +
          i +
          '" cursor="pointer"><rect x="' +
          (x - 38) +
          '" y="195" width="76" height="155" fill="transparent"/><rect x="' +
          (x - 15) +
          '" y="331" width="30" height="22" rx="9" fill="' +
          (i === picked ? "#ecdf9b" : "#564736") +
          '"/><text x="' +
          x +
          '" y="347" text-anchor="middle" fill="' +
          (i === picked ? "#383e2b" : "#efe8c8") +
          '" font-size="13">' +
          (i + 1) +
          "</text></g>",
      )
      .join("");
  $("light").value = state.light;
  $("lightOut").value = state.light + "/10";
  $("bed").value = picked;
  $("readout").value =
    "Day " + state.day + " · moisture " + Math.round(state.water) + "%";
  const p = state.beds[picked];
  $("detail").textContent = p
    ? commonNames[p.species] +
      " · growth " +
      p.size +
      "/6 · vigour " +
      p.health +
      "/5"
    : "Bare soil";
  $("journal").textContent = entries.slice(-3).join("  •  ");
  $("lift").disabled = !p;
}
function advance(days) {
  for (let i = 0; i < days; i++) {
    const { state: next, events } = Terra.tick(state);
    state = next;
    history.push(Terra.stats(state));
    events.forEach((e) => entries.push("Day " + state.day + " · " + e));
  }
  Studio.status("Recorded through day " + state.day + ".");
  draw();
}
function reset() {
  state = Terra.initial();
  picked = 3;
  entries = ["Day 0 · The first cuttings are under glass."];
  history = [Terra.stats(state)];
  $("species").value = "moss";
  Studio.status("Pocket 4 is ready for a seed.");
  draw();
}
stage.onclick = (e) => {
  const target = e.target.closest("[data-bed]");
  if (target) {
    picked = +target.dataset.bed;
    draw();
  }
};
$("bed").onchange = () => {
  picked = +$("bed").value;
  draw();
};
$("light").oninput = () => {
  state.light = +$("light").value;
  draw();
};
bind("sow", () => {
  if (state.beds[picked]) {
    Studio.status("This pocket is occupied. Lift the plant first.");
    return;
  }
  state.beds[picked] = Terra.plant($("species").value);
  Studio.status("Sown in pocket " + (picked + 1) + ".");
  draw();
});
bind("lift", () => {
  state.beds[picked] = null;
  Studio.status("Pocket " + (picked + 1) + " is bare.");
  draw();
});
bind("mist", () => {
  Terra.mist(state);
  Studio.status("Soil misted.");
  draw();
});
bind("day", () => advance(1));
bind("week", () => advance(7));
bind("reset", reset);
bind("export", () =>
  Studio.download(
    "terrarium-tides-diary.csv",
    "day,moisture_pct,light,moss,fern,succulent\n" +
      history.map((r) => r.join(",")).join("\n"),
    "text/csv",
  ),
);
reset();
