const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { difference } = require("./scene-difference.cjs");
const click = (p, id) => p.locator("#" + id).click();
const text = (p, id) => p.locator("#" + id).innerText();
async function art(p, fraction = 1) {
  const scene = p.locator("#exhibit");
  await scene.scrollIntoViewIfNeeded();
  const box = await scene.boundingBox();
  return p.screenshot({
    clip: {
      x: box.x,
      y: box.y,
      width: box.width * fraction,
      height: box.height,
    },
  });
}
async function visual(p, before, fraction = 1) {
  const after = await art(p, fraction);
  assert.ok(
    (await difference(p, before, after)) > 18,
    "The illustrated subject must visibly change",
  );
  return after;
}
async function pin(p) {
  await p.clock.install({ time: new Date("2026-03-01T10:00:00Z") });
  await p.clock.pauseAt(new Date("2026-03-01T10:00:01Z"));
}
async function twist(p) {
  await pin(p);
  const before = await art(p, 0.58);
  await click(p, "faceR");
  await p.clock.runFor(130);
  const mid = await visual(p, before, 0.58);
  await p.clock.runFor(350);
  await visual(p, mid, 0.58);
  assert.match(await text(p, "measure"), /1 recorded turns/);
  await click(p, "rewind");
  await p.clock.runFor(450);
  assert.match(await text(p, "measure"), /0 recorded turns · 6 uniform/);
  await click(p, "replay");
  await p.clock.runFor(450);
  assert.match(await text(p, "measure"), /1 recorded turns/);
  await click(p, "mix");
  await p.clock.runFor(2400);
  assert.match(await text(p, "measure"), /6 recorded turns/);
}
async function tangle(p) {
  for (const n of ["5", "6", "7"]) {
    await p.selectOption("#pattern", n);
    assert.match(await text(p, "measure"), /^[1-9]\d* crossings/);
  }
  await p.selectOption("#pattern", "5");
  const bead = p.locator('[data-act=bead][data-n="1"]');
  const box = await bead.boundingBox(),
    before = await art(p, 0.59);
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width / 2 + 17, box.y + box.height / 2 + 14, {
    steps: 4,
  });
  await p.mouse.up();
  await visual(p, before, 0.59);
  await click(p, "open");
  assert.match(await text(p, "measure"), /All threads run clear/);
  await click(p, "deal");
  assert.match(await text(p, "measure"), /crossings remain/);
}
async function sort(p) {
  await pin(p);
  const before = await art(p);
  await click(p, "wire2");
  await click(p, "wire4");
  assert.match(await text(p, "measure"), /4 gates/);
  await click(p, "send");
  await p.clock.runFor(520);
  const mid = await visual(p, before);
  await p.clock.runFor(500);
  await visual(p, mid);
  await p.clock.runFor(1600);
  await click(p, "prove");
  await p.clock.runFor(2400);
  assert.match(
    await p.locator("#exhibit").textContent(),
    /First counterexample/,
  );
  await click(p, "example");
  await click(p, "prove");
  await p.clock.runFor(2600);
  assert.match(await p.locator("#exhibit").textContent(), /24 \/ 24 sorted/);
}
async function error(p) {
  await p.fill("#letter", "V");
  await click(p, "dispatch");
  const before = await art(p, 0.7);
  await p.locator('[data-act=flip][data-n="4"]').click();
  await visual(p, before, 0.7);
  assert.match(await text(p, "measure"), /Upper syndrome 5/);
  await click(p, "gust");
  assert.match(await text(p, "measure"), /Upper syndrome 5 · Lower syndrome 3/);
  await click(p, "repair");
  assert.match(await text(p, "measure"), /Upper syndrome 0 · Lower syndrome 0/);
  assert.match(await p.locator("#exhibit").textContent(), /Read  V/);
}
async function loom(p) {
  await pin(p);
  const before = await art(p);
  await p.locator('[data-act=rule][data-n="0"]').click();
  await visual(p, before);
  assert.match(await text(p, "measure"), /Rule 91/);
  await click(p, "scatter");
  await click(p, "weave");
  await p.clock.runFor(960);
  assert.match(await text(p, "measure"), /2–41/);
  await click(p, "unroll");
  await p.clock.runFor(960);
  assert.match(await text(p, "measure"), /1–35/);
}
async function tile(p) {
  const before = await art(p, 0.56);
  await p.selectOption("#type", "2");
  await p.locator('[data-act=place][data-n="0"]').click();
  await visual(p, before, 0.56);
  assert.match(await text(p, "measure"), /4 fixed blocks/);
  await p.selectOption("#type", "0");
  await p.locator('[data-act=place][data-n="1"]').click();
  assert.match(await text(p, "measure"), /Mismatch/);
  await click(p, "undo");
  await click(p, "complete");
  assert.match(await text(p, "measure"), /25 fixed blocks.*Consistent/);
  const map = await art(p, 0.56);
  await p.selectOption("#type", "2");
  await click(p, "edgeflip");
  await visual(p, map, 0.56);
}
async function knight(p) {
  await pin(p);
  const before = await art(p, 0.57);
  await p.locator('[data-act=bed][data-n="8"]').click();
  await p.clock.runFor(160);
  const mid = await visual(p, before, 0.57);
  await p.clock.runFor(420);
  await visual(p, mid, 0.57);
  assert.match(await text(p, "measure"), /2 planted beds/);
  await p.locator('[data-act=bed][data-n="0"]').click();
  assert.match(await text(p, "measure"), /2 planted beds/);
  await click(p, "mode");
  await p.locator('[data-act=bed][data-n="3"]').click();
  assert.match(await text(p, "measure"), /3 stones/);
  await click(p, "mode");
  await click(p, "replay");
  await p.clock.runFor(650);
  assert.match(await text(p, "status"), /entire tour/);
  await p.emulateMedia({ reducedMotion: "reduce" });
  const tours = require("../projects/knight-garden/core.js").exampleTours;
  for (const [name, route] of Object.entries(tours)) {
    await p.selectOption("#plan", name);
    for (const n of route.slice(1))
      await p.locator('[data-act=bed][data-n="' + n + '"]').click();
    assert.match(await text(p, "measure"), /Full garden in bloom/);
    assert.match(await text(p, "status"), /Garden complete/);
  }
}
const jobs = {
  "twist-archive": twist,
  "tangle-clinic": tangle,
  "counterflow-sort": sort,
  "error-post": error,
  "cellular-loom": loom,
  "tile-treaty": tile,
  "knight-garden": knight,
};
module.exports = async (p, slug) => {
  const initial = await text(p, "measure");
  await jobs[slug](p);
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    click(p, "save"),
  ]);
  assert.equal(file.suggestedFilename(), slug + ".svg");
  const svg = await fs.readFile(await file.path(), "utf8");
  assert.match(svg, /viewBox="0 0 760 450"/);
  assert.match(svg, /<(path|rect|circle) /);
  await click(p, "reset");
  assert.equal(await text(p, "measure"), initial);
};
module.exports.preview = async (p, slug) => {
  if (slug === "twist-archive") {
    await click(p, "mix");
    await p.waitForFunction(() =>
      document.querySelector("#measure").textContent.startsWith("6 recorded"),
    );
    await p.waitForTimeout(420);
  }
  if (slug === "counterflow-sort") {
    await click(p, "example");
    await click(p, "send");
    await p.waitForTimeout(900);
  }
  if (slug === "error-post") await click(p, "gust");
  if (slug === "tile-treaty") {
    await click(p, "complete");
  }
  if (slug === "knight-garden") {
    for (const i of [8, 4, 17, 28, 20, 7]) {
      await p.locator('[data-act=bed][data-n="' + i + '"]').click();
      await p.waitForTimeout(430);
    }
  }
};
