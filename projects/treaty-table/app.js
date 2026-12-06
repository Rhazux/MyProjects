const $ = Studio.el,
  colors = ["#bc5d4a", "#547c69", "#76618f"],
  letters = ["A", "B", "C"];
let groups, names, selected, tiebreak;
function button(text, callback) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.onclick = callback;
  return b;
}
function update(clearTie = true) {
  if (clearTie) tiebreak = null;
  const result = Model.count(groups, tiebreak),
    first = result.rounds[0],
    last = result.rounds.at(-1);
  const display = $("exhibit");
  display.replaceChildren();
  const add = (tag, attrs, text) =>
    display.append(Studio.svg(tag, attrs, text));
  add("rect", { width: 640, height: 330, fill: "#f8efd9" });
  for (let y = 10; y < 330; y += 12)
    add("path", {
      d: "M0 " + y + " h640",
      stroke: "#e7ddc7",
      "stroke-width": 0.6,
    });
  add(
    "text",
    {
      x: 20,
      y: 31,
      fill: "#423f43",
      "font-family": "Georgia",
      "font-size": 23,
    },
    "First choices",
  );
  add(
    "text",
    {
      x: 620,
      y: 31,
      fill: "#423f43",
      "text-anchor": "end",
      "font-family": "Georgia",
      "font-size": 23,
    },
    result.rounds.length > 1 ? "After transfer" : "Current count",
  );
  const pos = [0, 1, 2].map((i) => 65 + 89 * i);
  const groupHeight = (g, sum) => (g.weight / sum) * 75;
  const layers = [first, last].map((r) => {
    const offsets = [0, 0, 0];
    return groups.map((g) => {
      const vote = g.order.find((i) => r.active.includes(i)),
        h = groupHeight(g, result.total);
      const p = { vote, y: pos[vote] + offsets[vote], h };
      offsets[vote] += h;
      return p;
    });
  });
  for (let i = 0; i < groups.length; i++) {
    const a = layers[0][i],
      b = layers[1][i],
      end = a.y + a.h,
      other = b.y + b.h;
    add("path", {
      d: `M100 ${a.y} C265 ${a.y} 375 ${b.y} 540 ${b.y} V${other} C375 ${other} 265 ${end} 100 ${end}Z`,
      fill: colors[a.vote],
      opacity: 0.78,
      stroke: "#f8efd9",
      "stroke-width": 1,
    });
  }
  for (const [side, r] of [
    [0, first],
    [1, last],
  ])
    for (const id of Model.ids) {
      const x = side ? 542 : 89;
      add("rect", {
        x,
        y: pos[id],
        width: 9,
        height: Math.max(1, (r.votes[id] / result.total) * 75),
        fill: colors[id],
      });
      add(
        "text",
        {
          x: side ? 560 : 15,
          y: pos[id] + 12,
          fill: "#39373e",
          "font-family": "monospace",
          "font-size": 18,
        },
        letters[id] + " · " + r.votes[id],
      );
    }
  add(
    "text",
    {
      x: 320,
      y: 318,
      "text-anchor": "middle",
      fill: "#5b5356",
      "font-family": "monospace",
      "font-size": 13,
    },
    result.total + " BALLOTS   /   " + groups.length + " VOTER GROUPS",
  );
  const plurality = Model.plurality(first)
    .map((i) => names[i])
    .join(" & ");
  $("result").textContent =
    "Plurality: " +
    plurality +
    ". Runoff: " +
    (result.winner !== null
      ? names[result.winner] + " wins."
      : result.finalTie
        ? "tied between " + result.tied.map((i) => names[i]).join(" and ") + "."
        : "choose which tied low proposal to eliminate.");
  $("ties").replaceChildren();
  if (result.winner === null && !result.finalTie)
    result.tied.forEach((i) =>
      $("ties").append(
        button("Eliminate " + names[i], () => {
          tiebreak = i;
          update(false);
        }),
      ),
    );
  if (tiebreak !== null)
    $("ties").append(button("Reconsider tiebreak", () => update()));
  $("groups").replaceChildren(
    ...groups.map((g, i) => {
      const b = button(i + 1 + " · " + g.weight, () => {
        selected = i;
        update(false);
      });
      b.setAttribute(
        "aria-label",
        "Group " + (i + 1) + ", " + g.weight + " voters",
      );
      b.setAttribute("aria-pressed", selected === i);
      return b;
    }),
  );
  const current = groups[selected];
  $("weight").value = current.weight;
  $("rank").replaceChildren(
    ...current.order.map((id, i) => {
      const row = document.createElement("div");
      row.style.setProperty("--tint", colors[id]);
      const pos = document.createElement("strong"),
        title = document.createElement("span");
      pos.textContent = i + 1 + ".";
      title.textContent = letters[id] + " · " + names[id];
      row.append(pos, title);
      for (const dir of [-1, 1]) {
        const b = button(dir < 0 ? "↑" : "↓", () => {
          current.order = Model.shift(current.order, i, dir);
          update();
          $("rank")
            .querySelectorAll("div")
            [i + dir].querySelector(
              dir < 0 ? "button:last-child" : "button:first-of-type",
            )
            .focus();
        });
        b.disabled = i + dir < 0 || i + dir > 2;
        b.setAttribute(
          "aria-label",
          "Move " + names[id] + (dir < 0 ? " up" : " down"),
        );
        row.append(b);
      }
      return row;
    }),
  );
  $("add").disabled = groups.length >= 12;
  $("remove").disabled = groups.length === 1;
}
$("weight").onchange = (e) => {
  const n = Number(e.target.value);
  if (!Number.isInteger(n) || n < 1 || n > 99) {
    Studio.status("Use a whole group size from 1 to 99.");
    update(false);
    return;
  }
  groups[selected].weight = n;
  Studio.status("Group size updated.");
  update();
};
$("add").onclick = () => {
  groups.push({ order: [0, 1, 2], weight: 1 });
  selected = groups.length - 1;
  update();
};
$("remove").onclick = () => {
  groups.splice(selected, 1);
  selected = Math.min(selected, groups.length - 1);
  update();
};
$("save").onclick = () => {
  const r = Model.count(groups, tiebreak);
  Studio.download(
    "treaty-table-count.json",
    JSON.stringify(
      {
        proposals: names,
        groups,
        plurality: Model.plurality(r.rounds[0]),
        runoff: r,
        tiebreak,
        pairwiseWinsByVoterCount: Model.pairwise(groups),
      },
      null,
      2,
    ),
    "application/json",
  );
};
function reset() {
  groups = [
    { weight: 4, order: [0, 2, 1] },
    { weight: 3, order: [1, 2, 0] },
    { weight: 2, order: [2, 1, 0] },
  ];
  names = ["Night cinema", "Jazz tent", "Lantern walk"];
  selected = 0;
  tiebreak = null;
  $("names").replaceChildren(
    ...names.map((name, i) => {
      const label = document.createElement("label"),
        input = document.createElement("input");
      label.append("Proposal " + letters[i], input);
      input.value = name;
      input.maxLength = 24;
      input.onchange = () => {
        names[i] = input.value.trim() || names[i];
        input.value = names[i];
        update(false);
      };
      return label;
    }),
  );
  update();
  Studio.status("Festival ballots restored.");
}
$("reset").onclick = reset;
reset();
