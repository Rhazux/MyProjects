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
let book = example(),
  states = [initialState(book)],
  editing = book.start,
  serial = 0,
  request = 0;
const node = (id) => book.nodes.find((n) => n.id === id);
const escapeText = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
function setMessage(text) {
  $("status").textContent = text;
}
function choose(index) {
  if (states.length >= 300) {
    setMessage("This reading has 300 stops. Retrace or begin again.");
    return;
  }
  const next = advance(book, states.at(-1), index);
  if (next) {
    states.push(next);
    reader();
  }
}
function reader() {
  const state = states.at(-1),
    n = node(state.id);
  $("place").textContent =
    "READING · " + String(states.length).padStart(2, "0");
  $("title").textContent = n.title;
  $("body").textContent = n.text;
  $("choices").replaceChildren();
  n.choices.forEach((c, i) => {
    const b = document.createElement("button");
    const locked = c.need && !state.tokens.includes(c.need);
    b.textContent = c.label + (locked ? " · needs " + c.need : " →");
    b.disabled = !!locked;
    b.onclick = () => choose(i);
    $("choices").append(b);
  });
  if (!n.choices.length) {
    const end = document.createElement("em");
    end.textContent = "End of this branch.";
    $("choices").append(end);
  }
  $("pocket").textContent =
    "Keepsakes · " + (state.tokens.join(", ") || "none");
  $("back").disabled = states.length === 1;
  drawMap();
}
function drawMap() {
  const positions = new Map(),
    layers = new Map([[book.start, 0]]),
    queue = [book.start];
  for (let i = 0; i < queue.length; i++)
    for (const c of node(queue[i]).choices)
      if (!layers.has(c.to)) {
        layers.set(c.to, layers.get(queue[i]) + 1);
        queue.push(c.to);
      }
  let extra = Math.max(...layers.values()) + 1;
  for (const n of book.nodes) if (!layers.has(n.id)) layers.set(n.id, extra);
  const max = Math.max(1, ...layers.values());
  for (let level = 0; level <= max; level++) {
    const row = book.nodes.filter((n) => layers.get(n.id) === level);
    row.forEach((n, i) =>
      positions.set(n.id, [
        61 + (level * 515) / max,
        59 + ((i + 1) * 212) / (row.length + 1),
      ]),
    );
  }
  let art =
    '<defs><pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#bbccb1" opacity=".25"/></pattern></defs><rect width="640" height="320" fill="#1e3b32"/><rect width="640" height="320" fill="url(#dots)"/><g stroke="#c3bb81" opacity=".35" fill="none"><path d="M12 56V14h45m526 0h44v42M12 264v42h45m526 0h44v-42"/></g>';
  for (const n of book.nodes) {
    const [x, y] = positions.get(n.id);
    for (const c of n.choices) {
      const [u, v] = positions.get(c.to);
      let d;
      if (n.id === c.to) d = "M" + x + " " + y + "c-42-68 48-68 0 0";
      else if (u <= x)
        d =
          "M" +
          x +
          " " +
          y +
          "Q" +
          (x + u) / 2 +
          " " +
          (Math.min(y, v) - 112) +
          " " +
          u +
          " " +
          v;
      else
        d =
          "M" +
          x +
          " " +
          y +
          "C" +
          (x + u) / 2 +
          " " +
          y +
          " " +
          (x + u) / 2 +
          " " +
          v +
          " " +
          u +
          " " +
          v;
      art +=
        '<path d="' +
        d +
        '" stroke="' +
        (c.need ? "#dca575" : "#98ae7e") +
        '" stroke-dasharray="' +
        (c.need ? "5 5" : "none") +
        '" stroke-width="2.2" fill="none"/>';
    }
  }
  for (const n of book.nodes) {
    const [x, y] = positions.get(n.id),
      here = states.at(-1).id === n.id;
    art +=
      '<g data-node="' +
      escapeText(n.id) +
      '" transform="translate(' +
      x +
      " " +
      y +
      ')"><title>' +
      escapeText(n.title) +
      '</title><path d="M-10 2Q-22-20 1-27Q13-13 1-2Q16-18 25-8Q18 7 3 6" fill="' +
      (here ? "#dfa66d" : "#77966d") +
      '"/><circle r="' +
      (here ? 10 : 7) +
      '" fill="' +
      (here ? "#edd69e" : "#c3d0a6") +
      '" stroke="#25392a" stroke-width="2"/><text y="25" text-anchor="middle" fill="#f3edcf" font-size="12">' +
      escapeText(n.title.length > 16 ? n.title.slice(0, 14) + "…" : n.title) +
      "</text></g>";
  }
  $("map").innerHTML = art;
}
function editor() {
  const n = node(editing);
  for (const id of ["node", "target"]) {
    const el = $(id);
    el.replaceChildren();
    for (const n of book.nodes) el.add(new Option(n.title, n.id));
  }
  $("node").value = editing;
  $("name").value = n.title;
  $("gift").value = n.gift;
  $("prose").value = n.text;
  $("delete").disabled = editing === book.start;
  $("branches").replaceChildren();
  n.choices.forEach((c, i) => {
    const row = document.createElement("div"),
      label = document.createElement("span"),
      cut = document.createElement("button");
    label.textContent =
      c.label + " → " + node(c.to).title + (c.need ? " · needs " + c.need : "");
    cut.textContent = "Cut";
    cut.setAttribute("aria-label", "Cut " + c.label);
    cut.onclick = () => {
      n.choices.splice(i, 1);
      refresh("Choice removed.");
    };
    row.append(label, cut);
    $("branches").append(row);
  });
}
function refresh(message) {
  states = [initialState(book)];
  editor();
  reader();
  setMessage(message);
}
$("node").onchange = (e) => {
  editing = e.target.value;
  editor();
};
$("map").onclick = (e) => {
  const n = e.target.closest("[data-node]");
  if (n) {
    editing = n.dataset.node;
    editor();
  }
};
$("update").onclick = () => {
  if (!$("name").value.trim()) {
    setMessage("Give this passage a title.");
    return;
  }
  Object.assign(node(editing), {
    title: $("name").value.trim(),
    gift: $("gift").value.trim(),
    text: $("prose").value,
  });
  refresh("Passage saved. Reading begins again.");
};
$("add").onclick = () => {
  if (book.nodes.length >= 32) {
    setMessage("A story holds up to 32 passages.");
    return;
  }
  let id;
  do {
    id = "leaf" + ++serial;
  } while (node(id));
  book.nodes.push({
    id,
    title: "Untitled passage",
    text: "Write the next moment.",
    gift: "",
    choices: [],
  });
  editing = id;
  refresh("Passage added. Graft it to an existing passage when ready.");
};
$("delete").onclick = () => {
  if (removePassage(book, editing)) {
    editing = book.start;
    refresh("Passage and its incoming branches removed.");
  }
};
$("graft").onclick = () => {
  const n = node(editing),
    label = $("edge").value.trim();
  if (!label) {
    setMessage("Give the choice a few words.");
    return;
  }
  if (n.choices.length >= 4) {
    setMessage(
      "Each passage holds four choices. Cut one before grafting another.",
    );
    return;
  }
  n.choices.push({
    label,
    to: $("target").value,
    need: $("need").value.trim(),
  });
  $("edge").value = "";
  $("need").value = "";
  refresh("New choice grafted.");
};
$("restart").onclick = () => {
  states = [initialState(book)];
  reader();
};
$("back").onclick = () => {
  if (states.length > 1) states.pop();
  reader();
};
$("reset").onclick = () => {
  request++;
  book = example();
  editing = book.start;
  refresh("Original canal story restored.");
};
$("save").onclick = () =>
  download(
    new Blob([JSON.stringify(book, null, 2)], { type: "application/json" }),
    "word-grafts.story.json",
  );
$("file").onchange = async (e) => {
  const ticket = ++request,
    file = e.target.files[0];
  if (!file) return;
  try {
    if (file.size > 110000) throw Error();
    const loaded = JSON.parse(await file.text());
    if (!valid(loaded)) throw Error();
    if (ticket !== request) return;
    book = loaded;
    editing = book.start;
    refresh("Story opened.");
  } catch {
    if (ticket === request)
      setMessage("Invalid story file. Your open story is still here.");
  } finally {
    e.target.value = "";
  }
};
refresh("");
