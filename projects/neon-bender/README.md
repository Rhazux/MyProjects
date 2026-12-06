# Neon Bender
Form one continuous sign and ignite it from one electrode.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/neon-bender/) or open `projects/neon-bender/index.html` from the extracted gallery. It runs offline in a current browser.

## Try it
Choose Empty jig. Tap pegs 1, 2 and 10 (or select the peg and click Bend to peg). You have 153 units of stock on the bed. Increase the bend radius and strike the tube. Try another discharge colour before exporting the sign.

## Inside
Stock is measured along straight jig spans. A quadratic round at each corner trims no more than 42% of an adjoining span. The discharge follows the continuous SVG path by arc length. Power and bend controls can be used repeatedly. The export excludes the numbered jig.

Run `node --test projects/neon-bender/core.test.cjs` from the repository root.

![Coral glass skyline glowing on a dark numbered pegboard.](docs/images/example.png)
