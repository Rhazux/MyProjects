import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "../application.js";
import { assessCase, validateResponse } from "../assessment.js";
import examples from "./library.json" with { type: "json" };

async function withApi(options, check, route = "/api/assess") {
  const server = createApp(options).listen(0, "127.0.0.1");
  await once(server, "listening");
  const endpoint = `http://127.0.0.1:${server.address().port}${route}`;
  const post = data => fetch(endpoint, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data)
  });
  try { await check(post); }
  finally { await new Promise(resolve => server.close(resolve)); }
}

test("Validate case text before calling the model", async () => {
  await withApi({ apiKey: "", assess: assert.fail }, async post => {
    for (const data of [{}, { statement: "  ", evidence: "some evidence" }, { statement: {}, evidence: "a" }, { statement: "a".repeat(4001), evidence: "a" }]) {
      assert.equal((await post(data)).status, 400);
    }
    const r = await post(examples[0].input);
    assert.equal(r.status, 503);
    assert.match((await r.json()).error, /Missing OpenAI API key/);
  });
});

for (const { input, response } of examples) {
  test(`Example assessment: ${response.verdict}`, async () => {
    let calls = 0;
    const assess = data => {
      calls++;
      assert.deepEqual(data, input);
      return validateResponse({ status: "completed", output_text: JSON.stringify(response) }, data);
    };
    await withApi({ apiKey: "test", assess }, async post => {
      const r = await post(input);
      assert.equal(r.status, 200);
      assert.deepEqual(await r.json(), response);
      assert.equal(calls, 1);
    });
  });
}

test("Discard mismatched quotes and reject incomplete or invalid assessments", () => {
  const { input, response } = examples[0];
  const validate = data => validateResponse({ status: "completed", output_text: JSON.stringify(data) }, input);
  assert.equal(validate({ ...response, evidenceQuote: "a different person" }).evidenceQuote, "");
  for (const data of [null, {}, { ...response, verdict: "other" }, { ...response, question: " " }]) {
    assert.throws(() => validate(data), { code: "incomplete_assessment" });
  }
  assert.throws(() => validateResponse({ status: "completed", output_text: "{" }, input));
  assert.throws(() => validateResponse({ status: "incomplete", output_text: JSON.stringify(response) }, input));
});

for (const [status, code, pattern] of [[401, "", /rejected the API key/], [429, "insufficient_quota", /out of credit/],
  [429, "rate_limit_exceeded", /Wait a moment/], [429, "", /check your project credit/], [503, "", /connection/]]) {
  test(`Service error ${status} ${code}`, async () => {
    const assess = () => { throw Object.assign(new Error(), { status, code }); };
    await withApi({ apiKey: "test", assess }, async post => {
      const r = await post(examples[0].input);
      assert.equal(r.status, status === 429 ? 429 : 502);
      const data = await r.json();
      assert.match(data.error, pattern);
      assert.equal(data.verdict, undefined);
    });
  });
}

test("The published endpoint accepts its original field names and returns English content", async () => {
  const { input, response } = examples[0];
  const assess = received => { assert.deepEqual(received, input); return response; };
  await withApi({ apiKey: "test", assess }, async post => {
    const invalid = await post({});
    assert.equal(invalid.status, 400);
    assert.match((await invalid.json()).chyba, /witness statement/);
    const result = await post({ vypoved: input.statement, dukaz: input.evidence });
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), {
      verdikt: response.verdict, vysvetleni: response.explanation, otazka: response.question,
      citaceVypoved: response.statementQuote, citaceDukaz: response.evidenceQuote
    });
  }, "/api/proverit");
});

test("The SDK requests English analysis and preserves source-language excerpts", async t => {
  const input = { statement: "Je suis sorti à six heures.", evidence: "Le témoin est sorti à six heures." };
  const expected = { verdict: "Evidence supports the statement", explanation: "Both accounts describe the same departure time.",
    question: "What happened after you left?", statementQuote: "six heures", evidenceQuote: "Le témoin" };
  let requests = 0;
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    requests++;
    const body = JSON.parse(init.body);
    assert.deepEqual(JSON.parse(body.input), input);
    assert.match(body.instructions, /question in English/);
    assert.match(body.instructions, /preserving its original language/);
    assert.deepEqual(body.text.format.schema.properties.verdict.enum, [
      "Direct contradiction", "Evidence supports the statement", "Inconclusive"
    ]);
    return Response.json({ object: "response", status: "completed", output: [
      { type: "message", role: "assistant", content: [{ type: "output_text", text: JSON.stringify(expected) }] }
    ] });
  });
  assert.deepEqual(await assessCase(input, "test-fixture"), expected);
  assert.equal(requests, 1);
});
