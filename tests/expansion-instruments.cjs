const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

async function exported(page, button) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.locator(button).click(),
  ]);
  return fs.readFile(await file.path());
}
async function setRange(page, id, value) {
  await page.locator(id).evaluate((el, v) => {
    el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
}
async function glass(p) {
  await p.getByRole("button", { name: "Alto", exact: true }).click();
  await setRange(p, "#fill", 0);
  assert.match(await p.locator("#measure").innerText(), /392.0 Hz/);
  await setRange(p, "#fill", 100);
  assert.match(await p.locator("#measure").innerText(), /265.7 Hz/);
  await p.locator("#record").click();
  await p.locator("#sustain").focus();
  await p.keyboard.down("Space");
  await p.waitForTimeout(170);
  await p.keyboard.up("Space");
  await p.locator("#record").click();
  assert.equal(await p.locator("#score").innerText(), "Alto");
  const wav = await exported(p, "#save");
  assert.equal(wav.toString("ascii", 8, 12), "WAVE");
  assert.ok(wav.length > 9000);
  const energy = wav.subarray(44).some((byte) => byte !== 0);
  assert.ok(energy);
  await p.locator("#reset").click();
  assert.match(
    await p.locator("#score").innerText(),
    /Alto · Bell · Flute · Pearl/,
  );
}
async function darkroom(p) {
  await p.locator("#recipe").selectOption({ label: "Linear proof" });
  const src = await p.locator("#print").evaluate((c) => c.toDataURL());
  await p.locator("#invert").click();
  assert.notEqual(
    await p.locator("#print").evaluate((c) => c.toDataURL()),
    src,
  );
  await p.locator("#compare").click();
  assert.equal(await p.locator("#print").evaluate((c) => c.toDataURL()), src);
  await p.locator("#recipe").selectOption({ label: "Deep matte" });
  assert.equal(await p.locator("#level").innerText(), "104 / 255");
  await setRange(p, "#tone", 210);
  assert.equal(await p.locator("#level").innerText(), "210 / 255");
  const png = await exported(p, "#download");
  assert.equal(png.readUInt32BE(16), 720);
  assert.equal(png.readUInt32BE(20), 450);
  await p.locator("#file").setInputFiles({
    name: "my-print.png",
    mimeType: "image/png",
    buffer: png,
  });
  await p.locator("#caption").filter({ hasText: "my-print.png" }).waitFor();
  await p.locator("#file").setInputFiles({
    name: "broken.png",
    mimeType: "image/png",
    buffer: Buffer.from("x"),
  });
  await p.locator("#status").filter({ hasText: "current print" }).waitFor();
  assert.equal(await p.locator("#caption").innerText(), "my-print.png");
  await p.locator("#restore").click();
}
async function wind(p) {
  await p.locator("#px").fill("300");
  await p.locator("#py").fill("170");
  await p.locator("#release").click();
  assert.match(await p.locator("#status").innerText(), /inside the solid/);
  await p.locator("#px").fill("28");
  await p.locator("#py").fill("98");
  await p.locator("#release").click();
  assert.match(await p.locator("#readout").innerText(), /^1 \/ 12/);
  await p.locator("summary").click();
  await p.locator("#vertices").fill("200,130 300,108 345,210");
  await p.locator("#apply").click();
  assert.match(
    await p.locator("#status").innerText(),
    /Custom test article fitted/,
  );
  await p.locator("#vertices").fill("1,1 2,2");
  await p.locator("#apply").click();
  assert.match(await p.locator("#status").innerText(), /3–120/);
  await setRange(p, "#angle", 10);
  assert.equal(await p.locator("#deg").innerText(), "10°");
  const svg = (await exported(p, "#save")).toString();
  assert.match(svg, /id="tunnel"/);
  assert.match(svg, /#ffbf6a/);
  await p.locator("#undo").click();
  assert.match(await p.locator("#readout").innerText(), /^0 \/ 12/);
  await p.locator("#restore").click();
}
async function words(p) {
  const readChoice = (label) =>
    p.locator("#choices").getByRole("button", { name: label });
  assert.ok(await readChoice(/Open the postbox/).isDisabled());
  await readChoice(/Walk to the willow/).click();
  await readChoice(/Return to the postbox/).click();
  await readChoice(/Open the postbox/).click();
  assert.equal(await p.locator("#title").innerText(), "Undelivered");
  await p.locator("#restart").click();
  await readChoice(/Follow the canal/).click();
  assert.equal(await p.locator("#title").innerText(), "Downstream");
  await p.locator("#restart").click();
  await readChoice(/Walk to the willow/).click();
  await readChoice(/Signal the boat/).click();
  assert.equal(await p.locator("#title").innerText(), "A light in reply");
  await p.locator("#add").click();
  await p.locator("#name").fill("My ending");
  await p.locator("#update").click();
  const added = await p.locator("#node").inputValue();
  await p.locator("#node").selectOption("a");
  await p.locator("#target").selectOption(added);
  await p.locator("#edge").fill("Read my ending");
  await p.locator("#graft").click();
  await readChoice(/Read my ending/).click();
  assert.equal(await p.locator("#title").innerText(), "My ending");
  const json = await exported(p, "#save");
  const story = JSON.parse(json);
  assert.equal(story.nodes.length, 6);
  await p.locator("#reset").click();
  await p.locator("#file").setInputFiles({
    name: "my.story.json",
    mimeType: "application/json",
    buffer: json,
  });
  await p.locator("#status").filter({ hasText: "Story opened" }).waitFor();
  await readChoice(/Read my ending/).click();
  await p.locator("#file").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await p.locator("#status").filter({ hasText: "Invalid story" }).waitFor();
  assert.equal(await p.locator("#title").innerText(), "My ending");
  // Markup-like story content is printable prose in the reader, map, editor and file.
  const title = '<i data-proof="art">A&B</i>';
  const prose = 'On a card: <b data-proof="line">"Hello" & goodbye</b>.';
  const gift = '<u data-proof="token">X</u>';
  await p.locator("#node").selectOption("a");
  await p.locator("#name").fill(title);
  await p.locator("#prose").fill(prose);
  await p.locator("#gift").fill(gift);
  await p.locator("#update").click();
  assert.equal(await p.locator("#title").textContent(), title);
  assert.equal(await p.locator("#body").textContent(), prose);
  assert.ok((await p.locator("#pocket").textContent()).includes(gift));
  assert.equal(
    await p.locator('#map g[data-node="a"] title').textContent(),
    title,
  );
  assert.equal(await p.locator('#node option[value="a"]').textContent(), title);
  assert.equal(await p.locator("[data-proof]").count(), 0);
  const literalBook = JSON.parse(await exported(p, "#save"));
  assert.equal(literalBook.nodes[0].text, prose);
  literalBook.nodes[0].choices[0].label = title;
  literalBook.nodes[0].choices[0].need = gift;
  await p.locator("#file").setInputFiles({
    name: "literal-words.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(literalBook)),
  });
  await p.locator("#status").filter({ hasText: "Story opened" }).waitFor();
  assert.equal(await p.locator("#name").inputValue(), title);
  assert.equal(await p.locator("#prose").inputValue(), prose);
  assert.equal(
    await p.locator("#choices button").first().textContent(),
    title + " →",
  );
  assert.ok((await p.locator("#branches").textContent()).includes(gift));
  assert.equal(await p.locator("[data-proof]").count(), 0);
  const exportedAgain = JSON.parse(await exported(p, "#save"));
  assert.deepEqual(exportedAgain, literalBook);
  await p.locator("#reset").click();
}
async function marble(p) {
  await p.locator("#finish").click();
  assert.match(await p.locator("#result").innerText(), /C4 → E4 → G4/);
  await p.locator("#bx").fill("39");
  await p.locator("#fit").click();
  assert.match(await p.locator("#status").innerText(), /left-to-right/);
  await p.locator("#cx").fill("390");
  await p.locator("#cy").fill("50");
  await p.locator("#hang").click();
  await p.locator("#finish").click();
  assert.match(await p.locator("#result").innerText(), /E4 → G4/);
  assert.doesNotMatch(await p.locator("#result").innerText(), /C4/);
  const svg = (await exported(p, "#save")).toString();
  assert.match(svg, /<polyline/);
  assert.match(svg, /data-rail=/);
  await p.locator("#newRail").click();
  assert.equal(await p.locator("#rail option").count(), 4);
  await p.locator("#removeRail").click();
  assert.equal(await p.locator("#rail option").count(), 3);
  await p.locator("#reset").click();
}
const actions = {
  "overtone-glass": glass,
  "pocket-darkroom": darkroom,
  "wind-tunnel": wind,
  "word-grafts": words,
  "marble-escapement": marble,
};
module.exports = async function exercise(page, slug) {
  if (!Object.hasOwn(actions, slug))
    throw Error("Unknown instrument project " + slug);
  await actions[slug](page);
};
