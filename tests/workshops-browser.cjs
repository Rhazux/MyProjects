const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(
  require.resolve("playwright", {
    paths: [path.join(__dirname, "../projects/alibi-pod-lupou")],
  }),
);
const root = path.resolve(__dirname, "..");
const workshops = [
  ["wheel-thrown", "craft", "#surface"],
  ["glider-post", "play", "#stage"],
  ["marbling-comb", "craft", "#surface"],
  ["overtone-glass", "instruments", "#exhibit"],
  ["switchback-yard", "table", "#exhibit"],
  ["pocket-darkroom", "instruments", "#exhibit"],
  ["flock-window", "play", "#stage"],
  ["cyanotype-sun", "craft", "#surface"],
  ["word-grafts", "instruments", "#exhibit"],
  ["echo-vault", "table", "#exhibit"],
  ["domino-dispatch", "play", "#stage"],
  ["canopy-script", "table", "#exhibit"],
  ["wind-tunnel", "instruments", "#exhibit"],
  ["stitch-trail", "craft", "#surface"],
  ["treaty-table", "table", "#exhibit"],
  ["shadow-theatre", "play", "#stage"],
  ["marble-escapement", "instruments", "#exhibit"],
  ["kirigami-table", "craft", "#surface"],
  ["terrarium-tides", "play", "#stage"],
  ["braid-bench", "table", "#exhibit"],
];
const motionLabs = [
  ["orbit-ferry", "physics", "#exhibit"],
  ["neon-bender", "making", "#exhibit"],
  ["cavern-call", "worlds", "#exhibit"],
  ["gear-garden", "making", "#exhibit"],
  ["lock-keeper", "physics", "#exhibit"],
  ["kaleido-stage", "worlds", "#exhibit"],
  ["harmonic-sand", "making", "#exhibit"],
  ["boulder-balance", "physics", "#exhibit"],
  ["ant-atlas", "worlds", "#exhibit"],
  ["slab-quarry", "making", "#exhibit"],
  ["kite-lines", "physics", "#exhibit"],
  ["map-mender", "worlds", "#exhibit"],
  ["zoetrope-drum", "making", "#exhibit"],
  ["ripple-duet", "physics", "#exhibit"],
  ["clockwork-courier", "worlds", "#exhibit"],
  ["tide-type", "making", "#exhibit"],
  ["prism-rail", "physics", "#exhibit"],
  ["cable-car", "worlds", "#exhibit"],
  ["lens-loom", "making", "#exhibit"],
  ["pendulum-choir", "physics", "#exhibit"],
];
const discoveryLabs = [
  ["fossil-brush", "nature", "#exhibit"],
  ["time-slit", "arts", "#exhibit"],
  ["twist-archive", "logic", "#exhibit"],
  ["dye-column", "nature", "#exhibit"],
  ["bellows-alley", "arts", "#exhibit"],
  ["tangle-clinic", "logic", "#exhibit"],
  ["section-salon", "nature", "#exhibit"],
  ["heddle-house", "arts", "#exhibit"],
  ["error-post", "logic", "#exhibit"],
  ["strata-fault", "nature", "#exhibit"],
  ["morph-table", "arts", "#exhibit"],
  ["counterflow-sort", "logic", "#exhibit"],
  ["blink-observatory", "nature", "#exhibit"],
  ["seam-surgeon", "arts", "#exhibit"],
  ["cellular-loom", "logic", "#exhibit"],
  ["soap-junction", "nature", "#exhibit"],
  ["territory-atlas", "arts", "#exhibit"],
  ["knight-garden", "logic", "#exhibit"],
  ["quake-desk", "nature", "#exhibit"],
  ["tile-treaty", "logic", "#exhibit"],
];
const hundredLabs = [
  ["torn-horizon", "atelier", "#exhibit"],
  ["clutch-arcade", "bench", "#exhibit"],
  ["letter-ladder", "puzzles", "#exhibit"],
  ["spectral-score", "atelier", "#exhibit"],
  ["compass-meadow", "bench", "#exhibit"],
  ["patchwork-picross", "puzzles", "#exhibit"],
  ["pop-up-parade", "atelier", "#exhibit"],
  ["siphon-studio", "bench", "#exhibit"],
  ["prefix-parade", "puzzles", "#exhibit"],
  ["nib-foundry", "atelier", "#exhibit"],
  ["thermal-tile", "bench", "#exhibit"],
  ["door-number-three", "puzzles", "#exhibit"],
  ["foley-footsteps", "atelier", "#exhibit"],
  ["ballast-bay", "bench", "#exhibit"],
  ["district-desk", "puzzles", "#exhibit"],
  ["anamorphic-room", "atelier", "#exhibit"],
  ["whisper-string", "bench", "#exhibit"],
  ["market-match", "puzzles", "#exhibit"],
  ["dither-quilt", "atelier", "#exhibit"],
  ["gyro-grove", "bench", "#exhibit"],
  ["lantern-crossing", "puzzles", "#exhibit"],
  ["exquisite-relay", "atelier", "#exhibit"],
  ["polar-parlor", "bench", "#exhibit"],
];
function option(name) {
  return process.argv
    .find((arg) => arg.startsWith("--" + name + "="))
    ?.slice(name.length + 3);
}
const input = option("base");
const base =
  input && /^https?:/.test(input)
    ? new URL(input.replace(/\/?$/, "/"))
    : pathToFileURL(path.resolve(input || root) + path.sep);
