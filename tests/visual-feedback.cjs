// Compare the work surface itself. Status messages, button highlights and exported files
// alone cannot establish that the visitor saw their action take effect.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(
  require.resolve("playwright", {
    paths: [path.join(__dirname, "../projects/alibi-pod-lupou")],
  }),
);
const root = path.resolve(__dirname, "..");
const value = (name) =>
  process.argv
    .find((v) => v.startsWith("--" + name + "="))
    ?.split("=")
    .slice(1)
    .join("=");
const requested = value("base");
const base =
  requested && /^https?:/.test(requested)
    ? new URL(requested.replace(/\/?$/, "/"))
    : pathToFileURL(path.resolve(requested || root) + path.sep);
const click = (id) => (page) => page.locator(id).first().click();
const fill = (id, val) => (page) => page.locator(id).fill(val);
const select = (id, val) => (page) => page.locator(id).selectOption(val);
const chain =
  (...actions) =>
  async (p) => {
    for (const action of actions) await action(p);
  };
const cases = [
  ["alibi-pod-lupou", "#result", click("#sampleVerdict")],
  ["bearing-book", "#map", fill("#angle", "315")],
  ["beat-mosaic", "#rings", click("#play"), true],
  ["braid-bench", "#exhibit", click("#right")],
  ["cache-walk", "#chips", click("#next")],
  ["cam-sketch", "#cam", click("#run"), true],
  ["canopy-script", "#exhibit", chain(fill("#angle", "62"), click("#grow"))],
  ["crossfold", "#solid", click("#cells button")],
  ["cyanotype-sun", "#surface", chain(click("#expose"), click("#wash"))],
  ["domino-dispatch", "#stage", click("#tip"), true],
  ["echo-vault", "#exhibit", click("#ping"), true],
  ["flock-window", "#stage", click("#run"), true],
  ["fold-check", "#spread", click("#flip")],
  ["ghost-split", "#plot", fill("#cursor", "850")],
  ["kirigami-table", "#surface", click("#fold")],
  [
    "lantern-grammar",
    ".night svg",
    chain(click("#long"), click("#long"), click("#long"), click("#send")),
  ],
  ["marble-escapement", "#exhibit", click("#drop"), true],
  ["marbling-comb", "#surface", click("#apply")],
  ["overtone-glass", "#exhibit", click("#listen"), true],
  ["patchline", "#map", click("#unplug")],
  ["platewright", "#barbell", click("#alternate")],
  ["platform-zero", "#lanes", fill("#delay", "1")],
  ["pocket-darkroom", "#print", click("#invert")],
  ["shadow-theatre", "#stage", click("#play"), true],
  ["shift-ink", "#preview", click("#play"), true],
  ["sluice-yard", "#tank", chain(click("#gate"), click("#run")), true],
  ["splice-ledger", "#wave", click("#play")],
  ["stitch-trail", "#surface", click("#cycle")],
  ["subtitle-spool", ".screen svg", click("#play"), true],
  ["switchback-yard", "#exhibit", click('[data-action="0"]'), true],
  ["terrarium-tides", "#stage", click("#week")],
  [
    "treaty-table",
    "#exhibit",
    chain(fill("#weight", "8"), (p) => p.locator("#weight").press("Tab")),
  ],
  ["typecase", "#poster", fill("#copy", "INK\nFAIR")],
  ["wheel-thrown", "#surface", click("#turn"), true],
  ["wind-tunnel", "#exhibit", click("#release"), true],
  ["word-grafts", "#map", click("#choices button:enabled")],
];
const { nextDrawing } = require("./scene-difference.cjs");
async function glider(page) {
  // Inside an event handler performance.now() can be later than its first RAF timestamp.
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    let first = true;
    window.requestAnimationFrame = (fn) =>
      raf((t) => {
        const stamp = first ? t - 32 : t;
        first = false;
        fn(stamp);
      });
  });
  await page.goto(new URL("projects/glider-post/index.html", base).href);
  const x = () =>
    page
      .locator("#aircraft")
      .evaluate((el) => el.transform.baseVal.consolidate().matrix.e);
  const start = await x();
  for (let i = 0; i < 2; i++) {
    await page.locator("#throw").click();
    assert.equal(
      await page.locator("#aircraft").getAttribute("data-phase"),
      "flying",
    );
    const visible = await page.locator("#stage").evaluate((el) => {
      const b = el.getBoundingClientRect();
      return (
        Math.min(innerHeight, b.bottom) - Math.max(0, b.top) >
        0.72 * Math.min(innerHeight, b.height)
      );
    });
    assert.ok(visible, "Flight field offscreen");
    await page.waitForFunction(
      (from) =>
        document.querySelector("#aircraft").transform.baseVal.consolidate()
          .matrix.e >
        from + 35,
      start,
    );
    const mid = await x();
    await page.waitForFunction(
      (from) =>
        document.querySelector("#aircraft").transform.baseVal.consolidate()
          .matrix.e >
        from + 12,
      mid,
    );
    if (i === 1) {
      await page.locator("#throw").click();
      assert.ok((await x()) < mid, "A new launch must return to the post.");
    }
    await page.waitForFunction(
      () => document.querySelector("#aircraft").dataset.phase === "landed",
    );
    const landed = await x();
    assert.ok(landed > start + 180);
    await page.waitForTimeout(120);
    assert.equal(await x(), landed, "The plane jumped back to the post.");
  }
  assert.equal(
    await page.locator("#history polyline").count(),
    2,
    "Interrupted flights must not count as landings.",
  );
}
async function main() {
  const browser = await chromium.launch();
  const failures = [];
  try {
    for (const width of [1100, 360]) {
      const context = await browser.newContext({
        viewport: { width, height: 820 },
        offline: base.protocol === "file:",
      });
      for (const [slug, selector, act, moving] of [["glider-post"], ...cases]) {
        if (value("slug") && slug !== value("slug")) continue;
        const p = await context.newPage(),
          errors = [];
        p.setDefaultTimeout(7500);
        p.on("pageerror", (e) => errors.push(e.message));
        try {
          if (slug === "glider-post") await glider(p);
          else {
            const file =
              slug === "alibi-pod-lupou" ? "public/index.html" : "index.html";
            await p.goto(new URL("projects/" + slug + "/" + file, base).href);
            await p.evaluate(() => document.fonts.ready);
            const surface = p.locator(selector).first(),
              before = await surface.screenshot();
            await act(p);
            const after = await nextDrawing(p, surface, before);
            if (moving) await nextDrawing(p, surface, after);
          }
          assert.deepEqual(errors, []);
          console.log(width, slug);
        } catch (e) {
          failures.push(
            width + " " + slug + ": " + e.message + " " + errors.join(" / "),
          );
        } finally {
          await p.close();
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  if (failures.length) throw Error(failures.join("\n"));
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
