# Pocket Darkroom

![A black-and-white lake print beside an editable shadow, midtone and highlight curve](docs/images/example.png)


Open `projects/pocket-darkroom/index.html`. Stillwater is an original, deterministic image of a ridge, lake reflection and pines. Choose a film recipe or drag any of three curve pins. Select a control point and use its range input for keyboard editing. Reverse the negative, compare with the original and save a developed PNG.

Linear proof preserves the original light levels. On Deep matte, input 128 prints as 104. The histogram always describes the unmodified source. Conversion uses luminance-weighted RGB followed by a five-knot piecewise-linear lookup table. Crossed output levels permit solarisation. PNG, JPEG and WebP files up to 12 MB open locally and are downsampled to a 1,400-pixel longest side; a failed decode preserves the working print. Restore Stillwater resets the image and curve.

Run `node --test projects/pocket-darkroom/core.test.cjs` from the repository root.
