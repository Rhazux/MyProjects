const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
async function download(p, id) {
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.locator("#" + id).click(),
  ]);
  return fs.readFile(await file.path(), "utf8");
}
async function svgReport(p, source) {
  return p.evaluate((s) => {
    const d = new DOMParser().parseFromString(s, "image/svg+xml");
    return {
      invalid: !!d.querySelector("parsererror"),
      animated: d.querySelectorAll("animate").length,
      shapes: d.querySelectorAll("path,rect,ellipse,circle").length,
      title: d.querySelector("title")?.textContent,
    };
  }, source);
}
async function stagePoint(p, x, y) {
  await p.locator("#stage").scrollIntoViewIfNeeded();
  const box = await p.locator("#stage").boundingBox();
  return {
    x: box.x + (x * box.width) / 800,
    y: box.y + (y * box.height) / 440,
  };
}
async function fly(p) {
  assert.ok(await p.locator("#export").isDisabled());
  await p.locator("#throw").click();
  await p.locator("#finish").click();
  assert.match(
    await p.locator("#readout").innerText(),
    /15\.39 m · Grove landing/,
  );
  const first = (await download(p, "export")).trim().split("\n");
  assert.equal(first[0], "seconds,distance_m,height_m");
  assert.equal(Number(first.at(-1).split(",")[2]), 0);
  await p.locator("#fold").selectOption("dart");
  const a = await stagePoint(p, 420, 135),
    b = await stagePoint(p, 245, 190);
  await p.mouse.move(a.x, a.y);
  await p.mouse.down();
  await p.mouse.move(b.x, b.y, { steps: 5 });
  await p.mouse.up();
  await p.locator("#finish").click();
  assert.match(await p.locator("#log").innerText(), /glider.*dart/);
  assert.notEqual(
    (await download(p, "export")).trim().split("\n").at(-1),
    first.at(-1),
  );
  await p.locator("#reset").click();
  assert.ok(await p.locator("#export").isDisabled());
}
async function grow(p) {
  assert.match(await p.locator("#detail").innerText(), /Bare soil/);
  await p.locator("#species").selectOption("fern");
  await p.locator("#sow").click();
  await p.locator("#sow").click();
  assert.match(await p.locator("#status").innerText(), /occupied/);
  await p.locator("#day").click();
  assert.match(await p.locator("#detail").innerText(), /growth 2\/6/);
  for (let i = 0; i < 4; i++) await p.locator("#mist").click();
  assert.match(await p.locator("#readout").innerText(), /100%/);
  await p.locator("#week").click();
  const csv = (await download(p, "export")).trim().split("\n");
  assert.equal(csv.length, 10);
  assert.equal(Number(csv.at(-1).split(",")[0]), 8);
  await p.locator("#reset").click();
  assert.match(await p.locator("#readout").innerText(), /^Day 0/);
}
async function dominoes(p) {
  for (let i = 0; i < 10; i++) await p.locator("#step").click();
  assert.match(await p.locator("#readout").innerText(), /11 of 13 fallen/);
  await p.locator("#stamp").click();
  for (let i = 0; i < 12; i++) await p.locator("#step").click();
  assert.match(await p.locator("#readout").innerText(), /14 of 14 fallen/);
  const d = await svgReport(p, await download(p, "export"));
  assert.equal(d.invalid, false);
  assert.ok(d.shapes > 100);
  await p.locator("#clear").click();
  assert.ok(await p.locator("#tip").isDisabled());
  await p.locator("#stage").focus();
  await p.keyboard.press("Space");
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("Space");
  await p.keyboard.press("Delete");
  assert.match(await p.locator("#readout").innerText(), /0 of 1 fallen/);
}
async function herd(p) {
  await p.locator("#drive").click();
  assert.equal(await p.locator("#drive").getAttribute("aria-pressed"), "true");
  await p.locator("#call").click();
  await p.locator("#run").click();
  await p.locator("#run").click();
  for (const which of ["west", "east"]) {
    await p.locator("#roost").selectOption(which);
    const goal = which === "west" ? [100, 91] : [705, 108];
    // Read a bird's visible transform and put the lantern a little ahead of it.
    let arrived = false;
    for (let second = 0; second < 150; second++) {
      const out = await p
        .locator('[data-bird][data-settled="false"]')
        .first()
        .evaluateAll((nodes) => {
          if (!nodes.length) return null;
          const m = nodes[0].transform.baseVal.consolidate().matrix;
          return [m.e, m.f];
        });
      if (!out) {
        arrived = true;
        break;
      }
      const [x, y] = out;
      let target = goal;
      if (which === "east" && x < 500) target = [520, 345];
      else if (which === "east" && x < 720 && y > 180) target = [740, 219];
      const a = Math.atan2(target[1] - y, target[0] - x),
        q = await stagePoint(
          p,
          Math.max(15, Math.min(785, x + 85 * Math.cos(a))),
          Math.max(15, Math.min(425, y + 85 * Math.sin(a))),
        );
      await p.mouse.click(q.x, q.y);
      // The step button is out of the viewport when the mobile stage is visible.
      await p.locator("#step").evaluate((button) => button.click());
    }
    assert.ok(arrived, which);
    assert.match(await p.locator("#readout").innerText(), /14 \/ 14 roosted/);
    const csv = (await download(p, "export")).trim().split("\n");
    assert.equal(csv.length, 15);
    assert.ok(csv.slice(1).every((row) => row.endsWith("true," + which)));
  }
  await p.locator("#reset").click();
  assert.match(await p.locator("#readout").innerText(), /0 \/ 14/);
}
async function perform(p) {
  await p.locator("#upper").fill("84");
  await p.locator("#lower").fill("45");
  await p.locator("#ear").fill("36");
  await p.locator("#add").click();
  assert.match(await p.locator("#readout").innerText(), /^4/);
  await p.locator("#reel button").first().click();
  assert.equal(await p.locator("#upper").inputValue(), "42");
  await p.locator("#reel button").nth(1).click();
  assert.equal(await p.locator("#ear").inputValue(), "36");
  await p.locator("#play").click();
  assert.ok(await p.locator("#replace").isDisabled());
  await p.locator("#play").click();
  const d = await svgReport(p, await download(p, "export"));
  assert.equal(d.invalid, false);
  assert.equal(d.animated, 24);
  assert.match(d.title, /performance/);
  for (let i = 0; i < 3; i++) await p.locator("#delete").click();
  assert.ok(await p.locator("#delete").isDisabled());
}
const jobs = {
  "glider-post": fly,
  "terrarium-tides": grow,
  "domino-dispatch": dominoes,
  "flock-window": herd,
  "shadow-theatre": perform,
};
module.exports = async (p, slug) => {
  if (jobs[slug]) await jobs[slug](p);
};
