# Cellular Loom

Open [index.html](index.html) directly in a modern browser. Write the eight rules of a one-dimensional automaton and wind the resulting pattern onto a textile roll.

Each tile sets the next state for one neighborhood of three cells. Set any cells in the starting row, then weave more generations. The 41-cell fabric wraps at both edges.

Tap the three-dot rule cards or the first row of squares. A rule or seed edit recomputes the visible fabric immediately. Use **Save drawing SVG** to keep an editable snapshot of the current experiment. **Reset** reopens the initial setup.

Run the model checks locally with `node --test core.test.cjs`.

![an indigo weaving frame full of a spacetime pattern in golden and salmon stitches](docs/images/example.png)
