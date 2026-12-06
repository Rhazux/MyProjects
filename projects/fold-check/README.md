# Fold Check

Turn a reading-order manuscript into duplex sheets. Inspect both faces before you fold the booklet.

![A two-page imposition proof with a fold line and a sheet navigator.](docs/images/example.png)

Start with the eight-page Tidal Almanac. The outer sheet pairs pages 8 and 1 on its front, then 2 and 7 on its back. Select **Next sheet** for the inner folio. Editing the manuscript to five titles still requires two sheets, with three blank pages. Right-edge binding mirrors each pair. The imposition walks inward from the two ends of the padded manuscript. **Print imposed sheets** sends every face in duplex order to the browser. Choose landscape, two-sided printing and short-edge flipping. Fold a test sheet before printing a full run.

## Run and verify

From a full checkout, open `projects/fold-check/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\fold-check\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/fold-check/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
