const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { difference } = require("./scene-difference.cjs");
const click = (p, id) => p.locator("#" + id).click();
const fill = (p, id, v) => p.locator("#" + id).fill(String(v));
const message = (p) => p.locator("#status").innerText();
async function art(p, box = [25, 55, 600, 350]) {
  const image = await p.locator("#exhibit").evaluate((src, [x, y, w, h]) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.getContext("2d").drawImage(src, x, y, w, h, 0, 0, w, h);
    return c.toDataURL("image/png");
  }, box);
  return Buffer.from(image.split(",")[1], "base64");
}
async function drag(p, pts) {
  const node = p.locator("#exhibit");
  await node.scrollIntoViewIfNeeded();
  const b = await node.boundingBox(),
    at = ([x, y]) => [b.x + (b.width * x) / 800, b.y + (b.height * y) / 490];
  await p.mouse.move(...at(pts[0]));
  await p.mouse.down();
  try {
    for (const t of pts.slice(1)) await p.mouse.move(...at(t), { steps: 4 });
  } finally {
    await p.mouse.up();
  }
}
async function changed(p, before, box) {
  assert.ok(
    (await difference(p, before, await art(p, box))) >= 18,
    "The illustrated subject must change",
  );
}
async function exported(p, wav = false) {
  const [f] = await Promise.all([p.waitForEvent("download"), click(p, "save")]);
  const bytes = await fs.readFile(await f.path());
  if (wav) {
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.readUInt32LE(40), bytes.length - 44);
    assert.ok(bytes.subarray(44).some(Boolean));
  } else {
    assert.equal(bytes.toString("ascii", 1, 4), "PNG");
    assert.ok(bytes.readUInt32BE(16) >= 80 && bytes.readUInt32BE(20) >= 56);
  }
  return bytes;
}
async function cleanDrawingExport(page, unfinishedTear = false) {
  const clean = await exported(page);
  const scene = page.locator("#exhibit");
  await scene.focus();
  await scene.press("ArrowRight");
  assert.ok(await page.locator(".drawing-cursor").isVisible());
  if (unfinishedTear) {
    await scene.press("Space");
    await scene.press("Shift+ArrowLeft");
    await scene.press("Shift+ArrowLeft");
  }
  assert.ok(
    clean.equals(await exported(page)),
    "The exported artwork must exclude drawing guides",
  );
  await scene.focus();
  assert.ok(
    await page.locator(".drawing-cursor").isVisible(),
    "The keyboard hand must be available after saving",
  );
  if (unfinishedTear) {
    await scene.press("Space");
    assert.ok(
      !clean.equals(await exported(page)),
      "A completed paper tear must appear in the export",
    );
  }
}
const jobs = {
  "torn-horizon": async (p) => {
    await cleanDrawingExport(p, true);
    const before = await art(p);
    await drag(p, [
      [60, 230],
      [160, 160],
      [240, 195],
      [390, 226],
      [580, 150],
      [725, 214],
    ]);
    await changed(p, before);
    assert.match(await message(p), /sheet added/);
    await click(p, "place");
    await drag(p, [
      [340, 220],
      [340, 271],
    ]);
    assert.ok(+(await p.locator("#lift").inputValue()) > 30);
    await click(p, "front");
    await click(p, "remove");
    await exported(p);
  },
  "nib-foundry": async (p) => {
    await click(p, "blank");
    await cleanDrawingExport(p);
    const before = await art(p);
    await fill(p, "angle", -30);
    await drag(p, [
      [110, 290],
      [135, 180],
      [167, 142],
      [179, 200],
      [239, 273],
      [276, 207],
    ]);
    await changed(p, before);
    const marked = await art(p);
    await click(p, "undo");
    await changed(p, marked);
    await click(p, "sample");
    await exported(p);
  },
  "spectral-score": async (p) => {
    await click(p, "clear");
    await click(p, "play");
    assert.match(await message(p), /Paint a band/);
    const before = await art(p);
    await drag(p, [
      [85, 318],
      [160, 262],
      [330, 290],
      [420, 216],
      [615, 138],
    ]);
    await changed(p, before);
    const idle = await art(p);
    await click(p, "play");
    await p.waitForTimeout(330);
    await changed(p, idle);
    await click(p, "stop");
    await exported(p, true);
  },
  "pop-up-parade": async (p) => {
    const before = await art(p);
    await drag(p, [
      [490, 267],
      [310, 261],
      [246, 266],
    ]);
    await changed(p, before);
    assert.ok(+(await p.locator("#open").inputValue()) < 43);
    await fill(p, "open", 180);
    await fill(p, "depth", 74);
    await click(p, "add");
    await click(p, "remove");
    await click(p, "remove");
    await click(p, "remove");
    await click(p, "remove");
    await fill(p, "depth", 34);
    await click(p, "add");
    assert.equal(await p.locator("#depth").inputValue(), "34");
    await exported(p);
  },
  "foley-footsteps": async (p) => {
    await click(p, "clear");
    await click(p, "save");
    assert.match(await message(p), /Add a cue/);
    const before = await art(p);
    await click(p, "run");
    await p.waitForFunction(() => +document.getElementById("time").value >= 37);
    await click(p, "shoe");
    await click(p, "stop");
    await changed(p, before);
    await fill(p, "time", 271);
    await click(p, "latch");
    await click(p, "early");
    await exported(p, true);
  },
  "anamorphic-room": async (p) => {
    const before = await art(p);
    await drag(p, [
      [245, 225],
      [467, 194],
    ]);
    await changed(p, before);
    await click(p, "align");
    assert.equal(await p.locator("#eye").inputValue(), "0");
    await fill(p, "sign", "");
    await click(p, "stamp");
    assert.match(await message(p), /Enter lettering/);
    await fill(p, "sign", "MINT");
    await click(p, "stamp");
    await changed(p, before);
    await exported(p);
  },
  "dither-quilt": async (p) => {
    const box = [409, 86, 360, 252],
      before = await art(p, box);
    await p.locator("#method").selectOption("ordered");
    await changed(p, before, box);
    await fill(p, "rows", 0);
    await click(p, "save");
    assert.match(await message(p), /Print at least one/);
    await click(p, "next");
    assert.equal(await p.locator("#rows").inputValue(), "1");
    await click(p, "all");
    await click(p, "palette");
    await exported(p);
  },
  "exquisite-relay": async (p) => {
    await cleanDrawingExport(p);
    await click(p, "new");
    await click(p, "save");
    assert.match(await message(p), /Unfold/);
    const before = await art(p);
    await drag(p, [
      [164, 190],
      [194, 237],
      [237, 175],
      [277, 225],
      [311, 194],
    ]);
    await changed(p, before);
    await click(p, "pass");
    await click(p, "stamp");
    await click(p, "pass");
    await click(p, "stamp");
    await click(p, "pass");
    assert.match(await message(p), /revealed/);
    await exported(p);
  },
};
module.exports = async (p, slug) => {
  const initial = await message(p);
  await jobs[slug](p);
  await click(p, "reset");
  assert.equal(await message(p), initial);
};
module.exports.preview = async (p, slug) => {
  if (slug === "spectral-score") {
    await click(p, "rise");
  }
  if (slug === "foley-footsteps") {
    await fill(p, "time", 242);
    await click(p, "select");
  }
  if (slug === "pop-up-parade") {
    await fill(p, "open", 151);
    await fill(p, "depth", 76);
  }
  if (slug === "anamorphic-room") {
    await fill(p, "eye", 22);
  }
  if (slug === "dither-quilt") {
    await click(p, "all");
  }
};
