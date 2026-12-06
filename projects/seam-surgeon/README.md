# Seam Surgeon

Paint the parts of an illustration to protect or remove. Follow a low-energy path as it slips out of the picture.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/seam-surgeon/) or open `projects/seam-surgeon/index.html` in an extracted copy of the gallery. The project works offline.

## Try it

Protect the lighthouse with a brush and paint Remove through the empty water beside it. Turn on the energy map, carve six paths and compare the width with the original. Undo the cut or export the retouched illustration without guides.

## Inside

The editor stores a 160 × 96 raster. A dynamic-programming search minimizes the sum of local colour gradients down a connected vertical path. Positive and negative mask weights steer the path. Cutting removes one pixel from each scanline, including its mask; Undo restores the image and mask together.

Run `node --test projects/seam-surgeon/core.test.cjs` from the repository root.

![A small lighthouse beside colourful harbour roofs, with the next seam highlighted.](docs/images/example.png)