const capture = process.argv.includes("--screenshots");
const subset = option("group");
async function photograph(page, slug, scene, exercise) {
  if (exercise.preview) await exercise.preview(page, slug);
  if (slug === "cyanotype-sun") {
    await page.locator("#expose").click();
    await page.locator("#expose").click();
    await page.locator("#wash").click();
  }
  if (slug === "glider-post") {
    for (const [angle, speed] of [
      ["20", "12"],
      ["47", "15"],
    ]) {
      await page.locator("#angle").fill(angle);
      await page.locator("#power").fill(speed);
      await page.locator("#throw").click();
      await page.locator("#finish").click();
    }
    await page.locator("#throw").click();
    await page.waitForFunction(
      () =>
        document.querySelector("#aircraft").transform.baseVal.consolidate()
          .matrix.e > 185,
    );
  }
  if (slug === "switchback-yard") {
    for (const action of [0, 1, 5, 4, 0])
      await page.locator('[data-action="' + action + '"]').click();
  }
  await page.evaluate(() => document.fonts.ready);
  const bytes = await page
    .locator(scene)
    .screenshot({ animations: "disabled" });
  const tile = await page.evaluate(async (data) => {
    const im = new Image();
    im.src = "data:image/png;base64," + data;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 360;
    const g = c.getContext("2d");
    const scale = Math.min(640 / im.width, 360 / im.height),
      cover = 1.1 * Math.max(640 / im.width, 360 / im.height);
    g.filter = "blur(12px)";
    g.drawImage(
      im,
      (640 - im.width * cover) / 2,
      (360 - im.height * cover) / 2,
      im.width * cover,
      im.height * cover,
    );
    g.filter = "none";
    g.drawImage(
      im,
      (640 - im.width * scale) / 2,
      (360 - im.height * scale) / 2,
      im.width * scale,
      im.height * scale,
    );
    return c.toDataURL("image/webp", 0.92).split(",")[1];
  }, bytes.toString("base64"));
  await fs.writeFile(
    path.join(root, "assets", "previews", slug + ".webp"),
    Buffer.from(tile, "base64"),
  );
  const dir = path.join(root, "projects", slug, "docs", "images");
  await fs.mkdir(dir, { recursive: true });
  await page.screenshot({
    path: path.join(dir, "example.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.reload();
}
async function gallery(context) {
  const page = await context.newPage();
  await page.goto(new URL("index.html", base).href);
  assert.equal(await page.locator(".card").count(), 100);
  await page.goto(new URL("index.html?latest=1", base).href);
  assert.equal(await page.locator("#latest").isChecked(), true);
  assert.equal(await page.locator("article:visible").count(), 23);
  await page.locator("[data-group=Play]").click();
  assert.equal(await page.locator("article:visible").count(), 5);
  await page.locator("#search").fill("letter ladder");
  const item = page.locator("article:visible a");
  assert.equal(await item.count(), 1);
  await item.click();
  await page.getByRole("link", { name: /Playground/ }).click();
  await page.close();
}
async function main() {
  const browser = await chromium.launch();
  try {
    for (const width of [1100, 360]) {
      const contextOptions = {
        viewport: { width, height: 820 },
        offline: base.protocol === "file:",
        acceptDownloads: true,
        locale: "en-US",
      };
      const suites = [
        ["workshops", "expansion", workshops],
        ["motion", "motion", motionLabs],
        ["discovery", "discovery", discoveryLabs],
        ["hundred", "hundred", hundredLabs],
      ];
      const selected = suites
        .filter(
          ([name]) => !option("collection") || option("collection") === name,
        )
        .flatMap(([, prefix, labs]) => labs.map((lab) => [...lab, prefix]));
      if (!selected.length) throw new Error("Unknown workshop collection");
      for (const [slug, group, scene, prefix] of selected) {
        if (option("slug") && option("slug") !== slug) continue;
        if (subset && group !== subset) continue;
        // Some worlds control virtual time. Give every workshop its own browser clock.
        const p = await browser.newPage(contextOptions),
          errors = [];
        p.on("pageerror", (error) => errors.push(error.message));
        p.on("requestfailed", (req) =>
          errors.push(req.url() + " " + req.failure()?.errorText),
        );
        p.on("response", (response) => {
          if (response.status() >= 400)
            errors.push(response.status() + " " + response.url());
        });
        p.on("request", (req) => {
          if (
            /^https?:/.test(req.url()) &&
            new URL(req.url()).origin !== base.origin
          )
            errors.push("External resource: " + req.url());
        });
        p.setDefaultTimeout(7500);
        try {
          await p.goto(new URL("projects/" + slug + "/index.html", base).href);
          if (prefix === "hundred") {
            assert.equal(
              await p.getByRole("slider", { name: /\S/ }).count(),
              await p.getByRole("slider").count(),
              slug + " should name every slider for assistive technology",
            );
          }
          const exercise = require("./" + prefix + "-" + group + ".cjs");
          if (capture && width === 1100)
            await photograph(p, slug, scene, exercise);
          const downloads = [];
          const checkDownloads = prefix === "discovery" || prefix === "hundred";
          if (checkDownloads) p.on("download", (file) => downloads.push(file));
          await exercise(p, slug);
          if (checkDownloads) {
            assert.ok(downloads.length, slug + " should export a creation");
            for (const file of downloads)
              await require("./discovery-export.cjs")(p, file);
          }
          assert.deepEqual(errors, []);
          const overflow = await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          );
          assert.equal(overflow, false, "Horizontal overflow");
        } catch (error) {
          throw new Error(slug + " at " + width + "px: " + error.message, {
            cause: error,
          });
        }
        await p.close();
        console.log(width, slug);
      }
      if (!subset && !option("slug")) {
        const context = await browser.newContext(contextOptions);
        try {
          await gallery(context);
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
