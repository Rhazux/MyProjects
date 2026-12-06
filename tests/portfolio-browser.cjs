// Run from the repository root. See docs/portfolio-guide.md for browser setup.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(
  require.resolve("playwright", {
    paths: [path.resolve(__dirname, "../projects/alibi-pod-lupou"), __dirname],
  }),
);
const { fixture, encode, parse } = require("../projects/splice-ledger/core.js");
const { levels } = require("../projects/crossfold/core.js");
const root = path.resolve(__dirname, "..");
const capture = process.argv.includes("--screenshots");
const button = (page, name) => page.getByRole("button", { name, exact: true });

async function screenshot(page, slug) {
  if (!capture || page.viewportSize().width < 800) return;
  const dir = path.join(root, "projects", slug, "docs", "images");
  await fs.mkdir(dir, { recursive: true });
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  });
  await page.screenshot({
    path: path.join(dir, "example.png"),
    fullPage: true,
  });
}

async function patchline(page) {
  assert.match(
    await page.locator("#trace").innerText(),
    /Desk B.*PP-02.*SW-07/,
  );
  await button(page, "Unplug lead").focus();
  await page.keyboard.press("Enter");
  assert.match(
    await page.locator("#trace").innerText(),
    /PP-02.*Open connection/,
  );
  await page.getByLabel("Switch port").selectOption("SW-04");
  await button(page, "Connect lead").click();
  assert.match(await page.locator("#trace").innerText(), /SW-04/);
  await screenshot(page, "patchline");
  await page.getByLabel("Switch port").selectOption("SW-02");
  await button(page, "Connect lead").click();
  assert.match(await page.getByRole("status").innerText(), /occupied by PP-01/);
  assert.match(await page.locator("#trace").innerText(), /SW-04/);
  await page.getByRole("combobox", { name: /^Wall outlet/ }).selectOption("0");
  assert.match(await page.locator("#trace").innerText(), /Desk A.*SW-02/);
  await button(page, "Restore classroom").click();
  assert.match(await page.locator("#trace").innerText(), /Desk B.*SW-07/);
}

async function ghost(page) {
  const jump = page.getByLabel("Jump to sample");
  for (const [distance, label] of [
    ["200", "-1.0 s · B ahead"],
    ["400", "+1.0 s · B behind"],
    ["1000", "+2.0 s · B behind"],
  ]) {
    await jump.selectOption(distance);
    assert.equal(await page.locator("#delta").innerText(), label);
  }
  const input = page.getByLabel("Distance (m)", { exact: true });
  await input.fill("300");
  await input.press("Enter");
  assert.match(await page.locator("#delta").innerText(), /tied/);
  await jump.selectOption("400");
  await screenshot(page, "ghost-split");
  await page.getByText("Replace lap data", { exact: true }).click();
  const file = (name, rows) => ({
    name,
    mimeType: "text/csv",
    buffer: Buffer.from("distance_m,time_s\n" + rows),
  });
  const lapB = page.getByLabel("Lap B CSV");
  await lapB.setInputFiles(file("short.csv", "100,5\n500,30"));
  await page.getByText(/Loaded short.csv/).waitFor();
  assert.match(await page.locator("#bounds").innerText(), /100–500/);
  const last = await page.locator("#times").innerText();
  await lapB.setInputFiles(file("damaged.csv", "100,8\n100,12"));
  await page.getByRole("status").filter({ hasText: "Row 3" }).waitFor();
  assert.equal(await page.locator("#times").innerText(), last);
  await lapB.setInputFiles(file("later-b.csv", "1200,12\n1600,20"));
  await page
    .getByRole("status")
    .filter({ hasText: "Holding later-b.csv" })
    .waitFor();
  assert.equal(await page.locator("#times").innerText(), last);
  await page
    .getByLabel("Lap A CSV")
    .setInputFiles(file("later-a.csv", "1300,11\n1700,27"));
  await page
    .getByRole("status")
    .filter({ hasText: "Loaded later-a.csv" })
    .waitFor();
  assert.match(await page.locator("#bounds").innerText(), /1300–1600/);
  await button(page, "Restore example laps").click();
  assert.match(await page.locator("#bounds").innerText(), /0–1000/);
}

async function plates(page) {
  const target = page.getByLabel("Target (kg)");
  assert.match(
    await page.locator("#perSide").innerText(),
    /2 × 20 kg.*1 × 5 kg/,
  );
  await target.fill("107.5");
  assert.equal(await page.locator("#total").innerText(), "100 kg");
  assert.match(await page.locator("#verdict").innerText(), /7.5 kg short/);
  await screenshot(page, "platewright");
  await target.fill("100");
  const masses = page.getByLabel("Plate (kg)", { exact: true }),
    pairs = page.getByLabel("Pairs", { exact: true });
  await masses.nth(0).fill("25");
  await pairs.nth(0).fill("1");
  await masses.nth(1).fill("20");
  await pairs.nth(1).fill("2");
  assert.equal(await page.locator("#perSide").innerText(), "2 × 20 kg");
  await button(page, "Remove").first().click();
  await button(page, "Remove").click();
  assert.equal(await page.locator("#total").innerText(), "20 kg");
  await target.fill("10");
  assert.match(await page.locator("#verdict").innerText(), /No load/);
  await button(page, "Add plate size").click();
  assert.equal(await masses.count(), 1);
  await button(page, "Restore rack").click();
  assert.equal(await page.locator("#total").innerText(), "110 kg");
}

