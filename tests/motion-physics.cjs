const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const id = (p, s) => p.locator("#" + s);
async function download(p) {
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    id(p, "save").click(),
  ]);
  return fs.readFile(await file.path());
}
async function svg(p, selector) {
  const bytes = await download(p);
  return p.evaluate(
    ([text, selector]) => {
      const document = new DOMParser().parseFromString(text, "image/svg+xml");
      if (document.querySelector("parsererror")) throw Error("Malformed SVG");
      return !!document.querySelector(selector);
    },
    [bytes.toString("utf8"), selector],
  );
}
async function moved(p, entity, attr, before) {
  await p.waitForFunction(
    ([selector, key, old]) => {
      const v = document.querySelector(selector).getAttribute(key);
      return v !== null && v !== old;
    },
    ["#" + entity, attr, before],
  );
}
async function capture(p) {
  return id(p, "exhibit").screenshot({ animations: "allow" });
}
async function orbit(p) {
  const initial = await id(p, "craft").getAttribute("transform"),
    first = await capture(p);
  await id(p, "fly").click();
  await moved(p, "craft", "transform", initial);
  await p.waitForFunction(
    () =>
      document.querySelector("#track").getAttribute("points").split(" ")
        .length > 18,
  );
  const mid = await capture(p);
  assert.ok(!mid.equals(first));
  await id(p, "fly").click();
  await p.waitForFunction(
    () =>
      document.querySelector("#track").getAttribute("points").split(" ")
        .length < 18,
  );
  await id(p, "finish").click();
  const last = await id(p, "craft").getAttribute("transform");
  assert.notEqual(last, initial);
  await p.waitForTimeout(100);
  assert.equal(await id(p, "craft").getAttribute("transform"), last);
  assert.match(await id(p, "measure").innerText(), /Arrival fix/);
  assert.ok(await svg(p, "#craft"));
  await id(p, "reverse").click();
  assert.match(await id(p, "impulseOut").innerText(), /-12/);
}
async function ripple(p) {
  await id(p, "phase").fill("180");
  assert.match(
    await id(p, "measure").innerText(),
    /Centre displacement -?0.00/,
  );
  const initial = await capture(p);
  await id(p, "send").click();
  await p.waitForTimeout(400);
  const a = await capture(p);
  await p.waitForTimeout(190);
  const b = await capture(p);
  assert.ok(!initial.equals(a) && !a.equals(b));
  await id(p, "freeze").click();
  const frozen = await id(p, "exhibit").evaluate((c) => c.toDataURL());
  await p.waitForTimeout(100);
  assert.equal(await id(p, "exhibit").evaluate((c) => c.toDataURL()), frozen);
  await id(p, "source").selectOption("1");
  await id(p, "x").fill("80");
  assert.match(await id(p, "measure").innerText(), /346 px/);
  const png = await download(p);
  assert.equal(png.readUInt32BE(16), 720);
  assert.equal(png.readUInt32BE(20), 420);
  await id(p, "send").click();
  assert.equal(await id(p, "freeze").isEnabled(), true);
  await id(p, "reset").click();
}
async function lock(p) {
  await id(p, "high").click();
  assert.match(await id(p, "status").innerText(), /Equalise/);
  for (const dir of ["up", "down"]) {
    await id(p, "job").selectOption(dir);
    const keys =
      dir === "up"
        ? ["low", "sail", "low", "fill", "high", "sail"]
        : ["high", "sail", "high", "drain", "low", "sail"];
    for (const key of keys) {
      const initial = await id(p, "boat").getAttribute("transform");
      const before = await capture(p);
      await id(p, key).click();
      if (key === "sail" || key === "fill" || key === "drain") {
        await moved(p, "boat", "transform", initial);
        const mid = await capture(p);
        assert.ok(!mid.equals(before));
      }
      await p.waitForFunction(() => !document.querySelector("#sail").disabled);
    }
    assert.match(await id(p, "status").innerText(), /Passage complete/);
  }
  assert.ok(await svg(p, "#boat"));
}
async function prism(p) {
  const first = await id(p, "pulse1").getAttribute("cx");
  const chart = await capture(p);
  await id(p, "fire").click();
  await moved(p, "pulse1", "cx", first);
  await p.waitForTimeout(320);
  const v = await id(p, "pulse1").getAttribute("cx");
  await moved(p, "pulse1", "cx", v);
  assert.ok(!(await capture(p)).equals(chart));
  await id(p, "fire").click();
  await p.waitForFunction(
    () => Number(document.querySelector("#pulse1").getAttribute("cx")) < 150,
  );
  await id(p, "x").fill("460");
  assert.match(await id(p, "status").innerText(), /clear space/);
  assert.equal(await id(p, "x").inputValue(), "243");
  await id(p, "rot").fill("28");
  assert.match(await id(p, "rotOut").innerText(), /28/);
  assert.ok(await svg(p, "#crystals polygon"));
}
async function pendulum(p) {
  const f = await id(p, "pend4").getAttribute("transform"),
    start = await capture(p);
  await id(p, "release").click();
  await moved(p, "pend4", "transform", f);
  await p.waitForTimeout(300);
  assert.ok(!(await capture(p)).equals(start));
  await id(p, "hold").click();
  const held = await id(p, "pend4").getAttribute("transform");
  await p.waitForTimeout(100);
  assert.equal(await id(p, "pend4").getAttribute("transform"), held);
  await id(p, "bob").selectOption("4");
  await id(p, "pull").fill("-30");
  await id(p, "couple").fill("8");
  await id(p, "release").click();
  await p.waitForTimeout(150);
  await id(p, "hold").click();
  assert.ok(await svg(p, "#profile"));
}
async function kite(p) {
  const start = await id(p, "kite").getAttribute("transform"),
    first = await capture(p);
  await id(p, "launch").click();
  await p.keyboard.down("d");
  await moved(p, "kite", "transform", start);
  await p.waitForTimeout(430);
  await p.keyboard.up("d");
  assert.ok(!(await capture(p)).equals(first));
  await id(p, "hold").click();
  const earned = await id(p, "ribbon").getAttribute("points");
  assert.ok(earned.split(" ").length > 8);
  await p.waitForTimeout(120);
  assert.equal(await id(p, "ribbon").getAttribute("points"), earned);
  assert.ok(await svg(p, "#ribbon"));
  await id(p, "launch").click();
  await p.waitForFunction(
    () =>
      document.querySelector("#ribbon").getAttribute("points").split(" ")
        .length < 8,
  );
  await id(p, "hold").click();
}
async function boulder(p) {
  const first = await capture(p);
  await id(p, "drop").click();
  await p.waitForFunction(() => !document.querySelector("#undo").disabled);
  assert.match(await id(p, "measure").innerText(), /3 supported/);
  assert.ok(!(await capture(p)).equals(first));
  await id(p, "x").fill("530");
  await id(p, "drop").click();
  await p.waitForFunction(() =>
    document.querySelector("#stones").innerHTML.includes("rotate("),
  );
  const v = await id(p, "stones").innerHTML();
  await p.waitForFunction(
    (old) => document.querySelector("#stones").innerHTML !== old,
    v,
  );
  await p.waitForFunction(() => !document.querySelector("#undo").disabled);
  assert.match(await id(p, "measure").innerText(), /Tipping joint/);
  assert.equal(await id(p, "drop").isDisabled(), true);
  assert.ok(await svg(p, "#stones polygon"));
  await id(p, "undo").click();
  assert.match(await id(p, "measure").innerText(), /3 supported/);
  await id(p, "clear").click();
  assert.match(await id(p, "measure").innerText(), /0 supported/);
}
const checks = {
  "orbit-ferry": orbit,
  "ripple-duet": ripple,
  "lock-keeper": lock,
  "prism-rail": prism,
  "pendulum-choir": pendulum,
  "kite-lines": kite,
  "boulder-balance": boulder,
};
module.exports = async (p, slug) => checks[slug](p);
module.exports.preview = async (p, slug) => {
  if (slug === "orbit-ferry") {
    await id(p, "fly").click();
    await p.waitForTimeout(2150);
  }
  if (slug === "pendulum-choir") {
    await id(p, "release").click();
    await p.waitForTimeout(1150);
    await id(p, "hold").click();
  }
  if (slug === "kite-lines") {
    await id(p, "trim").fill("47");
    await id(p, "launch").click();
    await p.waitForTimeout(3000);
    await id(p, "hold").click();
  }
  if (slug === "boulder-balance") {
    await id(p, "drop").click();
    await p.waitForFunction(() => !document.querySelector("#undo").disabled);
  }
  if (slug === "lock-keeper") {
    await id(p, "low").click();
    await p.waitForFunction(() => !document.querySelector("#sail").disabled);
    await id(p, "sail").click();
    await p.waitForFunction(() => !document.querySelector("#sail").disabled);
  }
};
