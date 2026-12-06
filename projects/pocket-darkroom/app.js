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
const print = $("print"),
  g = print.getContext("2d", { willReadFrequently: true });
let tones = [...recipes["Silver print"]],
  gray,
  bins,
  inverted = false,
  comparing = false,
  active = 1,
  ticket = 0;
function landscape() {
  print.width = 720;
  print.height = 450;
  let seed = 2178;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const sky = g.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, "#444");
  sky.addColorStop(0.7, "#ccc");
  sky.addColorStop(1, "#eee");
  g.fillStyle = sky;
  g.fillRect(0, 0, 720, 450);
  g.fillStyle = "#eee";
  g.beginPath();
  g.arc(499, 79, 26, 0, Math.PI * 2);
  g.fill();
  for (let layer = 0; layer < 4; layer++) {
    const ridge = [];
    let y = 167 + layer * 18,
      last = random() * 12;
    for (let x = -8; x <= 730; x += 5) {
      last = last * 0.8 + (random() - 0.5) * 8;
      ridge.push([
        x,
        y +
          Math.sin(x / (82 - layer * 9) + layer * 2) * 22 +
          Math.sin(x / 47 + layer) * 13 +
          last,
      ]);
    }
    g.fillStyle = ["#a2a2a2", "#878787", "#636363", "#393939"][layer];
    g.beginPath();
    g.moveTo(-8, 290);
    for (const [x, v] of ridge) g.lineTo(x, v);
    g.lineTo(730, 290);
    g.closePath();
    g.fill();
    if (layer > 1) {
      for (const [x, y] of ridge) {
        const tree = 3 + random() * 11;
        g.beginPath();
        g.moveTo(x - 3, y + 1);
        g.lineTo(x, y - tree);
        g.lineTo(x + 3, y + 1);
        g.fill();
      }
    }
  }
  const bank = 269;
  const reflection = g.getImageData(0, 80, 720, bank - 80);
  const lake = g.createImageData(720, 450 - bank);
  for (let y = 0; y < lake.height; y++) {
    const wobble = Math.round(
      (Math.sin(y * 0.55) * 2 + Math.sin(y * 0.17) * 1.3) * (1 + y / 60),
    );
    for (let x = 0; x < 720; x++) {
      const src =
        (Math.max(
          0,
          Math.min(reflection.height - 1, reflection.height - 1 - y),
        ) *
          720 +
          Math.max(0, Math.min(719, x + wobble))) *
        4;
      const i = (y * 720 + x) * 4,
        v = Math.round(
          reflection.data[src] * 0.67 + 28 + Math.sin(y * 0.85 + x * 0.013) * 4,
        );
      lake.data[i] = lake.data[i + 1] = lake.data[i + 2] = v;
      lake.data[i + 3] = 255;
    }
  }
  g.putImageData(lake, 0, bank);
  g.lineWidth = 1;
  for (let i = 0; i < 850; i++) {
    const y = bank + random() * 181,
      x = random() * 720;
    g.strokeStyle = random() > 0.5 ? "#ffffff1d" : "#11111121";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 2 + random() * 24, y);
    g.stroke();
  }
  function pine(x, y, height) {
    g.fillStyle = "#202020";
    g.fillRect(x - 1, y - height, 2, height);
    for (let n = 1; n < 14; n++) {
      const at = y - height + (n * height) / 17,
        spread = (n * height) / 86;
      g.beginPath();
      g.moveTo(x, at - height * 0.15);
      g.lineTo(x - spread, at + random() * 5);
      g.lineTo(x + spread, at + 2);
      g.fill();
    }
  }
  for (let i = 0; i < 24; i++) {
    let x = i * 8 - 5,
      y = 370 + Math.sin(i * 0.22) * 29;
    pine(x, y, 48 + (1 - i / 25) * 111 + random() * 25);
  }
  g.fillStyle = "#222";
  g.beginPath();
  g.moveTo(0, 341);
  g.bezierCurveTo(55, 345, 103, 386, 178, 389);
  g.quadraticCurveTo(213, 407, 276, 450);
  g.lineTo(0, 450);
  g.fill();
  const img = g.getImageData(0, 0, 720, 450);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = img.data[i] + (random() - 0.5) * 14;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
  }
  g.putImageData(img, 0, 0);
}
function capture() {
  const raw = g.getImageData(0, 0, print.width, print.height).data;
  gray = new Uint8Array(raw.length / 4);
  for (let j = 0; j < gray.length; j++) {
    let i = j * 4;
    gray[j] = Math.round(
      raw[i] * 0.2126 + raw[i + 1] * 0.7152 + raw[i + 2] * 0.0722,
    );
  }
  bins = histogram(gray);
}
function draw() {
  const lookup = Array.from({ length: 256 }, (_, i) =>
    comparing ? i : mapTone(tones, inverted ? 255 - i : i),
  );
  const img = g.createImageData(print.width, print.height);
  for (let j = 0; j < gray.length; j++) {
    const i = j * 4,
      v = lookup[gray[j]];
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  $("size").textContent = print.width + " × " + print.height;
  const max = Math.max(...bins);
  let bars = "";
  bins.forEach((v, i) => {
    const h = Math.sqrt(v / max) * 174;
    bars +=
      '<rect x="' +
      i * 8 +
      '" y="' +
      (255 - h) +
      '" width="7" height="' +
      h +
      '" fill="#46554d"/>';
  });
  let guides = "";
  for (const n of [0, 64, 128, 192, 255])
    guides +=
      '<path d="M' +
      n +
      " 0v256M0 " +
      n +
      'h256" stroke="#828c76" opacity=".37"/>';
  const list = [0, ...tones, 255],
    xs = [0, 64, 128, 192, 255];
  let art =
    '<rect width="256" height="256" fill="#222b27"/>' +
    bars +
    guides +
    '<polyline fill="none" stroke="#f8a975" stroke-width="3" points="' +
    list.map((v, i) => xs[i] + "," + (255 - v)).join(" ") +
    '"/>';
  tones.forEach(
    (v, i) =>
      (art +=
        '<circle cx="' +
        xs[i + 1] +
        '" cy="' +
        (255 - v) +
        '" r="' +
        (i === active ? 8 : 6) +
        '" fill="' +
        (i === active ? "#ffcd9c" : "#f9ede0") +
        '" stroke="#2d302c" stroke-width="2"/>'),
  );
  $("chart").innerHTML = art;
  $("tone").value = tones[active];
  $("level").textContent = tones[active] + " / 255";
  $("handle").selectedIndex = active;
  $("compare").setAttribute("aria-pressed", String(comparing));
  $("invert").setAttribute("aria-pressed", String(inverted));
}
function adjust(v) {
  tones[active] = Math.max(0, Math.min(255, Math.round(v)));
  comparing = false;
  $("recipe").selectedIndex = -1;
  draw();
}
$("chart").onpointerdown = (e) => {
  const p = position(e, $("chart"));
  active = Math.max(0, Math.min(2, Math.round(p.x / 64) - 1));
  $("chart").setPointerCapture(e.pointerId);
  adjust(255 - p.y);
};
$("chart").onpointermove = (e) => {
  if ($("chart").hasPointerCapture(e.pointerId))
    adjust(255 - position(e, $("chart")).y);
};
$("tone").oninput = (e) => adjust(+e.target.value);
$("handle").onchange = (e) => {
  active = e.target.selectedIndex;
  draw();
};
$("recipe").onchange = (e) => {
  tones = [...recipes[e.target.value]];
  comparing = false;
  draw();
};
$("invert").onclick = () => {
  inverted = !inverted;
  comparing = false;
  draw();
};
$("compare").onclick = () => {
  comparing = !comparing;
  draw();
};
$("download").onclick = () => {
  comparing = false;
  draw();
  print.toBlob((b) => {
    if (b) download(b, "darkroom-print.png");
  }, "image/png");
};
$("file").onchange = async (e) => {
  const id = ++ticket,
    file = e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  try {
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 12 * 1024 * 1024
    )
      throw Error();
    const image = new Image();
    image.src = url;
    await image.decode();
    if (id !== ticket) return;
    const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
    print.width = Math.max(1, Math.round(image.width * scale));
    print.height = Math.max(1, Math.round(image.height * scale));
    g.fillStyle = "white";
    g.fillRect(0, 0, print.width, print.height);
    g.drawImage(image, 0, 0, print.width, print.height);
    capture();
    comparing = false;
    $("caption").textContent = file.name;
    $("status").textContent = "Photograph loaded locally.";
    draw();
  } catch {
    if (id === ticket)
      $("status").textContent =
        "Choose a readable PNG, JPEG or WebP under 12 MB. Your current print is still here.";
  } finally {
    URL.revokeObjectURL(url);
    e.target.value = "";
  }
};
function restore() {
  ticket++;
  landscape();
  capture();
  tones = [...recipes["Silver print"]];
  comparing = false;
  inverted = false;
  active = 1;
  $("recipe").selectedIndex = 0;
  $("caption").textContent = "Stillwater · study no. 1";
  $("status").textContent = "";
  draw();
}
$("restore").onclick = restore;
restore();
