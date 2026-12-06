# Beat Mosaic

Build two loops of different lengths, hear their accents slide past each other and record the full cycle.

![Two concentric rhythm rings with coral and turquoise steps and an editable step sequencer.](docs/images/example.png)

Toggle accents in the kick and bell rows. The example uses lengths 3 and 4, so the pair repeats every 12 eighth notes. At 120 BPM the bounce lasts exactly 3 seconds, or 66,150 mono samples at 22,050 Hz. Change both lengths to 4 to get a four-pulse loop. **Step once** inspects positions silently, while **Play rhythm** enables local synthesized sound. The bounce follows the same accent arrays and envelopes and includes any tail wrapping into the first pulse. Each ring supports 2–12 steps.

## Run and verify

From a full checkout, open `projects/beat-mosaic/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\beat-mosaic\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/beat-mosaic/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
