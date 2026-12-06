const $ = Making.el,
  board = $("exhibit");
const shapes = {
  Wave: "M-13 4Q-9 -10 -3 0T10 0M-13 10Q-9 -4 -3 6T10 6",
  Star: "M0 -13L3 -4 13 -4 5 2 8 12 0 6 -8 12 -5 2 -13 -4 -3 -4Z",
  Shell:
    "M-13 4Q-14 -7 -8 -9Q0 -17 8 -9Q14 -7 13 4L2 12H-2ZM-8 -7L0 8M0 -11V8M8 -7L0 8",
  Leaf: "M-9 10Q-13 -6 11 -12Q13 5 -9 10ZM-9 10L7 -7",
  Orbit: "M-13 0Q0 -10 13 0Q0 10 -13 0ZM-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",
};
let marks = Model.sample(),
  die = "Star",
  t = 1,
  pending = false;
const drawMark = (m) => {
  const d = shapes[m.die],
    k = m.force;
  return `<g transform="translate(${357 + m.x * 1.36} ${218 + m.y * 1.36}) rotate(${m.angle})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path transform="translate(1 ${k * 0.9})" d="${d}" stroke="#ffe59b" stroke-width="${2 + k}"/><path d="${d}" stroke="#${["", "8e6e3e", "765324", "593d20"][k]}" stroke-width="${1.4 + k * 0.7}"/></g>`;
};
function draw() {
  for (const key of ["x", "y", "angle", "force"]) $(key).disabled = pending;
  for (const b of $("dies").children) b.disabled = pending;
  const x = +$("x").value,
    y = +$("y").value,
    a = +$("angle").value,
    px = 357 + x * 1.36,
    py = 218 + y * 1.36;
  const drop = pending ? Math.sin(Math.PI * Math.min(1, t / 0.66)) * 60 : 0;
  const display = marks.map(drawMark).join("");
  board.innerHTML = `<defs><pattern id="grain" width="72" height="17" patternUnits="userSpaceOnUse"><path d="M0 5Q38 1 74 9M-10 15Q35 8 80 13" fill="none" stroke="#887452" opacity=".17"/></pattern><radialGradient id="metal" cx=".35" cy=".27" r=".84"><stop stop-color="#f8dfa1"/><stop offset=".46" stop-color="#c5a35b"/><stop offset=".84" stop-color="#b29354"/><stop offset=".98" stop-color="#ebd592"/><stop offset="1" stop-color="#90703c"/></radialGradient><linearGradient id="steel"><stop stop-color="#5a6668"/><stop offset=".35" stop-color="#d1d6ce"/><stop offset=".72" stop-color="#758481"/><stop offset="1" stop-color="#4f5956"/></linearGradient></defs>
 <rect width="760" height="450" fill="#514839"/><rect width="760" height="450" fill="url(#grain)"/>
 <rect x="36" y="34" width="684" height="378" rx="18" fill="#424640" stroke="#77745e" stroke-width="5"/> ${[
   [59, 58],
   [697, 58],
   [59, 387],
   [697, 387],
 ]
   .map(
     ([x, y]) =>
       `<circle cx="${x}" cy="${y}" r="8" fill="#797965"/><path d="M${x - 4} ${y + 4}l8 -8" stroke="#353731" stroke-width="2"/>`,
   )
   .join("")}
 <ellipse cx="361" cy="228" rx="177" ry="175" fill="#292e2a"/><circle cx="357" cy="218" r="172" fill="url(#metal)" stroke="#9e8248" stroke-width="3"/><circle cx="357" cy="218" r="154" fill="none" stroke="#95763d" stroke-width="1.5"/>
 ${Array.from({ length: 88 }, (_, i) => {
   const a = (i * Math.PI) / 44;
   return `<circle cx="${357 + 162 * Math.cos(a)}" cy="${218 + 162 * Math.sin(a)}" r="1.9" fill="#997d42"/>`;
 }).join("")}
 <g id="impressions">${display}</g><g id="tool" data-phase="${pending ? "striking" : "ready"}" transform="translate(${px} ${py})"><circle r="20" fill="none" stroke="#534737" stroke-dasharray="3 4"/><path d="${shapes[die]}" transform="rotate(${a})" stroke="#5e4729" fill="none" opacity=".68"/><g transform="translate(7 -7) rotate(34)"><rect x="-7" y="-56" width="14" height="55" rx="3" fill="url(#steel)" stroke="#384649"/><ellipse cy="-55" rx="8" ry="3" fill="#d0ccad"/></g></g>
 <g data-hammer="${drop.toFixed(2)}" transform="translate(${px + 32} ${py - 112 + drop}) rotate(-23)"><path d="M4 -7H110Q119 0 110 6H5Z" fill="#a16b41" stroke="#583c2e" stroke-width="3"/><rect x="-11" y="-19" width="26" height="38" rx="4" fill="url(#steel)" stroke="#4b5553" stroke-width="3"/></g>
 ${Making.label(62, 371, "BRASS  /  C260", { fill: "#d1c9a6" })}`;
  $("xm").value = x;
  $("ym").value = y;
  $("am").value = a + "°";
  $("undo").disabled = !marks.length || pending;
  $("measure").value = marks.length + " impressions · " + die + " die";
}
const clock = Making.player(draw);
function choose(name) {
  die = name;
  for (const b of $("dies").children)
    b.setAttribute("aria-pressed", b.textContent === name);
  draw();
}
for (const d of Model.dies) {
  const b = document.createElement("button");
  b.textContent = d;
  b.onclick = () => choose(d);
  $("dies").append(b);
}
function halt() {
  clock.stop();
  pending = false;
  t = 1;
}
$("hit").onclick = () => {
  const next = Model.stamp(
    marks,
    die,
    +$("x").value,
    +$("y").value,
    +$("angle").value,
    +$("force").value,
  );
  if (!next) {
    Studio.status(
      marks.length >= 48
        ? "The token holds 48 impressions."
        : "Move the punch inside the beaded rim.",
    );
    return;
  }
  halt();
  pending = true;
  let struck = false;
  Studio.status("Hammer descending.");
  clock.play(
    980,
    (p) => {
      t = p;
      if (p >= 0.3 && !struck) {
        marks = next;
        struck = true;
      }
    },
    () => {
      pending = false;
      Studio.status("The impression is set in the brass.");
    },
  );
};
board.onpointerdown = (e) => {
  if (pending) return;
  const p = Making.point(board, e);
  $("x").value = Math.round((p.x - 357) / 1.36);
  $("y").value = Math.round((p.y - 218) / 1.36);
  draw();
};
for (const id of ["x", "y", "angle", "force"]) $(id).oninput = draw;
$("undo").onclick = () => {
  marks.pop();
  draw();
};
$("blank").onclick = () => {
  halt();
  marks = [];
  draw();
  Studio.status("Clean brass blank ready.");
};
$("reset").onclick = () => {
  halt();
  marks = Model.sample();
  $("x").value = $("y").value = $("angle").value = 0;
  $("force").value = 2;
  choose("Star");
  Studio.status("Tide token restored.");
};
$("save").onclick = () => {
  const out = Studio.svg("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "180 41 354 354",
  });
  out.innerHTML =
    board.querySelector("defs").outerHTML +
    '<circle cx="357" cy="218" r="172" fill="url(#metal)"/>' +
    board.querySelector("#impressions").outerHTML;
  Studio.download("tide-type-token.svg", out.outerHTML, "image/svg+xml");
};
$("reset").click();
