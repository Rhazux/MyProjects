import express from "express";
import { fileURLToPath } from "node:url";
import { assessCase } from "./assessment.js";

function serviceError(error) {
  if (error.status === 401) return [502, "OpenAI rejected the API key. Check OPENAI_API_KEY in .env and restart the server."];
  if ([403, 404].includes(error.status)) return [502, "Check that your OpenAI project has access to gpt-6-luna."];
  if (error.status === 429) {
    if (["insufficient_quota", "billing_hard_limit_reached", "usage_limit_reached", "api_key_spend_limit_exceeded"].includes(error.code)) {
      return [429, "Your OpenAI project has run out of credit or reached its spending limit. Check its billing settings."];
    }
    if (error.code === "rate_limit_exceeded") return [429, "Too many requests. Wait a moment and try again."];
    return [429, "OpenAI reported a usage limit. Try again shortly and check your project credit."];
  }
  if (error.code === "incomplete_assessment") return [502, "The model returned an incomplete assessment. Try checking the case again."];
  return [502, "Could not reach OpenAI for an assessment. Check your connection and try again."];
}

// Previously published clients use these wire names. Both routes use the same assessor.
const legacyRoute = "/api/proverit";
function sendError(req, res, status, message) {
  return res.status(status).json(req.route?.path === legacyRoute || req.path.toLowerCase().replace(/\/$/, "") === legacyRoute
    ? { chyba: message } : { error: message });
}

export function createApp({ apiKey = process.env.OPENAI_API_KEY, assess = assessCase } = {}) {
  const app = express();
  app.use(express.json({ limit: "64kb" }));
  app.get("/runtime.js", (_req,res)=>res.type("application/javascript").send("window.alibiLiveServer = true;"));
  app.use(express.static(fileURLToPath(new URL("./public/", import.meta.url))));

  async function check(req, res) {
    const legacy = req.route.path === legacyRoute;
    const body = req.body ?? {};
    const statement = legacy ? body.vypoved : body.statement;
    const evidence = legacy ? body.dukaz : body.evidence;
    if (![statement, evidence].every(text => typeof text === "string" && text.trim())) {
      return sendError(req, res, 400, "Enter both a witness statement and a piece of evidence.");
    }
    if (statement.length > 4000 || evidence.length > 4000) {
      return sendError(req, res, 400, "Keep each text to 4,000 characters or fewer.");
    }
    if (!apiKey?.trim()) {
      return sendError(req, res, 503, "Missing OpenAI API key. Set OPENAI_API_KEY in .env and restart the server.");
    }
    try {
      const result = await assess({ statement, evidence }, apiKey.trim());
      return res.json(legacy ? {
        verdikt: result.verdict, vysvetleni: result.explanation, otazka: result.question,
        citaceVypoved: result.statementQuote, citaceDukaz: result.evidenceQuote
      } : result);
    } catch (error) {
      const [status, message] = serviceError(error);
      return sendError(req, res, status, message);
    }
  }
  app.post("/api/assess", check);
  app.post(legacyRoute, check);
  app.use((error, req, res, next) => {
    sendError(req, res, error.status || 500, "Could not read the request. Check the text length and JSON format.");
  });
  return app;
}
