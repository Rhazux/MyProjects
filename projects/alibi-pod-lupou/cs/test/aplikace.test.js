import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { vytvorAplikaci } from "../aplikace.js";
import { overOdpoved } from "../posouzeni.js";
import ukazky from "./knihovna.json" with { type: "json" };

async function sApi(nastaveni, over) {
  const server = vytvorAplikaci(nastaveni).listen(0, "127.0.0.1");
  await once(server, "listening");
  const adresa = `http://127.0.0.1:${server.address().port}/api/proverit`;
  const post = data => fetch(adresa, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data)
  });
  try { await over(post); }
  finally { await new Promise(resolve => server.close(resolve)); }
}

test("Vstup se ověřuje před voláním modelu", async () => {
  await sApi({ apiKey: "", vyhodnot: assert.fail }, async post => {
    for (const data of [{}, { vypoved: "  ", dukaz: "něco" }, { vypoved: {}, dukaz: "a" }, { vypoved: "a".repeat(4001), dukaz: "a" }]) {
      assert.equal((await post(data)).status, 400);
    }
    const r = await post(ukazky[0].vstup);
    assert.equal(r.status, 503);
    assert.match((await r.json()).chyba, /Chybí klíč OpenAI/);
  });
});

for (const { vstup, odpoved } of ukazky) {
  test(`Uložená odpověď: ${odpoved.verdikt}`, async () => {
    let volani = 0;
    const vyhodnot = data => {
      volani++;
      assert.deepEqual(data, vstup);
      return overOdpoved({ status: "completed", output_text: JSON.stringify(odpoved) }, data);
    };
    await sApi({ apiKey: "test", vyhodnot }, async post => {
      const r = await post(vstup);
      assert.equal(r.status, 200);
      assert.deepEqual(await r.json(), odpoved);
      assert.equal(volani, 1);
    });
  });
}

test("Nepřesná citace se vynechá, neplatný verdikt či neúplné JSON se odmítnou", () => {
  const { vstup, odpoved } = ukazky[0];
  const kontrola = data => overOdpoved({ status: "completed", output_text: JSON.stringify(data) }, vstup);
  assert.equal(kontrola({ ...odpoved, citaceDukaz: "jiná osoba" }).citaceDukaz, "");
  for (const data of [null, {}, { ...odpoved, verdikt: "jiný" }, { ...odpoved, otazka: " " }]) {
    assert.throws(() => kontrola(data), { code: "neuplna_odpoved" });
  }
  assert.throws(() => overOdpoved({ status: "completed", output_text: "{" }, vstup));
  assert.throws(() => overOdpoved({ status: "incomplete", output_text: JSON.stringify(odpoved) }, vstup));
});

for (const [status, code, vzor] of [[401, "", /odmítlo klíč/], [429, "insufficient_quota", /Kredit/],
  [429, "rate_limit_exceeded", /Počkejte/], [429, "", /zkontrolujte kredit/], [503, "", /připojení/]]) {
  test(`Chyba služby ${status} ${code}`, async () => {
    const vyhodnot = () => { throw Object.assign(new Error(), { status, code }); };
    await sApi({ apiKey: "test", vyhodnot }, async post => {
      const r = await post(ukazky[0].vstup);
      assert.equal(r.status, status === 429 ? 429 : 502);
      const data = await r.json();
      assert.match(data.chyba, vzor);
      assert.equal(data.verdikt, undefined);
    });
  });
}
