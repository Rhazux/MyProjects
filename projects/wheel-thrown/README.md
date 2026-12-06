# Wheel Thrown

Shape a ceramic profile and export a vector drawing of the glazed vessel.

[Play online](https://rhazux.github.io/MyProjects/projects/wheel-thrown/) or open `projects/wheel-thrown/index.html` from the extracted repository in a modern browser. No installation, account, or network connection is needed for the local edition.

![A glazed honey jar on the wheel with seven editable profile stations](docs/images/example.png)

## Try it

1. Open the honey jar, select Belly and widen the radius from 124 to 140 mm.
2. Switch to Celadon, turn the wheel and inspect the changing speckle pattern. Stop the wheel before exporting to fix the chosen view.
3. Download the SVG or use Restore form to return to its original radii.

## How it works

Seven horizontal stations define a smooth, monotone cubic radius profile. Rotation around a common axis produces the walls. The capacity estimate integrates circular sections with a constant 5 mm wall thickness.

Each radius is constrained to 14–140 mm. Use the station menu and range control as keyboard alternatives to dragging. The SVG contains the vessel without editing handles.

Run `node --test projects/wheel-thrown/core.test.cjs` from the repository root.
