# Lens Loom
Build a thin converging lens and focus an inverted lantern slide on a screen.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/lens-loom/) or open `projects/lens-loom/index.html` from the extracted gallery. It runs offline in a current browser.

## Try it
With crown glass, a 45 cm face radius gives a 45 cm focal length. The object at 90 cm focuses onto a screen at 90 cm with equal-size inversion. Tap Rack to focus and watch the carriage move and the image sharpen. Switch slides and use Trace a light pulse to replay the light path.

## Inside
A symmetric thin lens in air has f = R/[2(n − 1)]. Paraxial rays leaving a finite aperture determine blur away from the conjugate plane. The diagram shows an illustrative ground-glass rendering and the thin-lens magnification in the readout. Hand controls and sliders work without dragging. Export the entire bench as SVG.

Run `node --test projects/lens-loom/core.test.cjs` from the repository root.

![Three rays passing through a lens and an inverted lighthouse on a ground-glass screen.](docs/images/example.png)
