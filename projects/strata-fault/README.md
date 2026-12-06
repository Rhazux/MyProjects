# Strata Fault

Grab a rock face and slide it along the fault. Match the buried marker bed across the break, then pull a core to read the layers.

[Open the live workshop](https://rhazux.github.io/MyProjects/projects/strata-fault/). To run offline, open `projects/strata-fault/index.html` in the extracted repository.

The dashed break separates a fixed western block from an eastern block. Dragging either block produces relative displacement. The bore position controls the sampling column. Pull a fresh core after moving the fault to compare the live bore against the retained sample. The cyan marker bed makes alignment visible. Negative throw raises the east block.

The bed contacts are sinusoidal folds with distinct thicknesses. Beds on the eastern block are translated along the dipping fault. Core colors are sampled from the same material function that draws the contacts. This is a geometric cross section with an arbitrary length scale.

Select **Save plate PNG** to download the current exhibit. **Reset bench** restores the starting setup. Run `node --test projects/strata-fault/core.test.cjs` from the repository root.

![Two cutaway rock faces with colored beds, a fault and a sampled drill core](docs/images/example.png)
