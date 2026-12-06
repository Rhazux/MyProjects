const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { nextDrawing, difference } = require("./scene-difference.cjs");
const surface = (p) => p.locator("#exhibit");
async function drag(page, coords) {
  const node = surface(page);
  await node.scrollIntoViewIfNeeded();
  const box = await node.boundingBox();
  const at = ([x, y]) => [
    box.x + (x * box.width) / 1000,
    box.y + (y * box.height) / 600,
  ];
  await page.mouse.move(...at(coords[0]));
  await page.mouse.down();
  try {
    for (const pt of coords.slice(1))
      await page.mouse.move(...at(pt), { steps: 6 });
  } finally {
    await page.mouse.up();
  }
}
async function set(page, id, value) {
  await page.locator("#" + id).fill(String(value));
}
async function brush(page) {
  await set(page, "width", 90);
  for (let i = 0; i < 5; i++)
    await drag(page, [
      [149, 210],
      [268, 210],
      [268, 244],
      [149, 244],
      [149, 280],
      [268, 280],
      [270, 311],
      [149, 311],
    ]);
}
async function action(page, slug) {
  switch (slug) {
    case "strata-fault":
      await drag(page, [
        [561, 306],
        [557, 223],
      ]);
      break;
    case "fossil-brush":
      await brush(page);
      break;
    case "dye-column":
      await page.locator("#dip").click();
      await page.waitForFunction(() =>
        document.querySelector("#reading").textContent.match(/(?:[1-6]\.\d) s/),
      );
      break;
    case "section-salon":
      await drag(page, [
        [240, 245],
        [333, 317],
      ]);
      break;
    case "blink-observatory":
      await set(page, "period", 235);
      break;
    case "soap-junction":
      await drag(page, [
        [204, 158],
        [127, 236],
        [147, 305],
      ]);
      break;
    case "quake-desk":
      await page.locator("#pulse").click();
      await page.waitForFunction(() => {
        const n = document
          .querySelector("#reading")
          .textContent.match(/excursion ([\d.]+)/);
        return n && Number(n[1]) > 3;
      });
      break;
    default:
      throw Error("Unknown nature workshop " + slug);
  }
}
async function exercise(page, slug) {
  const canvas = surface(page),
    artwork = async () => {
      const png = await canvas.evaluate((surface) =>
        surface.toDataURL("image/png"),
      );
      return createHash("sha256").update(png).digest("hex");
    },
    original = await artwork(),
    shot = () => canvas.screenshot(),
    before = await shot();
  await action(page, slug);
  const after = await nextDrawing(page, canvas, before);
  assert((await difference(page, before, after)) > 25);
  const click = (id) => page.locator("#" + id).click(),
    read = () => page.locator("#reading").innerText(),
    msg = () => page.locator("#status").innerText();
  switch (slug) {
    case "strata-fault":
      assert(Number(await page.locator("#throw").inputValue()) < 0);
      await set(page, "bore", 420);
      await click("sample");
      assert.match(await read(), /core from bore 420/);
      await click("match");
      assert.match(await read(), /aligned/);
      break;
    case "fossil-brush":
      await click("catalog");
      assert.match(await read(), /[1-3] \/ 3/);
      await click("guide");
      await canvas.focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Space");
      break;
    case "dye-column":
      await click("lift");
      assert.match(await read(), /2 retained/);
      await click("clear");
      await click("dip");
      assert.match(await msg(), /Add a pigment/);
      await click("blue");
      await click("dip");
      assert.match(await read(), /water strip/);
      break;
    case "section-salon":
      await click("pin");
      assert.match(await read(), /pinned outline/);
      await page.locator("#solid").selectOption("octa");
      await click("centre");
      assert.match(await read(), /vertices/);
      break;
    case "blink-observatory":
      await click("guess");
      assert.match(await msg(), /Period recovered/);
      await set(page, "date", 1235);
      await click("observe");
      assert.match(await read(), /35 measurements/);
      await page.locator("#target").selectOption("1");
      assert.match(await read(), /34 measurements/);
      break;
    case "soap-junction":
      await click("retain");
      assert.match(await read(), /traced/);
      await page.locator("#pair").selectOption("1");
      assert.match(await read(), /AD \/ BC/);
      await canvas.focus();
      await page.keyboard.press("4");
      await page.keyboard.press("ArrowLeft");
      assert.match(await read(), /Pin D/);
      break;
    case "quake-desk":
      await click("pin");
      assert.match(await msg(), /trace pinned/);
      await set(page, "damping", 30);
      await drag(page, [
        [269, 454],
        [331, 451],
        [228, 449],
      ]);
      break;
  }
  const dl = page.waitForEvent("download");
  await click("save");
  assert.equal((await dl).suggestedFilename(), slug + ".png");
  await click("reset");
  assert.equal(
    await artwork(),
    original,
    "reset restores the illustrated starting state",
  );
}
exercise.preview = async (page, slug) => {
  await action(page, slug);
  if (slug === "fossil-brush") {
    for (const [x, y] of [
      [421, 344],
      [580, 218],
    ])
      for (let i = 0; i < 3; i++)
        await drag(page, [
          [x - 65, y - 32],
          [x + 65, y - 32],
          [x + 65, y],
          [x - 65, y],
          [x - 65, y + 32],
          [x + 65, y + 32],
        ]);
    await page.locator("#catalog").click();
    await set(page, "width", 24);
  }
  if (slug === "soap-junction") {
    await page.locator("#pair").selectOption("1");
    await page.waitForTimeout(600);
  }
  if (slug === "dye-column") await page.waitForTimeout(1400);
  if (slug === "quake-desk") await page.waitForTimeout(450);
};
module.exports = exercise;
