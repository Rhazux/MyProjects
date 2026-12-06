# Dither Quilt

Print a still life with four inks. Inspect where each colour decision sends its error, or switch to a repeating woven threshold.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/dither-quilt/). From the repository root on Windows, run `start projects/dither-quilt/index.html`. The bundled example works offline.

## Try it

Print the citrus plate using error diffusion. Move the loupe across an orange, switch to ordered threshold and compare the pixel pattern. Replace the shadow ink and print the final rows.

Click either proof to move the loupe. Use the proof row and sample column sliders for keyboard inspection. Select an ink well to replace its colour.

## How it works

The source is an 80 × 56 artwork. Squared RGB distance picks the closest ink. Diffusion carries residual error to four unprocessed neighbors with Floyd–Steinberg weights; the ordered option applies a repeated 4 × 4 Bayer threshold. The PNG keeps the proof at its native pixel resolution.

Use **Save four-ink PNG** to keep your result and **Restore example** to start again. Run `node --test projects/dither-quilt/core.test.cjs` from the repository root.

![A citrus still life next to a four-ink pixel proof, with a magnified patch and four hand-picked ink swatches](docs/images/example.png)
