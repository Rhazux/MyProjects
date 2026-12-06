# Marbling Comb

Make a marbled sheet of paper by dropping ink into a bath and deforming its surface.

[Play online](https://rhazux.github.io/MyProjects/projects/marbling-comb/) or open `projects/marbling-comb/index.html` from the extracted repository in a modern browser. No installation, account, or network connection is needed for the local edition.

![Combed bands of ochre, sea glass, vermilion and blue ink in the wooden tray](docs/images/example.png)

## Try it

1. Clean the bath. Drop Prussian blue at the centre, then drop a smaller vermilion circle there. The second drop pushes the blue out into a ring.
2. Select Comb and drag in any direction. Choose Curl and tap a point. Use Undo mark to compare prints.
3. Lift the actual 480 × 336 bath as a PNG. Restore example reloads the populated demonstration.

## How it works

The renderer traces each paper pixel backward through a bounded stack of deformations. A new circular drop pushes existing ink outward while preserving area; the comb shears along its stroke and curls rotate nearby ink with a Gaussian falloff.

The bath accepts 60 marks. For keyboard control, choose a tool, set the two position sliders, then apply. The accessible comb stroke moves horizontally.

Run `node --test projects/marbling-comb/core.test.cjs` from the repository root.
