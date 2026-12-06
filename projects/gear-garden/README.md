# Gear Garden
Assemble a branching train of gears, then rotate its input in either direction.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/gear-garden/) or open `projects/gear-garden/index.html` from the extracted gallery. It runs offline in a current browser.

## Try it
Choose Drive wheel only, select the 12-tooth pinion and mount it at 0°. Crank once. The painted tooth on the pinion makes two reverse turns while the 24-tooth driver makes one. Re-select the driver and try to install another pinion in that same position to see the clearance check.

## Inside
The pitch radius scales with tooth count. Contact constraints set wheel centres, angular speed and phase. The system builds a tree of meshing neighbours and rejects collisions or incidental closed loops. SVG export preserves the current shaft angles. Use the parent menu as an alternative to tapping the hubs.

Run `node --test projects/gear-garden/core.test.cjs` from the repository root.

![Brass gears with ivory tooth markers on a drilled green mounting bed.](docs/images/example.png)
