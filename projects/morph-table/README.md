# Morph Table

Pair landmarks on a manta ray and a maple leaf. Move their outlines and watch the space between them take shape.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/morph-table/) or open `projects/morph-table/index.html` in an extracted copy of the gallery. The project works offline.

## Try it

Drag the manta’s left wing out, swap the selected tip with another maple landmark and scrub the blend. Press Play morph to see why the ordering of the pairs matters. Restore the outline match and save the in-between plate.

## Inside

Twelve ordered points define each outline. Correspondence is always a permutation; assigning an occupied target exchanges the two pairings. Interpolation blends each coordinate, then triangulates the current silhouette around its centroid as a fan. Crossed pairings can deliberately fold the fan.

Run `node --test projects/morph-table/core.test.cjs` from the repository root.

![A faceted lavender shape between a manta ray and a maple leaf.](docs/images/example.png)
