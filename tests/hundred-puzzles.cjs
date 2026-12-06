const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { difference } = require("./scene-difference.cjs");
const click = (p, id) => p.locator("#" + id).click();
const text = (p, id) => p.locator("#" + id).innerText();
const shot = (p) => p.locator("#exhibit").screenshot();
const act = (p, type, i) =>
  p.locator('[data-act="' + type + '"][data-n="' + i + '"]').click();
async function changed(p, before) {
  const after = await shot(p);
  assert.ok(
    (await difference(p, before, after)) > 20,
    "The artwork must change after the visitor's action.",
  );
  return after;
}
async function pin(p) {
  await p.clock.install({ time: new Date("2026-03-01T10:00:00Z") });
  await p.clock.pauseAt(new Date("2026-03-01T10:00:01Z"));
}
async function word(p, w) {
  await p.fill("#word", w);
  await p.locator("#word").press("Enter");
}
async function ladder(p) {
  const a = await shot(p);
  await word(p, "CORD");
  await changed(p, a);
  await word(p, "xxxx");
  assert.match(await text(p, "status"), /unvisited word/);
  for (const w of ["CARD", "WARD", "WARM"]) await word(p, w);
  assert.match(await text(p, "measure"), /Arrived · shortest 4/);
  await p.fill("#start", "LOAD");
  await p.fill("#goal", "ROAD");
  await click(p, "new");
  await word(p, "ROAD");
  assert.match(await text(p, "measure"), /Arrived · shortest 1/);
}
async function picross(p) {
  await p.selectOption("#sample", "blank");
  const a = await shot(p);
  const cells = [0, 1, 6, 12, 17];
  for (const i of cells) await act(p, "cell", i);
  await changed(p, a);
  await click(p, "solve");
  await p.selectOption("#tool", "-1");
  await act(p, "cell", 4);
  await p.selectOption("#tool", "1");
  for (const i of cells) await act(p, "cell", i);
  await click(p, "check");
  assert.match(await text(p, "status"), /Patch complete/);
  await click(p, "undo");
  assert.doesNotMatch(await text(p, "measure"), /complete/);
}
async function prefix(p) {
  await pin(p);
  const a = await shot(p);
  await click(p, "cheap");
  await changed(p, a);
  await click(p, "cheap");
  assert.match(await text(p, "measure"), /9 encoded bits/);
  await click(p, "send");
  await p.clock.runFor(950);
  const b = await shot(p);
  await p.clock.runFor(1800);
  await changed(p, b);
  assert.match(await text(p, "measure"), /received BANANA/);
  await click(p, "undo");
  assert.match(await text(p, "measure"), /2 roots/);
  await p.fill("#message", "ZZZ");
  await click(p, "load");
  assert.match(await text(p, "status"), /different A–Z/);
}
async function doors(p) {
  await pin(p);
  const a = await shot(p);
  await act(p, "door", 0);
  await p.clock.runFor(230);
  const b = await changed(p, a);
  await p.clock.runFor(500);
  await changed(p, b);
  await click(p, "switch");
  assert.match(await text(p, "measure"), /prize behind/);
  await click(p, "batch");
  await click(p, "next");
  assert.match(await text(p, "measure"), /100 paired trials/);
  await p.selectOption("#count", "5");
  await click(p, "restart");
  assert.equal(await p.locator("[data-act=door]").count(), 5);
  await p.fill("#seed", "0");
  await click(p, "restart");
  assert.match(await text(p, "status"), /whole seed/);
}
async function district(p) {
  const a = await shot(p);
  await click(p, "blocks");
  await changed(p, a);
  assert.match(await text(p, "measure"), /amber 2 · teal 2/);
  await p.selectOption("#ward", "3");
  await act(p, "precinct", 0);
  assert.match(await text(p, "measure"), /Draft map/);
  await click(p, "undo");
  assert.match(await text(p, "measure"), /Valid map/);
  await click(p, "stripes");
  assert.match(await text(p, "measure"), /amber 3 · teal 1/);
}
async function market(p) {
  await pin(p);
  const a = await shot(p);
  await click(p, "step");
  await p.clock.runFor(195);
  const b = await changed(p, a);
  await p.clock.runFor(550);
  await changed(p, b);
  await click(p, "run");
  await p.clock.runFor(4000);
  assert.match(await text(p, "measure"), /Stable market/);
  await click(p, "swap");
  assert.match(await text(p, "measure"), /blocking pairs/);
  await p.selectOption("#person", "3");
  await p.selectOption("#rank", "1");
  await click(p, "up");
  assert.match(await text(p, "measure"), /0 offers/);
  await click(p, "run");
  await p.clock.runFor(5000);
  assert.match(await text(p, "measure"), /Stable market/);
}
async function lantern(p) {
  await pin(p);
  await click(p, "cross");
  assert.match(await text(p, "status"), /Select one or two/);
  const plan = [[0, 1], [0], [2, 3], [1], [0, 1]];
  for (let i = 0; i < plan.length; i++) {
    for (const w of plan[i]) await click(p, "w" + w);
    const a = i === 0 ? await shot(p) : null;
    await click(p, "cross");
    if (i === 0) {
      await p.clock.runFor(400);
      const b = await changed(p, a);
      await p.clock.runFor(650);
      await changed(p, b);
    } else await p.clock.runFor(1050);
  }
  assert.match(
    await text(p, "measure"),
    /All four across · 17 minutes · fastest 17/,
  );
  await click(p, "back");
  await click(p, "hint");
  assert.equal(await p.locator("#walkers [aria-pressed=true]").count(), 2);
  await p.fill("#times", "1,0,9,10");
  await click(p, "apply");
  assert.match(await text(p, "status"), /four whole times/);
}
const exercises = {
  "letter-ladder": ladder,
  "patchwork-picross": picross,
  "prefix-parade": prefix,
  "door-number-three": doors,
  "district-desk": district,
  "market-match": market,
  "lantern-crossing": lantern,
};
module.exports = async (p, slug) => {
  const entry = await p.locator("#exhibit").innerHTML();
  await exercises[slug](p);
  const [saved] = await Promise.all([
    p.waitForEvent("download"),
    click(p, "save"),
  ]);
  assert.equal(saved.suggestedFilename(), slug + ".svg");
  const svg = await fs.readFile(await saved.path(), "utf8");
  assert.match(svg, /<svg /);
  assert.match(svg, /<path /);
  assert.match(svg, /0 0 760 450/);
  await click(p, "reset");
  assert.equal(
    await p.locator("#exhibit").innerHTML(),
    entry,
    "Reset restores the original illustration",
  );
};
module.exports.preview = async (p, slug) => {
  if (slug === "letter-ladder") {
    for (const w of ["CORD", "CARD", "WARD"]) await word(p, w);
  }
  if (slug === "patchwork-picross") {
    await click(p, "solve");
    for (const i of [0, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13])
      await act(p, "cell", i);
  }
  if (slug === "prefix-parade") {
    await click(p, "cheap");
    await click(p, "cheap");
    await click(p, "send");
    await p.waitForTimeout(1150);
  }
  if (slug === "door-number-three") {
    await click(p, "batch");
    await act(p, "door", 1);
    await p.waitForTimeout(700);
    await click(p, "switch");
  }
  if (slug === "district-desk") await click(p, "blocks");
  if (slug === "market-match") {
    await click(p, "run");
    await p.waitForFunction(() =>
      document.querySelector("#measure").textContent.includes("Stable market"),
    );
  }
  if (slug === "lantern-crossing") {
    await click(p, "w0");
    await click(p, "w1");
    await click(p, "cross");
    await p.waitForFunction(() =>
      document.querySelector("#measure").textContent.includes("far bank"),
    );
    await click(p, "w0");
    await click(p, "cross");
    await p.waitForTimeout(570);
  }
};
