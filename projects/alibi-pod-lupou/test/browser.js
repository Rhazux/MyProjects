// Run an isolated server with local example assessments.
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { createApp } from "../application.js";
import examples from "./library.json" with { type: "json" };

let calls = 0, release, hold = false, fail = false;
async function fixtureAssessment(input) {
  calls++;
  if (hold) await new Promise(resolve => { release = resolve; });
  if (fail) throw new Error("Simulated service failure");
  const record = examples.find(z => z.input.statement === input.statement && z.input.evidence === input.evidence);
  assert.ok(record, "Unknown fixture case");
  return record.response;
}

const browser = await chromium.launch();
const server = createApp({ apiKey: "test", assess: fixtureAssessment }).listen(0, "127.0.0.1");
await once(server, "listening");
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, locale: "en-US" });
  const errors = [];
  page.on("response", response => { if (response.status() >= 400 && !response.url().endsWith("/api/assess")) errors.push(response.url()); });
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.title(), "Alibi Under the Lens");
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  const submit = page.getByRole("button", { name: "Check statement" });
  const picker = page.getByLabel("Example case");
  const field = page.getByLabel("Witness statement", { exact: true });
  const result = page.locator("#result");
  const state = value => page.locator(`#result[data-state="${value}"]`).waitFor();
  await page.keyboard.press("Tab");
  assert(await picker.evaluate(el => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert(await field.evaluate(el => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert(await page.locator("#evidence").evaluate(el => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert(await submit.evaluate(el => el === document.activeElement));
  assert((await submit.boundingBox()).y + (await submit.boundingBox()).height <= 768);
  await submit.blur();
  await mkdir("test-results", { recursive: true });
  await page.screenshot({ path: "test-results/workspace.png" });
  for (const [i, id] of ["departure", "identity", "time"].entries()) {
    await picker.selectOption(id);
    assert.equal(calls, i);
    assert.equal(await field.inputValue(), examples[i].input.statement);
    await submit.click();
    await state("complete");
    assert.equal(await page.locator("#verdict").textContent(), examples[i].response.verdict);
    assert.equal(await page.locator("#explanation").textContent(), examples[i].response.explanation);
    assert.equal(await page.locator("#question").textContent(), examples[i].response.question);
    assert.deepEqual(await page.locator("mark").allTextContents(), [examples[i].response.statementQuote, examples[i].response.evidenceQuote]);
    if (id === "identity") await result.screenshot({ path: "test-results/verdict.png" });
  }
  await field.fill("An edited statement");
  await state("ready");
  assert.equal(await page.locator("mark").count(), 0);
  assert.equal(calls, 3);

  await picker.selectOption("departure");
  hold = true;
  await submit.dblclick();
  await state("pending");
  assert.equal(calls, 4);
  await field.fill("A new statement while waiting.");
  await state("ready");
  release();
  hold = false;
  await picker.selectOption("time");
  fail = true;
  await submit.click();
  await state("error");
  assert.equal(await field.inputValue(), examples[2].input.statement);
  assert.equal(await page.locator("mark").count(), 0);
  assert.equal(calls, 5);
  await field.fill(" ");
  await submit.click();
  assert.equal(await page.locator("#verdict").textContent(), "Missing case details");
  assert.equal(calls, 5);
  await page.setViewportSize({ width: 390, height: 844 });
  await picker.selectOption("identity");
  const first = await field.boundingBox(), second = await page.locator("#evidence").boundingBox();
  assert(second.y >= first.y + first.height);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  fail = false;
  await submit.click();
  await state("complete");
  assert.equal(await page.locator("#verdict").textContent(), "Inconclusive");
  assert.deepEqual(errors, []);
  console.log("Browser checks passed for all three cases, keyboard navigation, duplicate submission, editing, service errors and mobile layout.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
