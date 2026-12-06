# Polar Parlor

Lay translucent films over a light box and turn the analyzer ring. Overlapping shapes reveal colors that change with their axes and thickness.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/polar-parlor/). From the repository root on Windows, run `Start-Process .\projects\polar-parlor\index.html`. The app also opens directly from the offline gallery.

## Try it

Turn the analyzer from crossed to parallel and compare the bare background to the layered flower. Lay a second film over a colored petal and change the angle again. Lift the last film to compare the original color.

Tap the illuminated window to lay a film there. Drag the brass analyzer ring to rotate it. On the focused drawing, use the arrows to move the crosshair and Space to lay a film. The drawing can be saved as a PNG. Restore example returns to the starting setup.

![Interactive Polar Parlor example](docs/images/example.png)

## How it works

The light starts linearly polarized. Each film applies a rotated Jones retarder with its chosen optical path difference. The analyzer projects the outgoing complex electric field on a second axis. Three display wavelengths approximate the transmitted color. Up to twelve cutouts can overlap.

Two crossed ideal polarizers transmit nearly zero on bare glass. A half-wave film whose axis is 45° to the first polarizer rotates that wavelength into the analyzer.

Run `node --test projects/polar-parlor/core.test.cjs` from the repository root.
