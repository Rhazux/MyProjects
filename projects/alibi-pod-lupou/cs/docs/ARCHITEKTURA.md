# Od kliknutí k verdiktu

| Krok | Co dělá kód |
| --- | --- |
| Psaní a volba příkladu | [public/app.js](../public/app.js) naplní obě pole. Funkce `zmena` vymaže předchozí verdikt a zruší čekající požadavek. |
| Odeslání | Obsluha `submit` ve stejném souboru uloží aktuální texty a provede jeden `fetch` na `POST /api/proverit`. Tlačítko zůstane během čekání zakázané. |
| Klíč a vstupy | Startovací příkaz v [package.json](../package.json) načte místní `.env` do prostředí procesu. [server.js](../server.js) spustí Express na 127.0.0.1. Funkce `vytvorAplikaci` v [aplikace.js](../aplikace.js) přečte `process.env.OPENAI_API_KEY`. Obsluha POST ověří oba texty, délku i přítomnost klíče. Web zpřístupňuje pouze složku `public`. |
| Volání modelu | `porovnej` v [posouzeni.js](../posouzeni.js) nastaví pravidla v `instructions` a pošle texty jako data případu v `input`. Oficiální SDK zavolá `client.responses.create` s modelem `gpt-6-luna` a s JSON schématem. |
| Ověření odpovědi | `overOdpoved` zkontroluje dokončení, platný JSON, jeden ze tří verdiktů, vysvětlení a otázku. Každý úryvek porovná s příslušným původním textem. Při neshodě vrátí prázdnou citaci. |
| Zobrazení | `zobraz` a `zvyrazni` v [public/app.js](../public/app.js) vloží výsledek jako text a vyznačí přesnou shodu pomocí `mark`. Odpověď se použije pouze u požadavku, který stále náleží aktuálním vstupům. |

Testy předávají do `vytvorAplikaci` místní náhradu funkce `vyhodnot`. Běžný start použije skutečnou funkci `porovnej`. [Spuštění a testy](../README.md)
