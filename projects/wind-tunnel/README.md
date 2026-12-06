# Wind Tunnel

![Smoke filaments bending around a test profile in a gridded chamber](docs/images/example.png)


Open `projects/wind-tunnel/index.html`. Fifteen inlet filaments pass a test article. Change incidence, select a body or draw an outline. Enter ordered vertices instead for keyboard input. Tap open air to release up to twelve custom filaments, or use the coordinate fields. Save flow plate downloads the complete drawing as SVG.

Try a nozzle at (300, 170) in the initial airfoil. It is rejected inside the solid. At (28, 98) it produces a trace. A freehand body needs a simple outline with at least three points and sufficient area. Reset chamber restores the initial foil and removes custom seeds.

A finite-difference stream-function solver holds a constant value through the model. A midpoint integrator follows the field until it reaches the boundary, a low-speed region or the body. Colours mark relative local speed at tracer points. This steady, coarse, inviscid experiment does not model drag or separation. Run `node --test projects/wind-tunnel/core.test.cjs` from the repository root.
