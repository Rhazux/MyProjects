const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(
  require.resolve("playwright", {
    paths: [path.join(__dirname, "../projects/alibi-pod-lupou")],
  }),
);
const root = path.resolve(__dirname, ".."),
  capture = process.argv.includes("--screenshots");
const button = (p, name) => p.getByRole("button", { name, exact: true });
async function file(p, id) {
  const ready = p.waitForEvent("download");
  await p.locator(id).click();
  const d = await ready;
  return fs.readFile(await d.path());
}
async function status(p, pattern) {
  await p.locator("#status").filter({ hasText: pattern }).waitFor();
}
async function picture(p, slug, selector, doc = true) {
  if (!capture || p.viewportSize().width < 800) return;
  await p.evaluate(() => document.fonts.ready);
  if (doc) {
    const dir = path.join(root, "projects", slug, "docs/images");
    await fs.mkdir(dir, { recursive: true });
    await p.screenshot({ path: path.join(dir, "example.png"), fullPage: true });
  }
  const photo = await p.locator(selector).screenshot();
  const data = await p.evaluate(async (encoded) => {
    const im = new Image();
    im.src = "data:image/png;base64," + encoded;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 360;
    const ctx = c.getContext("2d");
    const cover = Math.max(640 / im.width, 360 / im.height);
    ctx.filter = "blur(18px)";
    ctx.drawImage(
      im,
      (640 - im.width * cover * 1.25) / 2,
      (360 - im.height * cover * 1.25) / 2,
      im.width * cover * 1.25,
      im.height * cover * 1.25,
    );
    ctx.filter = "none";
    ctx.fillStyle = "#10181633";
    ctx.fillRect(0, 0, 640, 360);
    const scale = Math.min(640 / im.width, 360 / im.height);
    ctx.drawImage(
      im,
      (640 - im.width * scale) / 2,
      (360 - im.height * scale) / 2,
      im.width * scale,
      im.height * scale,
    );
    return c.toDataURL("image/webp", 0.9).split(",")[1];
  }, photo.toString("base64"));
  const out = path.join(root, "assets/previews");
  await fs.mkdir(out, { recursive: true });
  await fs.writeFile(
    path.join(out, slug + ".webp"),
    Buffer.from(data, "base64"),
  );
}
async function shift(p) {
  await picture(p, "shift-ink", "#preview");
  await p.locator("#blank").click();
  await p.locator("#newInk").click();
  await p.locator("#grid").focus();
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("Space");
  await p.locator("#copy").click();
  const png = await file(p, "#export");
  assert.equal(png.readUInt32BE(16), 32);
  assert.equal(png.readUInt32BE(20), 16);
  const rgba = await p.evaluate(async (b) => {
    const i = new Image();
    i.src = "data:image/png;base64," + b;
    await i.decode();
    const c = document.createElement("canvas");
    c.width = i.width;
    c.height = i.height;
    const g = c.getContext("2d");
    g.drawImage(i, 0, 0);
    return [
      ...g.getImageData(8, 7, 1, 1).data,
      ...g.getImageData(24, 7, 1, 1).data,
      ...g.getImageData(0, 0, 1, 1).data,
    ];
  }, png.toString("base64"));
  assert.deepEqual(rgba, [88, 184, 255, 255, 88, 184, 255, 255, 0, 0, 0, 0]);
  await p.locator("#undo").click();
  assert.match(await p.locator("#measure").innerText(), /16 × 16/);
  await p.locator("#play").click();
  await button(p, "Pause loop").click();
  const sprite = await file(p, "#saveProject");
  await p.locator("#reset").click();
  await p
    .locator("#openProject")
    .setInputFiles({
      name: "sprite.json",
      mimeType: "application/json",
      buffer: sprite,
    });
  await status(p, /Loaded sprite/);
  assert.match(await p.locator("#measure").innerText(), /16 × 16/);
  await p
    .locator("#openProject")
    .setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
  await status(p, /Could not load sprite/);
  assert.match(await p.locator("#measure").innerText(), /16 × 16/);
}
async function water(p) {
  await p.locator("#gate").click();
  for (let i = 0; i < 18; i++) await p.locator("#step").click();
  await picture(p, "sluice-yard", "#tank");
  await p.locator("#clear").click();
  await p.locator("#radius").fill("0");
  await button(p, "Water").click();
  await p.locator("#tank").focus();
  await p.keyboard.press("Space");
  assert.match(await p.locator("#count").innerText(), /^1 water/);
  await p.locator("#step").click();
  await p.locator("#rotate").click();
  assert.match(await p.locator("#direction").innerText(), /left/);
  await p.locator("#run").click();
  await button(p, "Pause water").click();
  assert.match(await p.locator("#count").innerText(), /^1 water/);
  const tank = await file(p, "#saveTank");
  await p.locator("#clear").click();
  await p
    .locator("#openTank")
    .setInputFiles({
      name: "tank.json",
      mimeType: "application/json",
      buffer: tank,
    });
  await status(p, /Loaded tank/);
  assert.match(await p.locator("#count").innerText(), /^1 water/);
  await p
    .locator("#openTank")
    .setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
  await status(p, /Could not load/);
  assert.match(await p.locator("#count").innerText(), /^1 water/);
}
async function fold(p) {
  assert.match(await p.locator("#caption").innerText(), /8 \/ 1/);
  await picture(p, "fold-check", "#spread");
  await p.locator("#flip").click();
  assert.match(await p.locator("#caption").innerText(), /2 \/ 7/);
  await p.locator("#next").click();
  assert.match(await p.locator("#caption").innerText(), /4 \/ 5/);
  await p.locator("#titles").fill("First\nSecond\nThird");
  await p.locator("#apply").click();
  assert.match(await p.locator("#summary").innerText(), /1 blanks?/);
  await p.emulateMedia({ media: "print" });
  assert.equal(await p.locator("#printSheets .sheetSpread:visible").count(), 2);
  const pdf = await p.pdf({ preferCSSPageSize: true });
  assert.equal(
    (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length,
    2,
  );
  await p.emulateMedia({ media: "screen" });
}
async function cam(p) {
  await picture(p, "cam-sketch", ".machine");
  await p.locator("#angle").fill("135");
  assert.match(await p.locator("#reading").innerText(), /12.00 mm/);
  await p.locator("#stations input").nth(3).fill("16");
  assert.match(await p.locator("#reading").innerText(), /16.00 mm/);
  const csv = (await file(p, "#export")).toString().trim().split("\n");
  assert.equal(csv.length, 361);
  assert.equal(csv[136], "135,16.000");
  await p.locator("#run").click();
  await button(p, "Pause shaft").click();
}
async function beat(p) {
  await picture(p, "beat-mosaic", "#rings");
  await p.locator("#step").click();
  assert.match(await p.locator("#cycle").innerText(), /Step 2 of 12/);
  await button(p, "Kick step 1").click();
  assert.equal(
    await button(p, "Kick step 1").getAttribute("aria-pressed"),
    "false",
  );
  const wav = await file(p, "#export");
  assert.equal(wav.readUInt32LE(24), 22050);
  assert.equal(wav.readUInt32LE(40), 132300);
  await p.locator("#play").click();
  await button(p, "Pause rhythm").click();
  await p.locator("#tempo").fill("0");
  await p.locator("#export").click();
  await status(p, /tempo/);
}
async function cache(p) {
  await p.locator("#miss").click();
  await status(p, "Correct.");
  assert.match(await p.locator("#event").innerText(), /evicted 2/);
  await picture(p, "cache-walk", ".board");
  await p.locator("#input").fill("0 2 0 4");
  await p.locator("#policy").selectOption("FIFO");
  await p.locator("#apply").click();
  await button(p, "Read 4, block 4").click();
  assert.match(await p.locator("#event").innerText(), /evicted 0/);
  assert.match((await file(p, "#csv")).toString(), /4,4,0,miss,0/);
  await p.locator("#input").fill("broken");
  await p.locator("#apply").click();
  await status(p, /retained/);
}
async function lantern(p) {
  await picture(p, "lantern-grammar", ".night");
  await p.locator("#long").click();
  await p.locator("#send").click();
  await status(p, /No reply/);
  await p.locator("#undo").click();
  for (const answer of ["...", "-...", "---.", "...-..."]) {
    for (const c of answer)
      await p.locator(c === "." ? "#short" : "#long").click();
    await p.locator("#send").click();
    await p.waitForFunction(() => !document.getElementById("next").disabled);
    if (answer !== "...-...") await p.locator("#next").click();
  }
  await status(p, /All four/);
  await button(p, "Replay watches").click();
}
async function typecase(p) {
  await picture(p, "typecase", "#poster");
  await p.locator("#minus").click();
  assert.match(await p.locator("#proof").innerText(), /Missing T/);
  assert.ok(await p.locator("#export").isDisabled());
  await p.locator("#plus").click();
  await p.locator("#copy").fill("INK\nFAIR");
  const src = (await file(p, "#export")).toString();
  assert.ok(src.includes("http://www.w3.org/2000/svg"));
  assert.match(src, />K<\/text>/);
  await p.locator("#copy").fill("!");
  await status(p, /1–5 lines/);
}
async function subtitles(p) {
  await picture(p, "subtitle-spool", ".screen");
  const a = p.locator("#anchors input");
  await a.nth(1).fill("2");
  await a.nth(3).fill("14");
  await p.locator("#apply").click();
  await p.locator(".cue").first().click();
  assert.match(await p.locator("#clock").innerText(), /2.00 s/);
  assert.match(
    (await file(p, "#export")).toString(),
    /00:00:02,000 --> 00:00:05,000/,
  );
  await p
    .locator("#file")
    .setInputFiles({
      name: "broken.srt",
      mimeType: "text/plain",
      buffer: Buffer.from("broken"),
    });
  await status(p, /cue 1/);
  assert.equal(await p.locator(".cue").count(), 3);
  await p.locator("#play").click();
  await button(p, "Pause reel").click();
}
async function bearing(p) {
  assert.match(await p.locator("#fix").innerText(), /50.0 m \/ N 50.0/);
  await picture(p, "bearing-book", "#map");
  await p.locator("#angle").fill("315");
  assert.match(await p.locator("#fix").innerText(), /Parallel/);
  await p.locator("#reset").click();
  const svg = (await file(p, "#save")).toString();
  assert.ok(svg.includes("WREN INLET") && svg.includes("315°"));
}
async function station(p) {
  await picture(p, "platform-zero", ".board");
  assert.equal(await p.locator("#count").innerText(), "2 platforms");
  await p.locator("#delay").fill("1");
  assert.equal(await p.locator("#count").innerText(), "3 platforms");
  const report = JSON.parse((await file(p, "#export")).toString());
  assert.deepEqual(report.peak.names, ["Ash", "Birch", "Elm"]);
  await p.locator(".row input").first().fill("Birch");
  await status(p, /last valid/);
  assert.ok(await p.locator("#export").isDisabled());
}
async function old(p, slug) {
  if (slug === "patchline") {
    await p.locator("#unplug").click();
    await p.locator("#undo").click();
    assert.match(await p.locator("#trace").innerText(), /SW-07/);
    await picture(p, slug, ".cabinet", false);
  }
  if (slug === "crossfold") {
    for (const k of ["000", "100", "200"]) {
      await p.locator('[data-key="' + k + '"]').click();
    }
    assert.equal(await p.locator("#solid polygon").count(), 18);
    await picture(p, slug, ".folio", false);
  }
  if (slug === "ghost-split") {
    await p
      .locator("#crossings")
      .getByRole("button", { name: "300 m", exact: true })
      .click();
    assert.match(await p.locator("#delta").innerText(), /tied/);
    await picture(p, slug, ".replay", false);
  }
  if (slug === "platewright") {
    await p.locator("#alternate").click();
    assert.equal(await p.locator("#perSide").innerText(), "2 × 20 kg");
    await picture(p, slug, ".load", false);
  }
  if (slug === "splice-ledger") {
    await p.locator("#zoom").click();
    assert.equal(await p.locator("#origin").innerText(), "0.250 s");
    assert.match(await p.locator("#selection").innerText(), /4,000 samples/);
    await picture(p, slug, ".tape", false);
    await p.locator("#zoom").click();
    assert.equal(await p.locator("#origin").innerText(), "0.000 s");
  }
  if (slug === "alibi-pod-lupou") {
    await p.locator("#example").selectOption("identity");
    await p.locator("#sampleVerdict").click();
    assert.equal(await p.locator("#verdict").innerText(), "Inconclusive");
    assert.match(
      await p.locator("#heading-verdict").innerText(),
      /example verdict/i,
    );
    await picture(p, slug, ".intro img", false);
    await p.locator("#statement").fill("A custom claim");
    assert.ok(await p.locator("#sampleVerdict").isDisabled());
  }
}
async function main() {
  const browser = await chromium.launch();
  try {
    const jobs = {
      "shift-ink": shift,
      "sluice-yard": water,
      "fold-check": fold,
      "cam-sketch": cam,
      "beat-mosaic": beat,
      "cache-walk": cache,
      "lantern-grammar": lantern,
      typecase: typecase,
      "subtitle-spool": subtitles,
      "bearing-book": bearing,
      "platform-zero": station,
      patchline: old,
      crossfold: old,
      "ghost-split": old,
      platewright: old,
      "splice-ledger": old,
      "alibi-pod-lupou": old,
    };
    for (const width of [1100, 360]) {
      const context = await browser.newContext({
        offline: true,
        viewport: { width, height: 820 },
        locale: "en-US",
      });
      for (const [slug, exercise] of Object.entries(jobs)) {
        const p = await context.newPage(),
          errors = [];
        p.setDefaultTimeout(5000);
        p.on("pageerror", (e) => errors.push(e.message));
        p.on("request", (r) => {
          if (/^https?:/.test(r.url())) errors.push(r.url());
        });
        await p.goto(
          pathToFileURL(
            path.join(
              root,
              "projects",
              slug,
              slug === "alibi-pod-lupou" ? "public/index.html" : "index.html",
            ),
          ).href,
        );
        await exercise(p, slug);
        assert.deepEqual(errors, [], slug);
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          slug + " overflow at " + width,
        );
        await p.close();
        console.log(width, slug);
      }
      const gallery = await context.newPage();
      await gallery.goto(pathToFileURL(path.join(root, "index.html")).href);
      assert.equal(await gallery.locator("article:visible").count(), 100);
      await button(gallery, "Sound").click();
      assert.equal(await gallery.locator("article:visible").count(), 9);
      await gallery.locator("#search").fill("spool");
      assert.equal(await gallery.locator("article:visible").count(), 1);
      await gallery.locator("article:visible a").click();
      await gallery.getByRole("link", { name: /Playground/ }).click();
      assert.match(gallery.url(), /index.html$/);
      await context.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
