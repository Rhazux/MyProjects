const assert = require("node:assert/strict");
const { difference } = require("./scene-difference.cjs");
const click = (p, id) => p.locator("#" + id).click();
const read = (p) => p.locator("#reading").innerText();
const shot = (p) => p.locator("#exhibit").screenshot();
const range = (p, id, value) => p.locator("#" + id).fill(String(value));
const select = (p, id, value) =>
  p.locator("#" + id).selectOption(String(value));
async function changed(p, a, b, msg) {
  assert.ok((await difference(p, a, b)) > 28, msg);
}
async function brush(p, points, release = true) {
  const node = p.locator("#exhibit");
  await node.scrollIntoViewIfNeeded();
  const box = await node.boundingBox();
  const place = ([x, y]) => [
    box.x + (x / 1000) * box.width,
    box.y + (y / 600) * box.height,
  ];
  await p.mouse.move(...place(points[0]));
  await p.mouse.down();
  for (const point of points.slice(1))
    await p.mouse.move(...place(point), { steps: 5 });
  if (release) await p.mouse.up();
}
async function atTime(p, ms) {
  await p.clock.runFor(ms);
}
async function freeze(p) {
  await p.clock.install({ time: new Date("2026-03-01T10:00:00Z") });
  await p.clock.pauseAt(new Date("2026-03-01T10:00:01Z"));
}
async function moving(p, id, ms) {
  const before = await shot(p);
  await click(p, id);
  await atTime(p, ms);
  const middle = await shot(p);
  await changed(p, before, middle, id + " should change the exhibit");
  await atTime(p, ms);
  await changed(p, middle, await shot(p), id + " should advance across frames");
}
async function actions(p, slug) {
  const initial = await shot(p);
  switch (slug) {
    case "clutch-arcade":
      await moving(p, "run", 420);
      assert.match(await read(p), /Engine running.*[1-9][\d.]* km\/h/);
      await click(p, "reset");
      await range(p, "gas", 0);
      await range(p, "clutch", 100);
      await click(p, "step");
      assert.match(await read(p), /stalled/);
      await click(p, "restart");
      assert.match(await read(p), /running/);
      assert.equal(await p.locator("#clutch").inputValue(), "0");
      break;
    case "siphon-studio":
      await moving(p, "prime", 550);
      assert.match(await read(p), /Flowing/);
      await range(p, "outlet", 75);
      assert.match(await read(p), /flow stopped/);
      await click(p, "vent");
      assert.match(await read(p), /Open air/);
      await click(p, "step");
      break;
    case "compass-meadow":
      await moving(p, "trace", 310);
      await atTime(p, 650);
      assert.match(await read(p), /1 retained/);
      const needle = await read(p);
      await click(p, "flip");
      assert.match(await read(p), /0 retained/);
      assert.notEqual((await read(p)).split(" · ")[0], needle.split(" · ")[0]);
      await brush(p, [
        [520, 347],
        [540, 329],
      ]);
      await p.locator("#trace").evaluate((button) => {
        for (let i = 0; i < 25; i++) button.click();
      });
      assert.match(await read(p), / · 18 retained lines/);
      await atTime(p, 1200);
      assert.match(await read(p), / · 18 retained lines/);
      await click(p, "trace");
      await click(p, "clear");
      await atTime(p, 1200);
      assert.match(await read(p), / · 0 retained lines/);
      break;
    case "thermal-tile":
      await moving(p, "pulse", 175);
      await click(p, "zero");
      assert.match(await read(p), /20.0 °C/);
      await select(p, "tool", "seam");
      await brush(p, [
        [150, 145],
        [310, 145],
      ]);
      assert.ok(Number((await read(p)).match(/(\d+) insulating/)[1]) > 9);
      await click(p, "pulse");
      await atTime(p, 460);
      break;
    case "ballast-bay":
      await moving(p, "load", 250);
      await atTime(p, 2100);
      assert.match(await read(p), /66 t/);
      await click(p, "ashore");
      assert.match(await read(p), /60 t.*3 aboard/);
      await click(p, "even");
      await atTime(p, 2400);
      assert.match(await read(p), /trim 0.0° · heel 0.0°/);
      break;
    case "whisper-string": {
      await select(p, "node", "2");
      await moving(p, "pluck", 100);
      assert.match(await read(p), /220 Hz/);
      const art = p.locator("#exhibit");
      async function countWire(y) {
        return art.evaluate((c, y) => {
          const a = c.getContext("2d").getImageData(314, y - 6, 13, 13).data;
          let n = 0;
          for (let i = 0; i < a.length; i += 4)
            if (
              Math.abs(a[i] - 241) < 9 &&
              Math.abs(a[i + 1] - 222) < 9 &&
              Math.abs(a[i + 2] - 178) < 9
            )
              n++;
          return n;
        }, y);
      }
      await brush(
        p,
        [
          [320, 223],
          [320, 180],
        ],
        false,
      );
      assert.ok(
        (await countWire(180)) > 6,
        "String must follow an upward pull",
      );
      await p.mouse.up();
      await atTime(p, 160);
      await brush(
        p,
        [
          [320, 222],
          [320, 268],
        ],
        false,
      );
      assert.ok(
        (await countWire(268)) > 6,
        "String must follow a downward pull",
      );
      await p.mouse.up();
      await atTime(p, 100);
      const wave = p.waitForEvent("download");
      await click(p, "wav");
      assert.equal((await wave).suggestedFilename(), "whisper-string-note.wav");
      break;
    }
    case "gyro-grove":
      await brush(p, [
        [505, 533],
        [704, 534],
      ]);
      await atTime(p, 470);
      assert.match(await read(p), /Spinning right/);
      const first = await shot(p);
      await atTime(p, 330);
      await changed(p, first, await shot(p), "Top should visibly precess");
      await click(p, "trace");
      assert.ok(Number((await read(p)).match(/(\d+) pinned/)[1]) > 1);
      await brush(p, [
        [550, 533],
        [330, 534],
      ]);
      await atTime(p, 260);
      assert.match(await read(p), /Spinning left/);
      break;
    case "polar-parlor":
      await click(p, "rotate");
      await changed(
        p,
        initial,
        await shot(p),
        "Rotating the analyzer should change visible colors",
      );
      await click(p, "bare");
      await range(p, "analyzer", 90);
      assert.match(await read(p), /0 films.*0%/);
      await range(p, "analyzer", 0);
      assert.match(await read(p), /100%/);
      await brush(p, [[330, 290]]);
      assert.match(await read(p), /1 film ·/);
      await click(p, "undo");
      assert.match(await read(p), /0 films/);
      await click(p, "reset");
      await range(p, "analyzer", 74);
      break;
  }
}
async function exercise(p, slug) {
  await freeze(p);
  const initial = await read(p);
  await actions(p, slug);
  const match = p.waitForEvent("download");
  await click(p, "save");
  assert.equal((await match).suggestedFilename(), slug + ".png");
  await click(p, "reset");
  assert.equal(await read(p), initial);
}
exercise.preview = async (p, slug) => {
  if (slug === "clutch-arcade") {
    await click(p, "run");
    await p.waitForTimeout(900);
  }
  if (slug === "siphon-studio") {
    await click(p, "prime");
    await p.waitForTimeout(1500);
  }
  if (slug === "compass-meadow") {
    for (const pos of [
      [410, 165],
      [463, 372],
      [600, 235],
    ]) {
      await brush(p, [pos]);
      await click(p, "trace");
      await p.waitForTimeout(1100);
    }
  }
  if (slug === "thermal-tile") {
    await click(p, "pulse");
    await p.waitForTimeout(320);
  }
  if (slug === "ballast-bay") {
    await click(p, "load");
    await p.waitForTimeout(750);
  }
  if (slug === "whisper-string") {
    await select(p, "node", "3");
    await brush(p, [
      [321, 221],
      [321, 170],
    ]);
    await p.waitForTimeout(80);
  }
  if (slug === "gyro-grove") {
    await click(p, "right");
    await p.waitForTimeout(1500);
  }
};
module.exports = exercise;
