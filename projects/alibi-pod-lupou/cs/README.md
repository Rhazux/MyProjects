# Alibi pod lupou

Dva úryvky popisují tentýž případ. Je mezi nimi přímý rozpor, podporuje důkaz výpověď, nebo některá vazba chybí? Aplikace odpoví česky, vysvětlí závěr a položí svědkovi jednu otázku. Ukázkové případy i oba texty můžete měnit.

<a id="spusteni"></a>
## Spuštění na Windows 11

Ověřeno s Node.js **24.22.3**. Potřebujete Node.js 24 LTS s npm a Git. V otevřeném **Příkazovém řádku** (`cmd.exe`) spusťte následující příkazy. První příkaz vytvoří novou složku `MyProjects` v aktuálním adresáři.

```bat
git clone https://github.com/Rhazux/MyProjects.git
cd MyProjects\projects\alibi-pod-lupou\cs
npm ci
if not exist .env copy .env.example .env
notepad .env
```

V Poznámkovém bloku vložte svůj vlastní klíč hned za `OPENAI_API_KEY=`, uložte a zavřete soubor. Klíč si vytvoříte ve [správě API klíčů OpenAI](https://platform.openai.com/api-keys). Pro živé vyhodnocení musí mít váš API projekt dostupný kredit a přístup k modelu `gpt-6-luna`. [Přehled účtování API](https://platform.openai.com/account/billing/overview)

Ve stejné složce spusťte:

```bat
npm start
```

Otevřete [aplikaci na tomto počítači](http://127.0.0.1:3000), ponechte **Odchod z knihovny** a klikněte na **Prověřit výpověď**. Načtení stránky, výběr ukázky i psaní jsou místní operace. Kliknutím pošlete oba texty přes server do OpenAI. Po změně klíče server zastavte pomocí Ctrl+C a spusťte jej znovu. Pokud port 3000 používá jiná aplikace, spusťte před `npm start` příkaz `set PORT=3100` a otevřete `http://127.0.0.1:3100`.

### První verdikt

| Podklad | Text |
| --- | --- |
| Výpověď svědka | Po šesté večer jsem už z knihovny nevyšel. |
| Důkaz | V 18:20 kamera zachytila tohoto svědka, jak vychází z knihovny. |

V ověřené živé ukázce aplikace vrátila **Přímý rozpor**. Záznam zachycuje odchod konkrétního svědka po 18. hodině. Následovala otázka „Můžete popsat, co se dělo kolem vašeho odchodu z knihovny?“ Přesné znění vysvětlení a otázky se mezi voláními může lišit.

Zvolte **Osoba na záznamu**. Důkaz nyní zmiňuje *neznámou osobu*. Čas zůstává stejný, totožnost chybí a závěr živé ukázky zněl **Nelze rozhodnout**. V případu **Čas odchodu** oba podklady popisují odchod svědka v 18:20. Výsledkem bylo **Výpověď a důkaz se shodují**.

![Rozhodující slova u výsledku Nelze rozhodnout při neznámé totožnosti.](docs/images/vysledek.png)

## Testy bez API klíče

Po `npm ci` spusťte ze složky aplikace `npm test`. Testy používají fiktivní případy a uložené odpovědi. Fungují bez souboru `.env`, kreditu i připojení k OpenAI. Prohlížečové testy navíc potřebují jednorázově stáhnout Chromium:

```bat
npx playwright install chromium
npm run test:prohlizec
```

Tyto testy spustí samostatnou instanci aplikace s testovací službou a vytvoří dva snímky v ignorované složce `test-results`. Stejné kontroly provádí [GitHub Actions](../../../.github/workflows/alibi.yml).

[Ukázka pro třídu](docs/PREZENTACE.md) · [Jak funguje požadavek](docs/ARCHITEKTURA.md) · [Anglická verze](../README.md) · [Přehled portfolia](../../../README.cs.md)
