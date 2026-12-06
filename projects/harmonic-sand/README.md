# Harmonic Sand
Make ordered grain patterns on a square resonance plate.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/harmonic-sand/) or open `projects/harmonic-sand/index.html` from the extracted gallery. It runs offline in a current browser.

## Try it
Scatter the fine sand and drive the 3 × 5 mode. The plate shakes as grains settle into low-amplitude lines. Try a different order or mixture and drive it again. Two equal orders at 100% cancel; the last pattern stays on the plate. Export the visible plate as SVG.

## Inside
The standing mode is a weighted difference of two separable cosine modes. A bounded gradient descent moves grains toward nodal curves. The display animates redistribution and agitation, rather than integrating molecular collisions. The readout reports the grains’ mean absolute mode amplitude.

Run `node --test projects/harmonic-sand/core.test.cjs` from the repository root.

![Fine sand traces a symmetric nodal pattern on a square dark plate beside the mode display.](docs/images/example.png)
