# Zoetrope Drum
Build a looping strip for a slotted optical toy.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/zoetrope-drum/) or open `projects/zoetrope-drum/index.html` from the extracted gallery. It runs offline in a current browser.

## Try it
Spin the drum and compare Open shutter with Slit exposure. Brake it partway around, select slot 3, and replace Float with Leap. Spin again to see the repeated pose. Reverse strip lets you play the gallop backwards.

## Inside
An eight-slot angular sampler selects the visible pose. RPM controls the elapsed time for three complete turns. A ghosted neighbour in the open-port view illustrates motion smear. Frame selection, brake and speed all work from the keyboard. Download the eight edited stills as an SVG strip.

Run `node --test projects/zoetrope-drum/core.test.cjs` from the repository root.

![Slotted picture drum and a magnified view of a leaping hare.](docs/images/example.png)
