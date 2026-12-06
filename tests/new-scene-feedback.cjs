// Exercise each new project's actual primary control. Only pixels inside the work
// surface count. A paused browser clock makes short motions observable on slow runners.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(
  require.resolve("playwright", {
    paths: [path.join(__dirname, "../projects/alibi-pod-lupou")],
  }),
);
const { difference } = require("./scene-difference.cjs");

const cases = [
  { slug: "ant-atlas", action: "#run", times: [320, 760] },
  { slug: "boulder-balance", action: "#drop", times: [120, 365] },
  { slug: "cable-car", action: "#dispatch", times: [260, 710] },
  { slug: "cavern-call", action: "#ping", times: [230, 640] },
  { slug: "clockwork-courier", action: "#run", times: [130, 265] },
  { slug: "gear-garden", action: "#turn", times: [130, 355] },
  {
    slug: "harmonic-sand",
    action: "#drive",
    times: [215, 560],
    prepare: (p) => p.locator("#scatter").click(),
  },
  { slug: "kaleido-stage", action: "#spin", times: [240, 570] },
  { slug: "kite-lines", action: "#launch", times: [330, 800] },
  { slug: "lens-loom", action: "#focus", times: [210, 520] },
  {
    slug: "lock-keeper",
    action: "#sail",
    times: [270, 650],
    prepare: async (p) => {
      await p.locator("#low").click();
      await p.clock.runFor(720);
    },
  },
  {
    slug: "map-mender",
    action: "#lay",
    times: [85, 222],
    prepare: async (p) => {
      // Seed 2 puts the upright South-west fragment in the first tray slot.
      await p.locator("#seed").fill("2");
      await p.locator("#reset").click();
      await p.locator("#bay").selectOption("3");
    },
  },
  {
    slug: "neon-bender",
    action: "#ignite",
    times: [240, 630],
    prepare: (p) => p.locator("#off").click(),
  },
  { slug: "orbit-ferry", action: "#fly", times: [300, 700] },
  { slug: "pendulum-choir", action: "#release", times: [215, 535] },
  { slug: "prism-rail", action: "#fire", times: [200, 650] },
  { slug: "ripple-duet", action: "#send", times: [420, 840] },
  { slug: "slab-quarry", action: "#cut", times: [180, 525] },
  { slug: "tide-type", action: "#hit", times: [105, 325] },
  { slug: "zoetrope-drum", action: "#spin", times: [220, 505] },
];

const root = path.resolve(__dirname, "..");
function option(name) {
  const key = "--" + name + "=";
  return process.argv.find((arg) => arg.startsWith(key))?.slice(key.length);
}
function baseUrl(input) {
  if (input && /^https?:/.test(input)) {
    const base = new URL(input);
    if (!base.pathname.endsWith("/")) base.pathname += "/";
    return base;
  }
  return pathToFileURL(path.resolve(input || root) + path.sep);
}
async function check(context, base, item, width) {
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(7500);
  try {
    // All animation systems, including native requestAnimationFrame, advance by the
    // same number of frames independently of screenshot encoding and network latency.
    const epoch = new Date("2025-01-01T10:00:00Z");
    await page.clock.install({ time: epoch });
    await page.clock.pauseAt(new Date(epoch.getTime() + 1000));
    await page.goto(
      new URL("projects/" + item.slug + "/index.html", base).href,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.clock.runFor(2000); // Let the cave's introductory echo finish.
    if (item.prepare) await item.prepare(page);
    const surface = page.locator("#exhibit");
    const resting = await surface.screenshot();
    await page.clock.runFor(160);
    const before = await surface.screenshot();
    const idle = await difference(page, resting, before);
    assert.ok(
      idle < 20,
      "The scene was already moving before the tested action (" +
        idle +
        " pixels)",
    );
    await page.locator(item.action).click();
    await page.clock.runFor(item.times[0]);
    const visible = await surface.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return (
        Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) /
        Math.min(r.height, innerHeight)
      );
    });
    assert.ok(
      visible >= 0.7,
      "Only " +
        Math.round(visible * 100) +
        "% of the scene was visible after the action",
    );
    const mid = await surface.screenshot();
    await page.clock.runFor(item.times[1] - item.times[0]);
    const later = await surface.screenshot();
    const change = await difference(page, before, mid),
      movement = await difference(page, mid, later);
    assert.ok(
      change >= 20,
      "The action changed only " + change + " scene pixels",
    );
    assert.ok(
      movement >= 20,
      "The subject moved by only " +
        movement +
        " scene pixels between two active frames",
    );
    assert.deepEqual(errors, []);
    console.log(width, item.slug, change, movement);
  } finally {
    await page.close();
  }
}
async function main() {
  const base = baseUrl(option("base")),
    slug = option("slug"),
    selected = cases.filter((x) => !slug || x.slug === slug);
  assert.ok(selected.length, "No scene matches --slug");
  const browser = await chromium.launch(),
    errors = [];
  try {
    for (const width of [1100, 360]) {
      const context = await browser.newContext({
        viewport: { width, height: 820 },
        offline: base.protocol === "file:",
      });
      for (const item of selected) {
        try {
          await check(context, base, item, width);
        } catch (err) {
          errors.push(width + " " + item.slug + ": " + err.message);
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  if (errors.length) throw Error(errors.join("\n"));
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
