# Domino Dispatch

Open `projects/domino-dispatch/index.html`. Tip the gold-ringed starter or use **One wave** to see how a fork spreads. Eleven of the thirteen starting stones fall. Stand the stones, stamp an east-facing stone in the brass cursor at column 9, row 6, then tip again: all fourteen fall. Clear the table to create another chain.

Tap a square to stamp the selected finish and heading. Focus the stage and use the arrow keys to move, Space to stamp and Delete to lift without a mouse. The first stone on an empty board becomes the starter; move the cursor and use **Set starter here** to change it. Export table SVG preserves the current diagram and fallen state.

The integer lattice allows eight headings. A neighbouring stone falls if it is within 1.5 pitches and inside the forward fan, including the two adjacent diagonal directions. Breadth-first waves permit branching and avoid cycles. Run `node --test projects/domino-dispatch/core.test.cjs` from the repository root.

![A fork of ivory, coral and mint dominoes with a missing stone in the lower lane](docs/images/example.png)
