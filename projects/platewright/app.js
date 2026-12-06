const el = (id) => document.getElementById(id);
function field(name, value, step, max) {
  const label = document.createElement("label"),
    input = document.createElement("input");
  label.textContent = name;
  input.type = "number";
  input.step = step;
  input.min = "0";
  input.max = max;
  input.value = value;
  label.append(input);
  return label;
}
function addRow(kg, pairs) {
  const row = document.createElement("div");
  row.className = "row";
  const remove = document.createElement("button");
  remove.textContent = "Remove";
  remove.onclick = () => {
    row.remove();
    calculate();
  };
  row.append(
    field("Plate (kg)", kg, ".25", 1000),
    field("Pairs", pairs, 1, 20),
    remove,
  );
  el("rows").append(row);
}
function sleeves(plates) {
  const svg = el("barbell");
  svg.replaceChildren();
  function rect(x, y, width, height, fill) {
    const r = document.createElementNS(svg.namespaceURI, "rect");
    Object.entries({ x, y, width, height, fill, rx: 2 }).forEach(([k, v]) =>
      r.setAttribute(k, v),
    );
    svg.append(r);
  }
  rect(4, 67, 492, 11, "#bcc4bb");
  rect(155, 62, 190, 20, "#858e85");
  for (let x = 162; x < 337; x += 7) rect(x, 65, 2, 14, "#a4afa8");
  for (const end of [151, 343]) rect(end, 45, 7, 55, "#e2ddcd");
  const spacing = Math.min(22, 140 / Math.max(1, plates.length));
  const sizes = [...new Set(plates)];
  plates.forEach((kg, i) => {
    const height = 38 + 72 * Math.sqrt(kg / plates[0]),
      w = spacing * 0.86;
    const paint = ["#e6a759", "#8bbdba", "#caaaeb", "#e4d7a4"][
      sizes.indexOf(kg) % 4
    ];
    rect(150 - i * spacing - w, (145 - height) / 2, w, height, paint);
    rect(351 + i * spacing, (145 - height) / 2, w, height, paint);
    for (const x of [150 - i * spacing - w, 351 + i * spacing]) {
      rect(
        x,
        (145 - height) / 2 + 4,
        Math.min(3, w / 4),
        height - 8,
        "#ffffff5c",
      );
    }
  });
}
function calculate() {
  const rows = [...el("rows").children];
  el("add").disabled = rows.length >= 12;
  try {
    const inventory = rows.map((row) =>
      [...row.querySelectorAll("input")].map((input) => input.value),
    );
    const r = Platewright.solve(el("target").value, el("bar").value, inventory);
    el("status").textContent = "";
    el("total").textContent =
      r.total === null ? "Below bar mass" : r.total + " kg";
    el("verdict").textContent =
      r.total === null
        ? "No load fits at or below this target."
        : r.shortfall
          ? r.shortfall + " kg short of target."
          : "Exact target.";
    const counts = new Map();
    for (const kg of r.plates) counts.set(kg, (counts.get(kg) || 0) + 1);
    el("perSide").textContent =
      r.total === null
        ? "No feasible load"
        : [...counts].map(([kg, n]) => n + " × " + kg + " kg").join("  +  ") ||
          "Bare bar";
    sleeves(r.plates);
  } catch (error) {
    el("status").textContent = error.message + " Showing the last valid load.";
  }
}
function reset() {
  el("target").value = 110;
  el("bar").value = 20;
  el("rows").replaceChildren();
  addRow(20, 2);
  addRow(5, 1);
  calculate();
}
el("reset").onclick = reset;
el("alternate").onclick = () => {
  el("target").value = 100;
  el("bar").value = 20;
  el("rows").replaceChildren();
  addRow(25, 1);
  addRow(20, 2);
  calculate();
};
el("add").onclick = () => {
  const sizes = [
    25,
    15,
    10,
    2.5,
    1.25,
    1,
    ...Array.from({ length: 48 }, (_, i) => (i + 1) * 0.25),
  ];
  const used = [...el("rows").children].map((row) =>
    Number(row.querySelector("input").value),
  );
  addRow(
    sizes.find((kg) => !used.includes(kg)),
    1,
  );
  calculate();
  el("rows").lastElementChild.querySelector("input").focus();
};
document.querySelector(".setup").addEventListener("input", calculate);
reset();
