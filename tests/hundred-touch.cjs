const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { difference, nextDrawing } = require("./scene-difference.cjs");
const { chromium } = require(
  require.resolve("playwright", {
    paths: [path.resolve(__dirname, "../projects/alibi-pod-lupou")],
  }),
);

// Coordinates as fractions of the artwork, independent of the phone's pixel density.
const gestures = [
  {
    slug: "torn-horizon",
    points: [
      [0.08, 0.63],
      [0.26, 0.52],
      [0.48, 0.66],
      [0.72, 0.48],
      [0.93, 0.59],
    ],
  },
  {
    slug: "nib-foundry",
    setup: "#blank",
    points: [
      [0.12, 0.71],
      [0.22, 0.27],
      [0.31, 0.66],
      [0.45, 0.47],
    ],
  },
  {
    slug: "spectral-score",
    setup: "#clear",
    points: [
      [0.13, 0.65],
      [0.33, 0.44],
      [0.53, 0.59],
      [0.78, 0.24],
    ],
  },
  {
    slug: "compass-meadow",
    points: [
      [0.5, 0.37],
      [0.58, 0.44],
      [0.69, 0.58],
    ],
  },
  {
    slug: "siphon-studio",
    points: [
      [0.72, 0.73],
      [0.72, 0.57],
      [0.72, 0.44],
    ],
  },
  {
    slug: "anamorphic-room",
    points: [
      [0.35, 0.45],
      [0.47, 0.39],
      [0.59, 0.33],
    ],
  },
  {
    slug: "gyro-grove",
    releaseMotion: true,
    points: [
      [0.5, 0.89],
      [0.63, 0.89],
      [0.83, 0.89],
    ],
  },
  {
    slug: "whisper-string",
    releaseMotion: true,
    points: [
      [0.35, 0.37],
      [0.35, 0.42],
      [0.35, 0.47],
    ],
  },
  { slug: "patchwork-picross", points: [[0.26, 0.31]] },
];

async function gesture(page, client, spec, base) {
  await page.goto(new URL("projects/" + spec.slug + "/index.html", base).href);
  if (spec.setup) await page.locator(spec.setup).tap();
  const scene = page.locator("#exhibit");
  await scene.scrollIntoViewIfNeeded();
  const box = await scene.boundingBox();
  const before = await scene.screenshot();
  const originalScroll = await page.evaluate(() => scrollY);
  async function finger(type, point) {
    const touchPoints = point
      ? [
          {
            x: box.x + box.width * point[0],
            y: box.y + box.height * point[1],
            radiusX: 3,
            radiusY: 3,
            force: 0.8,
            id: 1,
          },
        ]
      : [];
    await client.send("Input.dispatchTouchEvent", { type, touchPoints });
  }
  await finger("touchStart", spec.points[0]);
  try {
    for (const point of spec.points.slice(1)) await finger("touchMove", point);
    if (spec.points.length > 1) {
      const during = await scene.screenshot();
      assert.ok(
        (await difference(page, before, during)) > 25,
        spec.slug + " should draw while the finger is on the surface",
      );
    }
  } finally {
    await finger("touchEnd");
  }
  const after = await nextDrawing(page, scene, before);
  if (spec.releaseMotion) await nextDrawing(page, scene, after);
  assert.ok(
    (await difference(page, before, after)) > 25,
    spec.slug + " should keep the result",
  );
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - originalScroll) <= 1,
    spec.slug + " should not scroll the page during the gesture",
  );
  console.log("Touch", spec.slug);
}

async function main() {
  const arg = process.argv.find((item) => item.startsWith("--base="))?.slice(7);
  const base =
    arg && /^https?:/.test(arg)
      ? new URL(arg.replace(/\/?$/, "/"))
      : pathToFileURL(
          path.resolve(arg || path.join(__dirname, "..")) + path.sep,
        );
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 740 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 1,
      offline: base.protocol === "file:",
    });
    const client = await page.context().newCDPSession(page);
    for (const spec of gestures) await gesture(page, client, spec, base);
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
