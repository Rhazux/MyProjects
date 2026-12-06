# Switchback Yard

Open [index.html](index.html) or [visit the yard](https://rhazux.github.io/MyProjects/projects/switchback-yard/). Read the outbound manifest. Receive the incoming wagons one at a time, transfer the exposed wagon between the two stub sidings, and dispatch it when its letter matches the next place on the manifest. Each siding exposes its most recently received wagon.

Write the custom manifest **B A**. Receive A to West and B to East, then dispatch East followed by West. All four moves appear in the downloadable plain-text shunting log. You can undo moves and ask for the first move on a shortest remaining route.

Three worked jobs and custom orders of two to six wagons use the same rules. A breadth-first search deduplicates yard states to calculate a shortest route. Run `node --test projects/switchback-yard/core.test.cjs` from the repository root.

![Switchback Yard workspace. Shunt wagons between two stub sidings to assemble a freight order you can design.](docs/images/example.png)
