# Braid Bench

Open [index.html](index.html) directly or [use the public bench](https://rhazux.github.io/MyProjects/projects/braid-bench/). Use three, five or seven threads. Drag between adjacent bobbins, or select one and choose Cross left or Cross right. Over and Under determine which thread passes on top. Change the selected thread colour to re-dye its entire length.

Choose three threads for a blank braid. Select B and cross left over A. The working order becomes B A C. Undo restores A B C. Example braid restores a worked pattern for the current thread count.

The bench shows the last thirteen crossings. The SVG download includes all crossings (up to 64). Each crossing stores an adjacent transposition and which strand passes above. The renderer draws the upper strand last, including its shadow. Run `node --test projects/braid-bench/core.test.cjs` from the repository root.

![Braid Bench workspace. Cross neighbouring bobbins over or under and keep the full braid as a vector drawing.](docs/images/example.png)
