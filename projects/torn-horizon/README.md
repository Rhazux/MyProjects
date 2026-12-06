# Torn Horizon

Pull a rough edge through coloured paper. Layer the torn sheets into a little landscape and move its horizons by hand.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/torn-horizon/). From the repository root on Windows, run `start projects/torn-horizon/index.html`. The bundled example works offline.

## Try it

Tear from the left shore to the right in a low arc. Select Harbour blue and make a second tear, then lift that strip and bring the first one forward.

Drag across the sheet to tear. Switch to Place strip to lift the selected layer. With the sheet focused, arrows move the hand and Space begins or ends a gesture.

## How it works

The tear is sampled at fixed horizontal intervals. Slower hand turns change the silhouette; a deterministic fibre offset breaks up the cut edge. Each sheet retains its own colour, contour and height. Up to twelve sheets fit on the board.

Use **Save collage PNG** to keep your result and **Restore example** to start again. Run `node --test projects/torn-horizon/core.test.cjs` from the repository root.

![A cut-paper coast with coral cliffs, indigo coves and pale fibres along each tear](docs/images/example.png)
