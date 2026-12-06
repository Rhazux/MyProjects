const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const Models = {
  yard: require("../projects/switchback-yard/core.js"),
};
async function download(page, selector) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.locator(selector).click(),
  ]);
  return fs.readFile(await file.path(), "utf8");
}
async function braid(p) {
  await p.selectOption("#threads", "3");
  await p.getByRole("button", { name: "Bobbin B" }).click();
  await p.locator("#left").click();
  assert.match(await p.locator("#measure").innerText(), /1 crossing.*B A C/);
  const svg = await download(p, "#save");
  assert.match(svg, /stroke="#79c5b7"/);
  const order = await p.evaluate((text) => {
    const d = new DOMParser().parseFromString(text, "image/svg+xml");
    return [...d.querySelectorAll('path[stroke-width="11"]')].map((path) =>
      path.getAttribute("stroke"),
    );
  }, svg);
  assert.deepEqual(order, ["#efad62", "#dd7898", "#79c5b7"]);
  await p.locator("#undo").click();
  assert.match(await p.locator("#measure").innerText(), /0 crossings.*A B C/);
  assert.equal(await p.locator("#undo").isDisabled(), true);
  await p.locator("#example").click();
  assert.match(await p.locator("#measure").innerText(), /6 crossings/);
}
async function yard(p) {
  await p.locator("summary").click();
  await p.fill("#order", "A A");
  await p.locator("#custom button").click();
  assert.match(await p.locator("#status").innerText(), /Use each wagon once/);
  assert.match(await p.locator("#target").innerText(), /B A D C/);
  await p.fill("#order", "B A");
  await p.locator("#custom button").click();
  for (const [job, manifest] of [
    [null, "BA"],
    ["Harbour mail", "BADC"],
    ["Foundry shift", "CEADB"],
    ["Overnight freight", "FBDACE"],
  ]) {
    if (job) await p.selectOption("#job", { label: job });
    await p.locator("#hint").click();
    assert.match(await p.locator("#status").innerText(), /Shortest route/);
    const moves = Models.yard.solve(Models.yard.start(manifest), manifest);
    for (const action of moves)
      await p.locator('[data-action="' + action + '"]').click();
    assert.match(await p.locator("#status").innerText(), /Manifest complete/);
    assert.ok((await download(p, "#save")).includes("Dispatched: " + manifest));
  }
  await p.locator("#undo").click();
  assert.equal(await p.locator("#hint").isEnabled(), true);
}
async function echo(p) {
  await p.locator("#y").fill("2");
  await p.locator("#wall1").selectOption("Tile");
  const read = async () =>
    (await download(p, "#save"))
      .trim()
      .split("\n")
      .slice(1)
      .map((l) => l.split(","));
  const before = await read();
  assert.equal(Number(before[0][1]), 6);
  assert.ok(Math.abs(Number(before[1][1]) - Math.sqrt(52)) < 0.001);
  await p.locator("#wall1").selectOption("Curtain");
  const after = await read();
  assert.equal(after[1][2], before[1][2]);
  assert.ok(Number(after[1][3]) < Number(before[1][3]));
  await p.locator("#ping").click();
  await p.locator("#status").filter({ hasText: "Click sent" }).waitFor();
  await p.locator("#x").fill("2");
  assert.equal(Number((await read())[0][1]), 0);
}
async function treaty(p) {
  assert.match(
    await p.locator("#result").innerText(),
    /Night cinema.*Jazz tent wins/,
  );
  await p.getByRole("button", { name: "Group 3, 2 voters" }).click();
  await p.locator("#weight").fill("3");
  await p.locator("#weight").press("Tab");
  await p.getByRole("button", { name: "Eliminate Lantern walk" }).click();
  const report = JSON.parse(await download(p, "#save"));
  assert.equal(report.tiebreak, 2);
  assert.deepEqual(report.runoff.rounds.at(-1).votes, [4, 6, 0]);
  await p.getByRole("button", { name: "Move Jazz tent up" }).click();
  assert.equal(
    (await p.locator("#rank > div").first().innerText()).includes("Jazz tent"),
    true,
  );
  await p.locator("#add").click();
  await p.locator("#remove").click();
  await p.locator("#reset").click();
  assert.match(await p.locator("#result").innerText(), /Jazz tent wins/);
}
async function canopy(p) {
  for (const [id, value] of [
    ["seed", "F"],
    ["frule", "F[+F]F"],
    ["angle", "90"],
    ["depth", "1"],
  ])
    await p.fill("#" + id, value);
  await p.locator("#grow").click();
  assert.match(await p.locator("#measure").innerText(), /^3 segments/);
  await p.fill("#frule", "F]");
  await p.locator("#grow").click();
  assert.match(await p.locator("#status").innerText(), /Match each opening/);
  const svg = await download(p, "#save");
  const recipe = await p.evaluate(
    (s) =>
      JSON.parse(
        new DOMParser()
          .parseFromString(s, "image/svg+xml")
          .querySelector("desc").textContent,
      ),
    svg,
  );
  assert.equal(recipe.F, "F[+F]F");
  assert.equal(recipe.angle, 90);
  await p.fill("#frule", "F[+F]F");
  await p.fill("#depth", "2");
  await p.locator("#grow").click();
  assert.match(await p.locator("#measure").innerText(), /^9 segments/);
}
const checks = {
  "braid-bench": braid,
  "switchback-yard": yard,
  "echo-vault": echo,
  "treaty-table": treaty,
  "canopy-script": canopy,
};
module.exports = async (page, slug) => checks[slug](page);
