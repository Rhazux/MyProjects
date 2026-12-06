# Patchwork Picross

Draw a five-by-five patch, fold away the sample, then stitch it back from the run lengths around the frame.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/patchwork-picross/) or open `projects/patchwork-picross/index.html` in the extracted repository. All materials work offline.

## Try it

Remove or add a square to the tulip, then fold and solve. A clue of 2 1 means two consecutive stitches, a gap, then one stitch. Cross out a known gap with the solving tool. The outside marks turn gold as each line matches its clue.

## Inside

Rows and columns are compared by run lengths. Any arrangement satisfying both sets of clues finishes the puzzle, even if a custom pattern has several solutions. Crosses are pencil notes and count as empty fabric. Editing the design starts a fresh attempt.

Save the current scene as SVG or reset to the example. From the repository root, run `node --test projects/patchwork-picross/core.test.cjs`.

![A plum cloth frame around a pastel five-by-five stitched picture and its row and column clues](docs/images/example.png)
