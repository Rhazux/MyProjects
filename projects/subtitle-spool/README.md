# Subtitle Spool

Line up an SRT with two timing anchors, audition the captions on a silent reel and export the corrected track.

![A ferry scene with timed subtitles, a cue strip and two editable synchronization anchors.](docs/images/example.png)

The silent illustrated reel starts with three ferry captions. Set the anchors to source 1 → reel 2 and source 9 → reel 14 seconds. The first cue moves from 1–3 s to 2–5 s. Click it to see the caption and export an SRT that another subtitle tool can read. The affine mapping always starts from the original cue sheet, so repeated edits do not accumulate rounding errors. Imported UTF-8 SRTs may contain up to 500 cues and 256 KiB. Overlaps are marked in the cue list. Invalid anchor pairs, damaged cues and collapsed intervals preserve the previous result.

## Run and verify

From a full checkout, open `projects/subtitle-spool/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\subtitle-spool\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/subtitle-spool/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
