const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
async function download(page, id) {
  const wait = page.waitForEvent("download");
  await page.locator("#" + id).click();
  const result = await wait;
  return fs.readFile(await result.path());
}
async function pixels(page, bytes, points) {
  return page.evaluate(
    async ({ data, coords }) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      return coords.map(([x, y]) => [...g.getImageData(x, y, 1, 1).data]);
    },
    { data: bytes.toString("base64"), coords: points },
  );
}
async function range(page, id, value) {
  await page.locator("#" + id).fill(String(value));
}
async function vector(page, bytes) {
  return page.evaluate((text) => {
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    if (doc.querySelector("parsererror")) throw Error("Invalid exported XML");
    return {
      paths: doc.querySelectorAll("path").length,
      mask: doc.querySelectorAll("mask").length,
      desc: doc.querySelector("desc")?.textContent,
      title: doc.querySelector("title").textContent,
    };
  }, bytes.toString());
}
async function wheel(p) {
  await p.locator("#station").selectOption("2");
  const before = await p.locator("#volume").innerText();
  await range(p, "radius", 140);
  assert.notEqual(await p.locator("#volume").innerText(), before);
  await p.locator("#glaze").selectOption("jade");
  await p.locator("#turn").click();
  await p.getByRole("button", { name: "Stop wheel" }).click();
  const svg = await vector(p, await download(p, "save"));
  assert.equal(svg.title, "Wheel-thrown vessel");
  assert.ok(svg.paths > 20);
  await p.locator("#reset").click();
  assert.equal(await p.locator("#radius").inputValue(), "124");
  const surface = p.locator("#surface");
  await surface.scrollIntoViewIfNeeded();
  const [start, end] = await surface.evaluate((node) =>
    [424, 378].map((x) => {
      const loc = new DOMPoint(x, 268).matrixTransform(node.getScreenCTM());
      return { x: loc.x, y: loc.y };
    }),
  );
  await p.mouse.move(start.x, start.y);
  await p.mouse.down();
  await p.mouse.move(end.x, end.y, { steps: 4 });
  await p.mouse.up();
  assert.ok(
    Math.abs(Number(await p.locator("#radius").inputValue()) - 78) <= 1,
  );
}
async function marble(p) {
  await p.locator("#clear").click();
  await p.locator("#ink").selectOption("2");
  await p.locator("#apply").click();
  await p.locator("#ink").selectOption("1");
  await range(p, "size", 12);
  await p.locator("#apply").click();
  const sample = await pixels(p, await download(p, "save"), [
    [240, 168],
    [263, 168],
    [3, 3],
  ]);
  assert.ok(sample[0][0] > sample[0][2]);
  assert.ok(sample[1][2] > sample[1][0]);
  assert.ok(sample[2][0] > 230);
  await p.getByRole("button", { name: "Comb", exact: true }).click();
  await p.locator("#apply").click();
  await p.getByRole("button", { name: "Curl", exact: true }).click();
  await p.locator("#apply").click();
  await p.locator("#undo").click();
  assert.match(await p.locator("#count").innerText(), /^3 of /);
}
async function cyan(p) {
  assert.ok(await p.locator("#save").isDisabled());
  assert.ok(await p.locator("#wash").isDisabled());
  await p.locator("#expose").click();
  await p.locator("#piece").selectOption("0");
  await range(p, "x", 225);
  await p.locator("#expose").click();
  await p.locator("#wash").click();
  assert.match(await p.locator("#reading").innerText(), /8 s.*washed/);
  const bytes = await download(p, "save");
  assert.equal(bytes.readUInt32BE(16), 600);
  const [outside, inside] = await pixels(p, bytes, [
    [0, 0],
    [465, 130],
  ]);
  assert.ok(outside[2] > outside[0]);
  assert.ok(inside[0] > outside[0] + 120);
  assert.ok(await p.locator("#expose").isDisabled());
  await p.locator("#reset").click();
  assert.ok(await p.locator("#wash").isDisabled());
}
async function stitch(p) {
  await p.locator("#empty").click();
  await p.locator("#pin").selectOption("0");
  await p.locator("#carry").click();
  await p.locator('[data-pin="16"] circle').nth(1).click();
  assert.match(await p.locator("#reading").innerText(), /1 stitch · 226 mm/);
  await p.locator("#carry").click();
  assert.match(await p.locator("#status").innerText(), /already/);
  const svg = await vector(p, await download(p, "save"));
  assert.equal(svg.desc, "Pin order: 1, 17");
  await p.locator("#undo").click();
  assert.match(await p.locator("#reading").innerText(), /0 mm used/);
  await range(p, "stride", 8);
  await p.locator("#cycle").click();
  assert.match(await p.locator("#status").innerText(), /closed at pin 1/);
}
async function kirigami(p) {
  await p.locator("#blank").click();
  await range(p, "position", 50);
  await p.locator("#cut").click();
  await p.locator("#cut").click();
  assert.match(await p.locator("#status").innerText(), /five percentage/);
  await p.locator("#fold").click();
  assert.ok(await p.locator("#cut").isDisabled());
  assert.match(
    await p.locator("#reading").innerText(),
    /1 snip · 6 repeats · open/,
  );
  const bytes = await download(p, "save"),
    svg = await vector(p, bytes);
  const alpha = await p.evaluate(async (encoded) => {
    const im = new Image();
    im.src = "data:image/svg+xml;base64," + encoded;
    await im.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 344;
    const g = canvas.getContext("2d");
    g.drawImage(im, 0, 0, 344, 344);
    return [
      [172, 90],
      [172, 122],
      [2, 2],
    ].map(([x, y]) => g.getImageData(x, y, 1, 1).data[3]);
  }, bytes.toString("base64"));
  assert.deepEqual(alpha, [0, 255, 0]);
  assert.equal(svg.mask, 1);
  assert.ok(svg.paths >= 12);
  await p.locator("#undo").click();
  assert.ok(await p.locator("#undo").isDisabled());
}
const jobs = {
  "wheel-thrown": wheel,
  "marbling-comb": marble,
  "cyanotype-sun": cyan,
  "stitch-trail": stitch,
  "kirigami-table": kirigami,
};
module.exports = async function exercise(page, slug) {
  if (!jobs[slug]) throw Error("Unknown craft: " + slug);
  await jobs[slug](page);
};
