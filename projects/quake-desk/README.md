# Quake Desk

Grab the shake table and slide it under a three-storey model. Watch the floors lag behind the base and compare their movement on the recorder.

[Open the live workshop](https://rhazux.github.io/MyProjects/projects/quake-desk/). To run offline, open `projects/quake-desk/index.html` in the extracted repository.

Drag the striped platform underneath the model. The colored ribbons and the strip recorder show the three floors moving independently. Play ground pulse applies the same two-second base motion each time so you can compare materials. Pin roof trace keeps a dashed copy for the next run. Stiffness and damping affect all three joints.

The classroom model is a chain of three unit masses connected by linear springs and viscous dampers. The bottom spring connects to a prescribed moving base. The solver advances in fixed 1/120-second substeps. The recorder displays horizontal displacement in arbitrary units.

Select **Save plate PNG** to download the current exhibit. **Reset bench** restores the starting setup. Run `node --test projects/quake-desk/core.test.cjs` from the repository root.

![A three-storey instrumented model on a moving shake table, with a live floor displacement recorder](docs/images/example.png)
