const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { difference } = require("./scene-difference.cjs");

async function gesture(page, start, end = start) {
  const stage = page.locator("#exhibit");
  await stage.scrollIntoViewIfNeeded();
  const b = await stage.boundingBox();
  const xy = ([x, y]) => [
    b.x + (b.width * x) / 800,
    b.y + (b.height * y) / 490,
  ];
  await page.mouse.move(...xy(start));
  await page.mouse.down();
  await page.mouse.move(...xy(end), { steps: 8 });
  await page.mouse.up();
}
async function status(page, part) {
  await page.waitForFunction(
    (text) => document.querySelector("#status").textContent.includes(text),
    part,
  );
}
async function changed(page, action) {
  const stage = page.locator("#exhibit");
  const before = await stage.screenshot();
  await action();
  const after = await stage.screenshot();
  assert.ok(
    (await difference(page, before, after)) > 85,
    "The illustrated subject must visibly change.",
  );
}
const exercises = {
  async "bellows-alley"(page) {
    await page.locator("#clear").click();
    await page.locator("#reed1").click();
    await changed(page, async () => {
      await gesture(page, [430, 215], [635, 215]);
      await status(page, "1 stroke");
    });
    await gesture(page, [635, 215], [481, 215]);
    await status(page, "2 strokes");
    await page.locator("#play").click();
    await status(page, "Phrase complete");
    for (const i of [0, 1, 2]) await page.locator("#reed" + i).click();
    await gesture(page, [400, 214], [489, 214]);
    const download = page.waitForEvent("download");
    await page.locator("#saveAudio").click();
    const wav = await download;
    assert.equal(wav.suggestedFilename(), "concertina-phrase.wav");
    const bytes = await fs.readFile(await wav.path());
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WAVE");
    assert.equal(bytes.readUInt32LE(40), bytes.length - 44);
    assert.ok(bytes.subarray(44).some((b) => b !== 0));
    assert.ok(
      bytes.subarray(bytes.length - 1000).every((b) => b === 0),
      "The final unvoiced stroke is a rest.",
    );

    return [800, 490];
  },
  async "heddle-house"(page) {
    await page.locator("#clear").click();
    await page.locator("#thread").selectOption("basket");
    await page.locator("#s2").click();
    await page.locator("#yarn").selectOption("#346c76");
    await changed(page, async () => {
      await page.locator("#throw").click();
      await status(page, "Pick 1 woven");
    });
    await page.locator("#s0").click();
    await page.locator("#throw").click();
    await status(page, "Pick 2 woven");
    await page.locator("#unpick").click();
    await status(page, "1 pick remains");
    return [532, 43];
  },
  async "morph-table"(page) {
    await changed(page, async () => {
      await gesture(page, [221, 70], [197, 96]);
      await page.locator("#mix").fill("24");
    });
    await page.locator("#target").selectOption("7");
    assert.equal(await page.locator("#target").inputValue(), "7");
    await changed(page, () => page.locator("#mix").fill("84"));
    await page.locator("#rematch").click();
    assert.equal(
      await page.locator("#source").inputValue(),
      await page.locator("#target").inputValue(),
    );
    return [800, 490];
  },
  async "seam-surgeon"(page) {
    await page.locator("#remove").click();
    await changed(page, () => gesture(page, [340, 148], [354, 303]));
    await changed(page, async () => {
      await page.locator("#cut").click();
      await status(page, "154 pixels wide");
    });
    await page.locator("#undo").click();
    await status(page, "restored");
    await page.locator("#scene").selectOption("canyon");
    await page.locator("#cut").click();
    await status(page, "154 pixels wide");
    return [154, 96];
  },
  async "time-slit"(page) {
    await page.locator("#set").selectOption("reef");
    await page.locator("#dir").selectOption("-1");
    await gesture(page, [415, 124], [493, 124]);
    await changed(page, async () => {
      await page.locator("#step").click();
      await status(page, "8 columns exposed");
    });
    assert.equal(await page.locator("#dir").isDisabled(), true);
    await page.locator("#rate").selectOption("105");
    await page.locator("#run").click();
    await status(page, "Film developed");
    return [360, 100];
  },
  async "territory-atlas"(page) {
    await changed(page, () => gesture(page, [179, 188], [263, 189]));
    await page.locator("#plant").click();
    await gesture(page, [610, 140]);
    await status(page, "founded");
    assert.equal(await page.locator("#site option").count(), 6);
    await changed(page, () => page.locator("#bias").fill("140"));
    await page.locator("#name").fill("Starling");
    assert.equal(
      await page.locator("#site option:checked").textContent(),
      "Starling",
    );
    return [800, 490];
  },
};
module.exports = async (page, slug) => {
  const size = await exercises[slug](page);
  const event = page.waitForEvent("download");
  await page.locator("#save").click();
  const item = await event;
  assert.match(item.suggestedFilename(), /\.png$/);
  const png = await fs.readFile(await item.path());
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], size);
  await page.locator("#reset").click();
  assert.ok((await page.locator("#status").innerText()).length > 12);
};
module.exports.preview = async (page, slug) => {
  if (slug === "seam-surgeon") {
    await page.locator("#protect").click();
    await gesture(page, [482, 146], [482, 216]);
  }
};
