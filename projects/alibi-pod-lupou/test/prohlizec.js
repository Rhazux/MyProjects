// Samostatná testovací instance. Server dostává nahrané odpovědi místo přístupu k OpenAI.
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { vytvorAplikaci } from "../aplikace.js";
import ukazky from "./knihovna.json" with { type: "json" };

let volani = 0, odemkni, pozdrzet = false, selhat = false;
async function nahravka(vstup) {
  volani++;
  if (pozdrzet) await new Promise(resolve => { odemkni = resolve; });
  if (selhat) throw new Error("Modelová chyba služby");
  const zaznam = ukazky.find(z => z.vstup.vypoved === vstup.vypoved && z.vstup.dukaz === vstup.dukaz);
  assert.ok(zaznam, "Neznámý testovací případ");
  return zaznam.odpoved;
}

const browser = await chromium.launch();
const server = vytvorAplikaci({ apiKey: "test", vyhodnot: nahravka }).listen(0, "127.0.0.1");
await once(server, "listening");
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, locale: "cs-CZ" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.evaluate(() => document.fonts.ready);
  const klik = page.getByRole("button", { name: "Prověřit výpověď" });
  const vyber = page.getByLabel("Ukázkový případ");
  const pole = page.getByLabel("Výpověď svědka", { exact: true });
  const vysledek = page.locator("#vysledek");
  const stav = hodnota => page.locator(`#vysledek[data-stav="${hodnota}"]`).waitFor();
  await page.keyboard.press("Tab");
  assert(await vyber.evaluate(el => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert(await pole.evaluate(el => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert(await page.locator("#dukaz").evaluate(el => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert(await klik.evaluate(el => el === document.activeElement));
  assert((await klik.boundingBox()).y + (await klik.boundingBox()).height <= 768);
  await klik.blur();
  await mkdir("test-results", { recursive: true });
  await page.screenshot({ path: "test-results/pracovni-plocha.png" });
  for (const [i, id] of ["odchod", "osoba", "cas"].entries()) {
    await vyber.selectOption(id);
    assert.equal(volani, i);
    assert.equal(await pole.inputValue(), ukazky[i].vstup.vypoved);
    await klik.click();
    await stav("hotovo");
    assert.equal(await page.locator("#verdikt").textContent(), ukazky[i].odpoved.verdikt);
    assert.deepEqual(await page.locator("mark").allTextContents(), [ukazky[i].odpoved.citaceVypoved, ukazky[i].odpoved.citaceDukaz]);
    if (id === "osoba") await vysledek.screenshot({ path: "test-results/vysledek.png" });
  }
  await pole.fill("Upravená výpověď");
  await stav("pripraveno");
  assert.equal(await page.locator("mark").count(), 0);
  assert.equal(volani, 3);

  await vyber.selectOption("odchod");
  pozdrzet = true;
  await klik.dblclick();
  await stav("ceka");
  assert.equal(volani, 4);
  await pole.fill("Nový text během čekání.");
  await stav("pripraveno");
  odemkni();
  pozdrzet = false;
  await vyber.selectOption("cas");
  selhat = true;
  await klik.click();
  await stav("chyba");
  assert.equal(await pole.inputValue(), ukazky[2].vstup.vypoved);
  assert.equal(await page.locator("mark").count(), 0);
  assert.equal(volani, 5);
  await pole.fill(" ");
  await klik.click();
  assert.equal(await page.locator("#verdikt").textContent(), "Chybí podklady");
  assert.equal(volani, 5);
  await page.setViewportSize({ width: 390, height: 844 });
  await vyber.selectOption("osoba");
  const prvni = await pole.boundingBox(), druhe = await page.locator("#dukaz").boundingBox();
  assert(druhe.y >= prvni.y + prvni.height);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  selhat = false;
  await klik.click();
  await stav("hotovo");
  assert.equal(await page.locator("#verdikt").textContent(), "Nelze rozhodnout");
  assert.deepEqual(errors, []);
  console.log("Chromium: tři případy, klávesnice, dvojklik, editace, chyba a mobil prošly.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
