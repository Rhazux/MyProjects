# Splice Ledger

Listen to a short cue, set two boundaries and export a playable WAV. The example is a five-note phrase generated on your computer at 8,000 Hz. A current browser with Web Audio is the only prerequisite.

Open `index.html` or run this in Windows PowerShell from the repository root:

```powershell
Start-Process .\projects\splice-ledger\index.html
```

![A waveform with the interval from 0.25 to 0.75 seconds selected for a 4,000-sample export.](docs/images/example.png)

- **In point** and **Out point** accept seconds. Each snaps to the nearest sample boundary and clips to the cue. Arrow keys move the two sample sliders one frame at a time.
- The example starts at 0.25 s and ends at 0.75 s. **Audition selection** plays that half second. A new audition or boundary edit stops the preceding one.
- **Export PCM WAV** saves `splice-ledger-2000-6000.wav`. Use **Open WAV** to reopen it. The new cue has 4,000 samples at 8,000 Hz. **Restore example cue** recovers the original.
- Moving one boundary past the other collapses the selection. Move either boundary outward to enable audition and export again.

### What gets written

The in point belongs to the cut and the out point is exclusive. The example contains samples 2,000 through 5,999. Each signed 16-bit sample occupies two bytes, giving 8,000 PCM bytes and a 44-byte WAV header. Export copies the input samples and sample rate directly. The audio device can resample playback independently.

Imports accept little-endian RIFF/WAVE with a single mono 16-bit PCM format chunk (16 bytes, or 18 with an empty extension), followed by one nonempty data chunk. Unknown, correctly padded metadata chunks are skipped. The rate must be 8,000–96,000 Hz, the file at most 4 MiB and the cue at most 120 seconds. Truncated chunks or unsupported formats leave the current cue available.

From the repository root, `node --test projects/splice-ledger/core.test.cjs` runs the rule checks with Node.js 24.

**Zoom to selection** expands the selected samples across the waveform. The edge labels give absolute source time. **Show whole cue** restores the full timeline; either view exports exactly the same range.
