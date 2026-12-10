import express from "express";
import { porovnej } from "./posouzeni.js";

function chybaSluzby(error) {
  if (error.status === 401) return [502, "OpenAI odmítlo klíč. Zkontrolujte OPENAI_API_KEY v souboru .env a restartujte server."];
  if ([403, 404].includes(error.status)) return [502, "Ověřte v projektu OpenAI přístup k modelu gpt-6-luna."];
  if (error.status === 429) {
    if (["insufficient_quota", "billing_hard_limit_reached", "usage_limit_reached", "api_key_spend_limit_exceeded"].includes(error.code)) {
      return [429, "Kredit nebo výdajový limit projektu je vyčerpaný. Zkontrolujte účtování v OpenAI."];
    }
    if (error.code === "rate_limit_exceeded") return [429, "Dočasný limit požadavků. Počkejte chvíli a zkuste to znovu."];
    return [429, "OpenAI hlásí limit. Zkuste to za chvíli a zkontrolujte kredit projektu."];
  }
  if (error.code === "neuplna_odpoved") return [502, "Model nevrátil úplné posouzení. Zkuste případ prověřit znovu."];
  return [502, "Výsledek z OpenAI se nepodařilo získat. Zkontrolujte připojení a zkuste to znovu."];
}

export function vytvorAplikaci({ apiKey = process.env.OPENAI_API_KEY, vyhodnot = porovnej } = {}) {
  const app = express();
  app.use(express.json({ limit: "64kb" }));
  app.use(express.static("public"));

  app.post("/api/proverit", async (req, res) => {
    const { vypoved, dukaz } = req.body ?? {};
    if (![vypoved, dukaz].every(text => typeof text === "string" && text.trim())) {
      return res.status(400).json({ chyba: "Vyplňte výpověď svědka i důkaz." });
    }
    if (vypoved.length > 4000 || dukaz.length > 4000) {
      return res.status(400).json({ chyba: "Zkraťte každý text na nejvýše 4 000 znaků." });
    }
    if (!apiKey?.trim()) {
      return res.status(503).json({ chyba: "Chybí klíč OpenAI. Doplňte OPENAI_API_KEY do souboru .env a restartujte server." });
    }
    try {
      res.json(await vyhodnot({ vypoved, dukaz }, apiKey.trim()));
    } catch (error) {
      const [stav, chyba] = chybaSluzby(error);
      res.status(stav).json({ chyba });
    }
  });

  app.use((error, req, res, next) => {
    res.status(error.status || 500).json({ chyba: "Požadavek se nepodařilo přečíst. Zkontrolujte délku a formát textu." });
  });
  return app;
}
