# Alibi Under the Lens

[Česká verze aplikace a návod pro Windows](cs/README.md)

A witness says they stayed in the library after 6:00 p.m. A camera shows someone leaving at 6:20. Does the footage identify the witness? Edit either account to see how one detail changes the verdict. The app explains the result in English, highlights the words it used and suggests one question to ask next.

![The library case open for editing, with the witness statement beside the camera evidence.](docs/images/workspace.png)

<a id="spusteni"></a>
## Try the built-in cases

Open `public/index.html`, choose one of the three library cases and select **Read example verdict**. The gallery serves this static edition. It highlights the source words and needs no account or internet after download. Custom live assessments use the server setup below.

## Run on Windows

Use Node.js 24 LTS with npm. Live checks need an internet connection and your own OpenAI API key with available API credit and access to `gpt-6-luna`. [Manage API keys](https://platform.openai.com/api-keys) · [API billing](https://platform.openai.com/account/billing/overview)

From the repository root in PowerShell, run the following. The setup command creates a local configuration file on first use and preserves an existing one.

```powershell
cd projects/alibi-pod-lupou
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

Set `OPENAI_API_KEY` in that file, save it and close the editor. From the same folder, run:

```powershell
npm start
```

Open [the local app](http://127.0.0.1:3000). Choosing a case and editing the two texts happen in the browser. **Check statement** sends them to OpenAI through the local server. Press Ctrl+C to stop the server. After changing your key, restart it. If port 3000 is busy, set `$env:PORT = '3100'` before starting and open `http://127.0.0.1:3100`.

### Try the library cases

| Example | What changes | Expected verdict |
| --- | --- | --- |
| Leaving the library | The witness denies leaving after 6:00 p.m. The camera records **this witness** leaving at 6:20 p.m. | Direct contradiction |
| Person on camera | The same footage now describes **an unidentified person**. | Inconclusive |
| Time of departure | The witness says they left at 6:20 p.m. and the footage identifies them at that time. | Evidence supports the statement |

The verdicts above are covered by the bundled test cases. The wording of a live explanation or question may vary. Each input accepts up to 4,000 characters. Editing either field clears the previous result. If the source text is in another language, the explanation is requested in English and the highlighted excerpts retain their original wording.

![An inconclusive verdict highlights “an unidentified person” and asks what the witness remembers about them.](docs/images/verdict.png)

## Test without an API key

After `npm ci`, run these commands from the application folder. The browser test uses a local assessment fixture and captures the workspace and verdict in `test-results/`.

```powershell
npm test
npx playwright install chromium
npm run test:browser
```

[Classroom walkthrough](docs/classroom.md) · [How a check works](docs/architecture.md) · [GitHub Actions](../../.github/workflows/alibi.yml) · [Portfolio](../../README.md)
