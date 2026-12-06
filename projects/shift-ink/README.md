# Shift Ink

Animate a lantern moth one pixel at a time, then take its transparent sprite strip into a game.

![A luminous moth in the pixel editor with its animation frames and flight preview.](docs/images/example.png)

**Start blank sprite** gives you a transparent canvas for your own character. Add custom colours to the sixteen-ink palette, draw a pose and duplicate it to create the next one. Undo also restores the animation after starting a blank sprite. The four moth poses open as a 64 × 16 strip. Choose **Mint**, paint a wing and play the loop. Duplicate a frame to hold the pose for a second beat. Undo restores one stroke or frame operation. Enable **Mirror stroke** to paint both sides at once. **Save editable sprite** stores the palette, frame pixels and playback speed in a versioned JSON file. Import it later with **Open sprite**; the PNG strip is the flattened game asset. The editor supports 1–12 frames and 40 undo steps. Onion skin shows the preceding pose, including the loop boundary. The export interleaves rows from all frames and leaves erased pixels transparent. Only the editable pixels enter the PNG.

## Run and verify

From a full checkout, open `projects/shift-ink/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\shift-ink\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/shift-ink/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
