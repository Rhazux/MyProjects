const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const caves = require("../projects/cavern-call/core.js");
const maps = require("../projects/map-mender/core.js");
const courier = require("../projects/clockwork-courier/core.js");
const attr = (p, s, k) => p.locator(s).first().getAttribute(k);
const frame = (p) => p.locator("#exhibit").screenshot({ animations: "allow" });
async function changed(p, before) {
  assert.notDeepEqual(
    await frame(p),
    before,
    "Artwork should change on the stage",
  );
}
async function press(p, s) {
  await p.locator(s).evaluate((b) => b.click());
}
async function save(p) {
  const [f] = await Promise.all([
    p.waitForEvent("download"),
    p.locator("#export").click(),
  ]);
  return fs.readFile(await f.path(), "utf8");
}
async function clock(p) {
  await p.clock.install({ time: new Date("2026-03-01T10:00:00Z") });
  await p.clock.pauseAt(new Date("2026-03-01T10:00:01Z"));
}
async function playTime(p, ms) {
  await p.clock.runFor(ms);
}
function pathTo(cave, from, goal) {
  const todo = [{ p: from, path: [] }],
    seen = new Set([from.x + "," + from.y]);
  for (const item of todo) {
    if (item.p.x + "," + item.p.y === goal) return item.path;
    for (const dir of Object.keys(caves.directions)) {
      const p = caves.advance(cave, item.p, dir),
        k = p && p.x + "," + p.y;
      if (p && !seen.has(k)) {
        seen.add(k);
        todo.push({ p, path: [...item.path, dir] });
      }
    }
  }
  throw Error("No path to " + goal);
}
async function cavern(p) {
  await clock(p);
  await press(p, "#reset");
  await playTime(p, 1900);
  const dark = await frame(p);
  await p.locator("#ping").click();
  await playTime(p, 340);
  const r = Number(await attr(p, "[data-echo]", "r"));
  assert.ok(r > 25);
  await changed(p, dark);
  await playTime(p, 250);
  assert.ok(Number(await attr(p, "[data-echo]", "r")) > r);
  const start = await attr(p, "#bat", "transform");
  await p.locator("#exhibit").focus();
  await p.keyboard.press("ArrowRight");
  await playTime(p, 130);
  const flying = await attr(p, "#bat", "transform");
  assert.notEqual(flying, start);
  await playTime(p, 200);
  assert.notEqual(await attr(p, "#bat", "transform"), flying);
  for (const layout of [0, 1]) {
    await p.selectOption("#cave", String(layout));
    await press(p, "#reset");
    const cave = caves.start(layout);
    let pos = cave.entrance;
    for (const target of [
      ...cave.crystals,
      cave.entrance.x + "," + cave.entrance.y,
    ]) {
      for (const dir of pathTo(cave, pos, target)) {
        await press(p, '[data-dir="' + dir + '"]');
        await playTime(p, 310);
        pos = caves.advance(cave, pos, dir);
      }
    }
    assert.match(await p.locator("#status").innerText(), /Survey complete/);
  }
  const csv = await save(p);
  assert.ok(csv.includes(",crystal"));
  assert.ok(csv.trim().endsWith(",entrance"));
}
async function ants(p) {
  await clock(p);
  await press(p, "#reset");
  const empty = await frame(p),
    first = await attr(p, '[data-ant="0"]', "transform");
  await p.locator("#run").click();
  await playTime(p, 600);
  assert.notEqual(await attr(p, '[data-ant="0"]', "transform"), first);
  await changed(p, empty);
  await playTime(p, 8500);
  await p.locator("#run").click();
  const value = await p.locator("#measure").innerText();
  assert.match(value, /[1-9]\d* grains delivered/);
  const paused = await attr(p, '[data-ant="1"]', "transform");
  await playTime(p, 250);
  assert.equal(await attr(p, '[data-ant="1"]', "transform"), paused);
  await p.locator("#scent").click();
  await p.locator("#place").click();
  const csv = await save(p);
  assert.ok(csv.split("\n")[1].endsWith(",2"));
  await p.locator("#food").click();
  await p.locator("#place").click();
  assert.equal(await p.locator("#patch option").count(), 3);
}
async function cable(p) {
  await clock(p);
  await press(p, "#reset");
  const initial = await attr(p, "#cabin", "transform"),
    img = await frame(p);
  await p.locator("#dispatch").click();
  await playTime(p, 660);
  const airborne = await attr(p, "#cabin", "transform");
  assert.notEqual(airborne, initial);
  await changed(p, img);
  await p.locator("#dispatch").click();
  await playTime(p, 500);
  assert.equal(await attr(p, "#cabin", "transform"), airborne);
  await p.locator("#dispatch").click();
  await playTime(p, 4950);
  assert.match(await p.locator("#status").innerText(), /east platform/);
  await p.locator("#dispatch").click();
  await playTime(p, 4950);
  assert.equal(await attr(p, "#cabin", "transform"), initial);
  await p.locator("#height").fill("14");
  await p.locator("#dispatch").click();
  await playTime(p, 4950);
  assert.match(await p.locator("#status").innerText(), /touched the hillside/);
  const csv = (await save(p)).trim().split("\n");
  assert.equal(csv.length, 666);
  assert.ok(csv.slice(1).some((l) => Number(l.split(",")[3]) <= 0));
}
async function kaleido(p) {
  await clock(p);
  await press(p, "#reset");
  const first = await frame(p),
    start = await attr(p, "#rim", "transform");
  await p.locator("#spin").click();
  await playTime(p, 530);
  assert.notEqual(await attr(p, "#rim", "transform"), start);
  await changed(p, first);
  await playTime(p, 3000);
  assert.equal(await attr(p, "#rim", "transform"), start);
  await p.locator("#add").click();
  await p.locator("#sectors").fill("8");
  assert.equal(await p.locator("#mirrors use").count(), 16);
  const svg = await save(p);
  const check = await p.evaluate((s) => {
    const d = new DOMParser().parseFromString(s, "image/svg+xml");
    return [
      !!d.querySelector("parsererror"),
      d.querySelectorAll("#glassSector > g").length,
      d.querySelectorAll("#mirrors use").length,
    ];
  }, svg);
  assert.deepEqual(check, [false, 6, 16]);
}
async function map(p) {
  await clock(p);
  await press(p, "#reset");
  const deal = maps.deal(41);
  const first = await frame(p),
    start = await attr(p, '[data-piece="0"]', "transform");
  await p.locator("#cw").click();
  await playTime(p, 150);
  assert.notEqual(await attr(p, '[data-piece="0"]', "transform"), start);
  await changed(p, first);
  await playTime(p, 280);
  deal[0].rotation = (deal[0].rotation + 1) % 4;
  await p.locator("#bay").selectOption(String((deal[0].tile + 1) % 6));
  await p.locator("#lay").click();
  await playTime(p, 620);
  assert.match(await p.locator("#status").innerText(), /do not match/);
  for (const v of deal) {
    await p.selectOption("#piece", String(v.slot));
    for (let i = 0; i < (4 - v.rotation) % 4; i++) {
      await press(p, "#cw");
      await playTime(p, 400);
    }
    await p.selectOption("#bay", String(v.tile));
    await press(p, "#lay");
    await playTime(p, 400);
  }
  assert.equal(await p.locator('[data-fixed="true"]').count(), 6);
  assert.match(await p.locator("#measure").innerText(), /chart complete/);
  const svg = await save(p);
  assert.equal((svg.match(/data-fixed="true"/g) || []).length, 6);
  await p.locator("#seed").fill("0");
  await p.locator("#reset").click();
  assert.match(await p.locator("#status").innerText(), /whole shuffle seed/);
}
async function museum(p) {
  await clock(p);
  await press(p, "#example");
  const initial = await attr(p, "#courier", "transform"),
    img = await frame(p);
  await p.locator("#run").click();
  await playTime(p, 140);
  const moving = await attr(p, "#courier", "transform");
  assert.notEqual(moving, initial);
  await changed(p, img);
  for (const i of [0, 1]) {
    await p.locator("#floor").selectOption({ index: i });
    await press(p, "#example");
    await press(p, "#run");
    await playTime(p, 1000 + courier.parse(courier.examples[i]).length * 380);
    assert.match(await p.locator("#status").innerText(), /Delivery complete/);
  }
  const log = await save(p);
  assert.match(log, /WALL-R/);
  assert.match(log, /Delivery complete/);
  await p.fill("#code", "FLAP");
  assert.match(await p.locator("#status").innerText(), /Unknown punch/);
  await p.fill("#code", "F");
  await p.locator("#step").click();
  await playTime(p, 450);
  assert.match(await p.locator("#status").innerText(), /met a wall/);
}
const jobs = {
  "cavern-call": cavern,
  "ant-atlas": ants,
  "cable-car": cable,
  "kaleido-stage": kaleido,
  "map-mender": map,
  "clockwork-courier": museum,
};
module.exports = async (p, slug) => {
  if (jobs[slug]) await jobs[slug](p);
};
module.exports.preview = async (p, slug) => {
  if (slug === "cavern-call") {
    await p.locator("#reach").fill("6");
    await p.locator("#ping").click();
    await p.waitForTimeout(740);
  } else if (slug === "cable-car") {
    await p.locator("#dispatch").click();
    await p.waitForTimeout(1500);
    await p.locator("#dispatch").click();
  } else if (slug === "ant-atlas") {
    await p.locator("#run").click();
    await p.waitForTimeout(1650);
    await p.locator("#run").click();
  } else if (slug === "clockwork-courier") {
    await p.locator("#run").click();
    await p.waitForTimeout(1700);
    await p.locator("#stop").click();
  }
};
