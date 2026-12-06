# Territory Atlas

Found a settlement and adjust its influence. Its neighbours redraw their borders immediately as you shape the island.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/territory-atlas/) or open `projects/territory-atlas/index.html` in an extracted copy of the gallery. The project works offline.

## Try it

Select a harbour, increase its influence and watch its boundary shift toward its neighbours. Plant a rival settlement nearby, rename it and inspect their land shares. Try placing two sites close together before exporting the map.

## Inside

Every point on the island belongs to the site with the smallest squared distance minus squared influence radius. Each region is computed by clipping the island polygon against the pairwise power bisectors. Land shares use polygon areas; a dominated settlement can legitimately have no land.

Run `node --test projects/territory-atlas/core.test.cjs` from the repository root.

![Colored island territories with labelled towns, a compass and illustrated ridges.](docs/images/example.png)
