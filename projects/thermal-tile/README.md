# Thermal Tile

Mark heaters and insulating seams on a ceramic panel. Send a pulse through the glaze and probe the heat spreading from tile to tile.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/thermal-tile/). From the repository root on Windows, run `Start-Process .\projects\thermal-tile\index.html`. The app also opens directly from the offline gallery.

## Try it

Fire the example heaters and watch the front bend around the carved seam. Switch to the probe to compare two cells. Cool the panel, erase a gap in the seam and repeat the same pulse.

Paint across the panel or move the crosshair with the arrow keys. Press Space to apply the selected stylus at the crosshair. The drawing can be saved as a PNG. Restore example returns to the starting setup.

![Interactive Thermal Tile example](docs/images/example.png)

## How it works

A conservative finite-difference update exchanges heat between adjacent cells. Each shared edge transfers a fraction of its temperature difference unless marked as an insulating seam. The color map shows excess temperature above a 20 °C room.

In a two-cell strip with a sealed edge, heat stays on its original cell. With the seam open, a step transfers heat to the cooler cell while preserving the total.

Run `node --test projects/thermal-tile/core.test.cjs` from the repository root.
