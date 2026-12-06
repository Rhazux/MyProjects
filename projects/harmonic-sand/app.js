const $ = Making.el,
  board = $("exhibit"),
  size = 349,
  origin = [151, 43];
let seed = 731,
  grains = [],
  progress = 1,
  vibrating = false;
const mode = () => [+$("m").value, +$("n").value, +$("mix").value / 100];
function draw() {
  const [m, n, w] = mode(),
    grainDots = grains
      .map((p, i) => {
        const x = (origin[0] + p.x * size).toFixed(2),
          y = (origin[1] + p.y * size).toFixed(2);
        return `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.52 : 1.13}" fill="${["#e9c987", "#f2ddae", "#cbb079"][i % 3]}"/>`;
      })
      .join("");
  const trace = Array.from({ length: 84 }, (_, i) => {
    const x = 538 + i * 2.15,
      y = 244 + Model.field(i / 83, 0.42, m, n, w) * 22;
    return (i ? "L" : "M") + x + " " + y.toFixed(1);
  }).join("");
  board.innerHTML = `<defs><pattern id="felt" width="23" height="19" patternUnits="userSpaceOnUse"><path d="M1 3h7M12 12h6" stroke="#525951" opacity=".23"/></pattern><linearGradient id="oak"><stop stop-color="#977753"/><stop offset=".5" stop-color="#c1a17a"/><stop offset="1" stop-color="#947452"/></linearGradient></defs><rect width="760" height="450" fill="#c5b695"/><rect x="15" y="13" width="730" height="423" rx="18" fill="url(#oak)" stroke="#836847" stroke-width="4"/><path d="M25 92Q200 74 395 90T730 80M24 381Q170 363 428 383T733 366" fill="none" stroke="#8c704e" opacity=".65" stroke-width="2"/>
 <g id="plate" data-settling="${Number(progress).toFixed(3)}" transform="translate(${vibrating ? (Math.sin(progress * 110) * 1.6).toFixed(2) : 0} 0)"><rect x="142" y="37" width="369" height="369" rx="12" fill="#524b3b"/><rect x="${origin[0]}" y="${origin[1]}" width="${size}" height="${size}" rx="7" fill="#253033" stroke="#a9a791" stroke-width="6"/><rect x="${origin[0]}" y="${origin[1]}" width="${size}" height="${size}" fill="url(#felt)"/><g id="grains">${grainDots}</g></g>
 <circle cx="78" cy="210" r="44" fill="#445154" stroke="#625840" stroke-width="7"/><circle cx="78" cy="210" r="29" fill="#8d8c71" stroke="#344143" stroke-width="5"/><path d="M78 210l${vibrating ? 20 * Math.sin(progress * 48) : 17} -21" stroke="#314149" stroke-width="4"/><path d="M82 251q5 38 60 41" fill="none" stroke="#414644" stroke-width="7"/>
 <rect x="525" y="170" width="204" height="130" rx="8" fill="#4a514c"/><rect x="533" y="183" width="188" height="91" rx="3" fill="#2c3b39"/><path d="M538 244h177m-90 -55v75" stroke="#59685c"/><path d="${trace}" fill="none" stroke="#c6ddb0" stroke-width="2.2"/>${Making.label(627, 291, "MODE CROSS-SECTION", { size: 12, anchor: "middle" })}${Making.label(630, 334, m + " × " + n + "   /   " + Math.round(w * 100) + "%", { fill: "#493d30", size: 18, anchor: "middle" })}`;
  $("mt").value = m;
  $("nt").value = n;
  $("wt").value = Math.round(w * 100) + "%";
  $("measure").value =
    grains.length +
    " grains · " +
    (vibrating ? "plate vibrating" : "plate still") +
    " · mean mode amplitude " +
    Model.energy(grains, ...mode()).toFixed(3);
}
const player = Making.player(draw);
function stop() {
  player.stop();
  vibrating = false;
  progress = 1;
}
function scatter() {
  stop();
  grains = Model.seed(+$("count").value, ++seed);
  draw();
  Studio.status("Fresh bed scattered.");
}
$("drive").onclick = () => {
  const [m, n, w] = mode();
  if (m === n && w === 1) {
    Studio.status(
      "These equal modes cancel at 100%. Change an order or the mixture.",
    );
    return;
  }
  stop();
  const starts = grains.map((p) => ({ ...p })),
    salt = Model.seed(starts.length, ++seed);
  const ends = starts.map((p, i) =>
    Model.settle(
      {
        x: Model.unit(p.x + (salt[i].x - 0.5) * 0.045),
        y: Model.unit(p.y + (salt[i].y - 0.5) * 0.045),
      },
      m,
      n,
      w,
    ),
  );
  vibrating = true;
  Studio.status("Grains moving toward the nodal lines.");
  player.play(
    2050,
    (t) => {
      progress = t;
      const eased = 1 - Math.pow(1 - t, 2),
        jitter = Math.sin(t * Math.PI) * 0.013;
      grains = starts.map((p, i) => ({
        x: Model.unit(
          p.x + (ends[i].x - p.x) * eased + jitter * Math.sin(i * 0.7 + t * 52),
        ),
        y: Model.unit(
          p.y + (ends[i].y - p.y) * eased + jitter * Math.cos(i * 0.9 + t * 43),
        ),
      }));
    },
    () => {
      vibrating = false;
      grains = ends;
      Studio.status("Plate stopped. The pattern remains on the surface.");
    },
  );
};
$("count").onchange = $("scatter").onclick = scatter;
for (const id of ["m", "n", "mix"])
  $(id).oninput = () => {
    stop();
    draw();
    Studio.status("New drive setting ready.");
  };
board.onpointerdown = (e) => {
  const p = Making.point(board, e),
    x = (p.x - origin[0]) / size,
    y = (p.y - origin[1]) / size;
  if (x < 0 || x > 1 || y < 0 || y > 1) return;
  stop();
  const shake = Model.seed(grains.length, ++seed);
  grains = grains.map((v, i) =>
    Math.hypot(v.x - x, v.y - y) < 0.2
      ? {
          x: Model.unit(x + (shake[i].x - 0.5) * 0.42),
          y: Model.unit(y + (shake[i].y - 0.5) * 0.42),
        }
      : v,
  );
  draw();
};
$("reset").onclick = () => {
  stop();
  $("m").value = 3;
  $("n").value = 5;
  $("mix").value = 80;
  $("count").value = 600;
  grains = Model.seed(600, 731).map((p) => Model.settle(p, ...mode()));
  draw();
  Studio.status("Clover pattern restored.");
};
$("save").onclick = () => Making.svgFile("harmonic-sand-plate.svg", board);
$("reset").click();
