const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

async function checkArtwork(page, download) {
  const name = download.suggestedFilename();
  const bytes = await fs.readFile(await download.path());
  if (name.endsWith(".wav")) {
    const audible = await page.evaluate(async (data) => {
      const file = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      const context = new OfflineAudioContext(1, 1, 22050);
      const audio = await context.decodeAudioData(file.buffer);
      return (
        audio.duration > 0 &&
        audio.getChannelData(0).some((sample) => Math.abs(sample) > 0.001)
      );
    }, bytes.toString("base64"));
    assert.ok(audible, name + " should play the recorded example");
    return;
  }
  assert.match(name, /\.(svg|png)$/);
  const mime = name.endsWith(".svg") ? "image/svg+xml" : "image/png";
  const shape = await page.evaluate(
    async ({ mime, image }) => {
      const paper = new Image();
      paper.src = "data:" + mime + ";base64," + image;
      await paper.decode();
      const thumb = document.createElement("canvas");
      thumb.width = thumb.height = 64;
      const context = thumb.getContext("2d");
      context.drawImage(paper, 0, 0, 64, 64);
      const pixels = context.getImageData(0, 0, 64, 64).data;
      const colors = new Set();
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 32)
          colors.add(
            (pixels[i] >> 4) * 256 +
              (pixels[i + 1] >> 4) * 16 +
              (pixels[i + 2] >> 4),
          );
      }
      return {
        width: paper.naturalWidth,
        height: paper.naturalHeight,
        colors: colors.size,
      };
    },
    { mime, image: bytes.toString("base64") },
  );
  assert.ok(
    shape.width && shape.height && shape.colors >= 3,
    name + " should reopen as a visible drawing",
  );
}
module.exports = checkArtwork;