async function crossfold(page) {
  const layer = page.getByLabel("Build layer");
  async function toggle(key) {
    await layer.selectOption(key[2]);
    const cell = button(
      page,
      "x " + key[0] + ", y " + key[1] + ", z " + key[2],
    );
    await cell.focus();
    await page.keyboard.press("Space");
  }
  await toggle("000");
  await button(page, "Undo move").click();
  assert.equal(await page.locator("#cells [aria-pressed=true]").count(), 0);
  for (const [i, level] of levels.entries()) {
    const cells =
      i === 3 ? level.cells.filter((key) => key !== "111") : level.cells;
    for (const [j, key] of cells.entries()) {
      await toggle(key);
      if (i === 1 && j === 3) await screenshot(page, "crossfold");
    }
    assert.match(
      await page.locator("#progress").innerText(),
      /silhouettes match/,
    );
    await button(
      page,
      i === levels.length - 1 ? "Finish collection" : "Next level",
    ).click();
  }
  assert.match(
    await page.locator("#progress").innerText(),
    /Collection complete/,
  );
  await button(page, "Replay last level").click();
  assert.match(await page.locator("#level").innerText(), /Offset tower/);
  assert.equal(await page.locator("#cells [aria-pressed=true]").count(), 0);
}

async function splice(page) {
  const status = page.getByRole("status");
  assert.match(
    await page.locator("#selection").innerText(),
    /4,000 samples · 8,000 PCM bytes/,
  );
  await screenshot(page, "splice-ledger");
  await button(page, "Audition selection").click();
  await status.filter({ hasText: "Playing selected samples." }).waitFor();
  await button(page, "Audition selection").click();
  await button(page, "Stop").click();
  await status.filter({ hasText: "Audition stopped." }).waitFor();
  const ready = page.waitForEvent("download");
  await button(page, "Export PCM WAV").click();
  const download = await ready;
  assert.equal(download.suggestedFilename(), "splice-ledger-2000-6000.wav");
  const wav = await fs.readFile(await download.path());
  const cut = parse(
    wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength),
  );
  assert.equal(wav.length, 8044);
  assert.equal(cut.rate, 8000);
  assert.deepEqual(cut.samples, fixture().samples.slice(2000, 6000));
  const file = page.getByLabel("Open WAV");
  await file.setInputFiles({
    name: "cut.wav",
    mimeType: "audio/wav",
    buffer: wav,
  });
  await status.filter({ hasText: "Loaded cut.wav" }).waitFor();
  assert.match(await page.locator("#selection").innerText(), /\[0, 4000\)/);
  await file.setInputFiles({
    name: "bad.wav",
    mimeType: "audio/wav",
    buffer: wav.subarray(0, 200),
  });
  await status.filter({ hasText: "retained" }).waitFor();
  assert.equal(await page.locator("#name").innerText(), "cut.wav");
  const start = page.getByLabel("In point (s)");
  await start.fill("5");
  await start.press("Enter");
  assert.equal(await button(page, "Export PCM WAV").isDisabled(), true);
  await page.getByLabel("First sample").focus();
  await page.keyboard.press("ArrowLeft");
  assert.match(
    await page.locator("#selection").innerText(),
    /1 samples? · 2 PCM bytes/,
  );
  await button(page, "Restore example cue").click();
  const other = Buffer.from(encode({ ...fixture(), rate: 44100 }, 11, 211));
  await file.setInputFiles({
    name: "alternate.wav",
    mimeType: "audio/wav",
    buffer: other,
  });
  await status.filter({ hasText: "Loaded alternate.wav" }).waitFor();
  assert.match(await page.locator("#format").innerText(), /44,100 Hz/);
  await button(page, "Restore example cue").click();
}

async function main() {
  const channel = process.argv
    .find((arg) => arg.startsWith("--channel="))
    ?.split("=")[1];
  const browser = await chromium.launch(channel ? { channel } : {});
  try {
    const context = await browser.newContext({
      viewport: { width: 1024, height: 820 },
      offline: true,
      locale: "en-US",
    });
    for (const [slug, exercise] of Object.entries({
      patchline,
      "ghost-split": ghost,
      platewright: plates,
      crossfold,
      "splice-ledger": splice,
    })) {
      const page = await context.newPage(),
        errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("request", (r) => {
        if (/^https?:/.test(r.url()))
          errors.push("External request: " + r.url());
      });
      await page.goto(
        pathToFileURL(path.join(root, "projects", slug, "index.html")).href,
      );
      await exercise(page);
      await page.setViewportSize({ width: 360, height: 800 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        slug + " narrow layout",
      );
      await page.reload();
      await exercise(page);
      assert.deepEqual(errors, []);
      await page.close();
      console.log(slug + " passed on the local file, offline.");
    }
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
