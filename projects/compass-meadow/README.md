# Compass Meadow

Plant two bar magnets in the meadow and carry a pocket compass between them. Release a tracer from the needle to map the local field.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/compass-meadow/). From the repository root on Windows, run `Start-Process .\projects\compass-meadow\index.html`. The app also opens directly from the offline gallery.

## Try it

Ink a line from the starting compass and move the compass to a new location. Swap the west magnet’s poles. Look at the needle and record a new trace. Move either magnet to design a different field.

Choose an object and tap or drag to move it. Arrow keys move the selected object on the focused meadow. Space inks the field under the compass. The drawing can be saved as a PNG. Restore example returns to the starting setup.

![Interactive Compass Meadow example](docs/images/example.png)

## How it works

Two softened opposite poles represent each bar. The compass reads the normalized sum of all pole fields at its exact position. A midpoint streamline integrator traces both directions and stops at poles, bounds, weak fields or a length limit.

To the right of a single horizontal bar whose north pole faces right, the field points right. Flipping that bar reverses the needle.

Run `node --test projects/compass-meadow/core.test.cjs` from the repository root.
