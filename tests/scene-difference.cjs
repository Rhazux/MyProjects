async function difference(page, before, after) {
  return page.evaluate(
    async (images) => {
      const bitmaps = await Promise.all(
        images.map(async (source) => {
          const im = new Image();
          im.src = "data:image/png;base64," + source;
          await im.decode();
          return im;
        }),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(500, Math.max(...bitmaps.map((b) => b.width)));
      canvas.height = Math.round(
        canvas.width * Math.max(...bitmaps.map((b) => b.height / b.width)),
      );
      const g = canvas.getContext("2d", { willReadFrequently: true });
      const arrays = bitmaps.map((b) => {
        g.fillStyle = "white";
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.drawImage(b, 0, 0, canvas.width, (canvas.width * b.height) / b.width);
        return g.getImageData(0, 0, canvas.width, canvas.height).data;
      });
      let changed = 0;
      for (let i = 0; i < arrays[0].length; i += 4)
        if (
          [0, 1, 2].some(
            (c) => Math.abs(arrays[0][i + c] - arrays[1][i + c]) >= 14,
          )
        )
          changed++;
      return changed;
    },
    [before, after].map((b) => b.toString("base64")),
  );
}
async function nextDrawing(page, surface, previous) {
  const limit = Date.now() + 3200;
  do {
    const current = await surface.screenshot();
    if ((await difference(page, previous, current)) >= 16) return current;
    await page.waitForTimeout(70);
  } while (Date.now() < limit);
  throw Error("The subject did not visibly change.");
}

module.exports = { difference, nextDrawing };
