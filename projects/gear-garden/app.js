const $ = Making.el,
  board = $("exhibit"),
  palette = ["#dfaf62", "#b88759", "#e6c586", "#9abda7", "#c38d77"];
let gears = Model.example(),
  parent = 1,
  input = 0,
  spinning = false;
function draw() {
  const bearing = +$("bearing").value,
    size = +$("size").value,
    g = Model.proposal(gears, parent, size, bearing),
    valid = Model.add(gears, parent, size, bearing).gears;
  const wheels = gears
    .map((w, i) => {
      const r = w.teeth * Model.pitch,
        theta = ((w.offset + input * w.ratio) * 180) / Math.PI,
        col = palette[i % palette.length];
      return `<g transform="translate(${w.x} ${w.y})" data-wheel="${i}"><circle cy="3" r="${r + 5}" fill="#192d28"/><g data-rotation="${theta.toFixed(2)}" transform="rotate(${theta})"><path d="${Model.toothPath(w.teeth)}" fill="${col}" stroke="#4c4a35" stroke-width="1.5"/><circle r="${r - 9}" fill="none" stroke="#584f39" stroke-width="1.2"/>${Array.from({ length: 5 }, (_, k) => `<circle transform="rotate(${k * 72})" cx="${r * 0.55}" r="${r * 0.15}" fill="#284438" stroke="#9c915e" stroke-width="1.5"/>`).join("")}<path d="M${r * 0.61} 0H${r + 1}" stroke="#fff4c9" stroke-width="5"/><circle r="${r * 0.23}" fill="#6a6246" stroke="#403e31" stroke-width="2"/></g><circle r="${i === parent ? 11 : 8}" fill="#414c40" stroke="${i === parent ? "#fff0a3" : "#998e6f"}" stroke-width="3"/>${Making.label(0, 4, i === 0 ? "D" : i, { size: 11, anchor: "middle" })}</g>`;
    })
    .join("");
  board.innerHTML = `<defs><pattern id="bed" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#294339"/><circle cx="11" cy="11" r="1.8" fill="#476452"/></pattern></defs><rect width="760" height="450" rx="8" fill="#405846"/><rect x="15" y="15" width="730" height="405" rx="14" fill="url(#bed)" stroke="#778267" stroke-width="4"/><path d="M40 393h690" stroke="#6b7961"/>${wheels}
 <g id="preview" fill="none" stroke="${valid ? "#cbe8b6" : "#ed9888"}" stroke-dasharray="6 4" opacity=".8"><circle cx="${g.x}" cy="${g.y}" r="${g.teeth * Model.pitch}"/><path d="M${g.x - 6} ${g.y}h12m-6 -6v12"/></g>${Making.label(26, 440, "INPUT  " + (input / Math.PI / 2).toFixed(2) + " rev", { fill: "#d3dfbc" })}`;
  $("deg").value = bearing + "°";
  const selected = gears[parent];
  $("ratio").textContent =
    "For one input turn, this wheel turns " +
    Math.abs(selected.ratio).toFixed(2) +
    " times " +
    (selected.ratio > 0 ? "clockwise." : "counterclockwise.");
  $("measure").value =
    gears.length +
    " wheels · " +
    (spinning ? "crank turning" : "crank at rest");
  $("undo").disabled = gears.length === 1;
}
const player = Making.player(draw);
function menu() {
  const options = gears.map(
    (g, i) =>
      new Option((i ? "Wheel " + i : "Drive") + " · " + g.teeth + " teeth", i),
  );
  $("parent").replaceChildren(...options);
  $("parent").value = parent;
  draw();
}
function crank(direction) {
  const initial = input;
  spinning = true;
  Studio.status("Follow the ivory mark on each rim.");
  player.play(
    2700,
    (t) => {
      input = initial + direction * t * Math.PI * 2;
    },
    () => {
      spinning = false;
      Studio.status("One revolution complete.");
    },
  );
}
$("turn").onclick = () => crank(1);
$("back").onclick = () => crank(-1);
$("parent").onchange = () => {
  parent = +$("parent").value;
  draw();
};
$("size").onchange = $("bearing").oninput = draw;
board.onpointerdown = (e) => {
  const hit = e.target.closest("[data-wheel]");
  if (hit) {
    parent = +hit.dataset.wheel;
    menu();
  }
};
$("mount").onclick = () => {
  const r = Model.add(gears, parent, +$("size").value, +$("bearing").value);
  if (r.error) {
    Studio.status(r.error);
    return;
  }
  gears = r.gears;
  parent = gears.length - 1;
  menu();
  Studio.status("New wheel meshed.");
};
$("undo").onclick = () => {
  gears.pop();
  parent = Math.min(parent, gears.length - 1);
  menu();
};
function init(sample) {
  player.stop();
  spinning = false;
  gears = sample ? Model.example() : Model.start();
  parent = sample ? 1 : 0;
  input = 0;
  $("size").value = 18;
  $("bearing").value = 0;
  menu();
  Studio.status("Assembly ready.");
}
$("reset").onclick = () => init(true);
$("empty").onclick = () => init(false);
$("save").onclick = () => {
  const copy = board.cloneNode(true);
  copy.querySelector("#preview").remove();
  Making.svgFile("gear-garden-assembly.svg", copy);
};
menu();
