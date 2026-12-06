# Kite Lines

Open [the live project](https://rhazux.github.io/MyProjects/projects/kite-lines/) or open `projects/kite-lines/index.html` in a current browser from the extracted gallery.

Raise the kite, then hold A or D, a handle, or either half of the sky to pull one line. The line-bias slider holds a steady turn while you experiment with the wind band. Hold flight freezes the trail; the twelve-second run also holds automatically. Save flown ribbon writes an SVG.

A differential pull rotates the kite's heading. Air drag tracks its requested velocity and two oscillating gusts act across the flight window. A projected elliptical boundary keeps the kite on its lines. The model describes a controllable projected flight path.

Run `node --test projects/kite-lines/core.test.cjs` from the repository root.

![A delta kite above coastal dunes with its two control lines](docs/images/example.png)
