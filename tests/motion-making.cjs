const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
async function file(p, id) {
  const [f] = await Promise.all([
    p.waitForEvent("download"),
    p.locator(id).click(),
  ]);
  return fs.readFile(await f.path(), "utf8");
}
async function art(p, source) {
  return p.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, "image/svg+xml");
    if (doc.querySelector("parsererror"))
      throw Error("Invalid exported drawing");
    return {
      paths: doc.querySelectorAll("path").length,
      shape: doc.documentElement.localName,
      text: doc.documentElement.textContent,
    };
  }, source);
}
async function moving(p, control, mark, lo, hi) {
  const scene = p.locator("#exhibit"),
    before = await scene.screenshot();
  // Arm the mid-frame probe at the click, even when a busy browser delays the driver.
  await p.locator(control).evaluate((button) => {
    window.__watchWorkshopFrame = false;
    button.addEventListener(
      "click",
      () => {
        window.__watchWorkshopFrame = true;
      },
      { once: true, capture: true },
    );
  });
  const value = p.waitForFunction(
    ({ mark, lo, hi }) => {
      const [selector, attribute] = mark;
      const el = document.querySelector(selector);
      const v = el ? Number(el.getAttribute(attribute)) : NaN;
      return window.__watchWorkshopFrame && v > lo && v < hi;
    },
    { mark, lo, hi },
    { timeout: 6500, polling: "raf" },
  );
  await Promise.all([value, p.locator(control).click()]);
  // Inspect the viewport before screenshot() can scroll anything into view.
  const visible = await scene.evaluate((el) => {
    const b = el.getBoundingClientRect();
    return (
      Math.max(0, Math.min(innerHeight, b.bottom) - Math.max(0, b.top)) /
      b.height
    );
  });
  assert.ok(
    visible > 0.55,
    "The animated object must be in the viewport on launch.",
  );
  const middle = await scene.screenshot();
  assert.notDeepEqual(
    before,
    middle,
    "The object's plotted scene must change during the action.",
  );
}
async function text(p, id, re) {
  await p.locator(id).filter({ hasText: re }).waitFor();
}
async function tide(p) {
  await p.locator("#blank").click();
  await p.locator("#x").fill("100");
  await p.locator("#y").fill("100");
  await p.locator("#hit").click();
  await text(p, "#status", /inside/);
  await p.locator("#x").fill("0");
  await p.locator("#y").fill("0");
  for (let i = 1; i <= 2; i++) {
    await moving(p, "#hit", ["[data-hammer]", "data-hammer"], 10, 57);
    await text(p, "#status", /set in the brass/);
    assert.equal(await p.locator("#impressions > g").count(), i);
  }
  const svg = await file(p, "#save");
  assert.equal((await art(p, svg)).shape, "svg");
  assert.ok(svg.includes("impressions"));
  assert.ok(!svg.includes('id="tool"'));
  await p.locator("#undo").click();
  assert.equal(await p.locator("#impressions > g").count(), 1);
}
async function drum(p) {
  await p.getByRole("button", { name: "Slot 3" }).click();
  await p.selectOption("#pose", "7");
  await text(p, "#measure", /Leap/);
  await p.selectOption("#view", "open");
  await p.locator("#rpm").fill("90");
  for (let i = 0; i < 2; i++) {
    await moving(p, "#spin", ["[data-strip]", "data-strip"], 0.04, 0.93);
    await p.locator("#stop").click();
    assert.equal(await p.locator("#stop").isDisabled(), true);
  }
  const svg = await art(p, await file(p, "#save"));
  assert.ok(svg.text.includes("3 Leap"));
  await p.locator("#reverse").click();
  await p.locator("#restore").click();
  await text(p, "#measure", /Reach/);
}
async function gears(p) {
  await p.locator("#empty").click();
  await p.selectOption("#size", "12");
  await p.locator("#mount").click();
  await text(p, "#ratio", /2.00 times counterclockwise/);
  await p.selectOption("#parent", "0");
  await p.locator("#mount").click();
  await text(p, "#status", /interferes/);
  await moving(
    p,
    "#turn",
    ['[data-wheel="0"] [data-rotation]', "data-rotation"],
    25,
    250,
  );
  await text(p, "#status", /One revolution complete/);
  const angle = Number(
    await p
      .locator('[data-wheel="0"] [data-rotation]')
      .getAttribute("data-rotation"),
  );
  assert.ok(Math.abs(angle - 360) < 0.1);
  await moving(
    p,
    "#back",
    ['[data-wheel="0"] [data-rotation]', "data-rotation"],
    40,
    330,
  );
  await text(p, "#status", /One revolution complete/);
  const svg = await file(p, "#save");
  assert.ok(!svg.includes('id="preview"'));
  assert.equal((await art(p, svg)).shape, "svg");
  assert.equal(
    await p.evaluate(
      (xml) =>
        new DOMParser()
          .parseFromString(xml, "image/svg+xml")
          .querySelectorAll("[data-wheel]").length,
      svg,
    ),
    2,
  );
}
async function slab(p) {
  await p.fill("#pos", "119");
  await p.locator("#cut").click();
  await text(p, "#status", /both sides/);
  await p.fill("#pos", "36");
  await moving(p, "#cut", ["#blade", "data-progress"], 0.18, 0.75);
  await text(p, "#status", /Cut complete/);
  await text(p, "#measure", /144 cm²/);
  await p.locator("#ship").click();
  await text(p, "#orders", /Reserved/);
  const s = JSON.parse(await file(p, "#save"));
  assert.equal(s.loss, 144);
  assert.equal(s.pieces[0].order, 0);
  await p.locator("#undo").click();
  await p.locator("#undo").click();
  await text(p, "#measure", /1 piece ·/);
  await moving(p, "#cut", ["#blade", "data-progress"], 0.18, 0.75);
  await text(p, "#status", /Cut complete/);
}
async function neon(p) {
  await p.locator("#new").click();
  for (const n of ["0", "1", "9"]) {
    await p.selectOption("#peg", n);
    await p.locator("#bend").click();
  }
  await text(p, "#measure", /153 \/ 2600/);
  await p.locator("#bend").click();
  await text(p, "#status", /different peg/);
  for (let i = 0; i < 2; i++) {
    await moving(p, "#ignite", ["#discharge", "data-lit"], 0.16, 0.85);
    await text(p, "#status", /full glow/);
    if (!i) {
      await p.locator("#off").click();
      assert.equal(await p.locator("#discharge").getAttribute("opacity"), "0");
    }
  }
  const svg = await file(p, "#save");
  assert.ok(!svg.includes('id="pegs"'));
  assert.ok((await art(p, svg)).paths >= 4);
}
async function sand(p) {
  await p.locator("#scatter").click();
  const initial = await p.locator("#grains").innerHTML();
  await moving(p, "#drive", ["#plate", "data-settling"], 0.12, 0.8);
  await text(p, "#status", /pattern remains/);
  assert.notEqual(initial, await p.locator("#grains").innerHTML());
  await p.locator("#m").fill("5");
  await p.locator("#mix").fill("100");
  await p.locator("#drive").click();
  await text(p, "#status", /cancel/);
  await p.locator("#mix").fill("50");
  await moving(p, "#drive", ["#plate", "data-settling"], 0.12, 0.85);
  await text(p, "#status", /pattern remains/);
  const svg = await file(p, "#save");
  assert.equal(
    await p.evaluate(
      (x) =>
        new DOMParser()
          .parseFromString(x, "image/svg+xml")
          .querySelectorAll("#grains circle").length,
      svg,
    ),
    600,
  );
}
async function lens(p) {
  await moving(p, "#focus", ["[data-pulse]", "data-pulse"], 0.14, 0.86);
  await text(p, "#status", /Image focused/);
  assert.equal(await p.locator("#screen").inputValue(), "90");
  await text(p, "#measure", /In focus/);
  await p.selectOption("#slide", "Sailboat");
  await moving(p, "#pulse", ["[data-pulse]", "data-pulse"], 0.14, 0.86);
  await text(p, "#status", /Pulse reached/);
  await p.locator("#radius").fill("90");
  await p.locator("#focus").click();
  await text(p, "#status", /within the focal length/);
  const svg = await file(p, "#save");
  assert.equal((await art(p, svg)).shape, "svg");
  assert.ok(svg.includes('id="frost"'));
}
const apps = {
  "tide-type": tide,
  "zoetrope-drum": drum,
  "gear-garden": gears,
  "slab-quarry": slab,
  "neon-bender": neon,
  "harmonic-sand": sand,
  "lens-loom": lens,
};
module.exports = async (p, slug) => {
  const duplicateIds = await p.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
    return ids.filter((id, i) => ids.indexOf(id) !== i);
  });
  assert.deepEqual(
    duplicateIds,
    [],
    "SVG definitions must not mask form controls.",
  );
  await apps[slug](p);
};
module.exports.preview = async (p, slug) => {
  if (slug === "lens-loom") {
    await p.locator("#focus").click();
    await text(p, "#status", /Image focused/);
  }
  if (slug === "slab-quarry") {
    await p.locator("#cut").click();
    await text(p, "#status", /Cut complete/);
    await p.locator("#ship").click();
  }
  if (slug === "gear-garden") {
    await p.selectOption("#parent", "0");
    await p.selectOption("#size", "12");
    await p.locator("#bearing").fill("120");
    await p.locator("#mount").click();
  }
};
