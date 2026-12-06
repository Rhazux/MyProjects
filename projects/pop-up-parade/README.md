# Pop-up Parade

Build a paper streetscape across the gutter of a card. Open the covers by hand and watch each pair of folded faces rise together.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/pop-up-parade/). From the repository root on Windows, run `start projects/pop-up-parade/index.html`. The bundled example works offline.

## Try it

Start with the three illustrated folds. Pull the cover closed and reopen it. Select the theatre, shorten its crease reach, then add a small pavilion. Observe the shared ridge as the covers move.

Drag across the cover to open or close it. The Opening slider does the same with a keyboard. Select a fold to change its depth or add a new structure.

## How it works

The card uses a symmetric linkage. Two anchors lie the same distance from the gutter. Each face is longer than its anchor’s distance to the gutter. The ridge lies at the upper intersection of two circles around the anchors, so it remains raised when the card lies fully open. The distance from either anchor to the ridge stays fixed for every opening angle. The drawing is an oblique projection of this geometry. The card holds five folds.

Use **Save paper card PNG** to keep your result and **Restore example** to start again. Run `node --test projects/pop-up-parade/core.test.cjs` from the repository root.

![A coral theatre, blue pavilion and folded green canopy standing between the leaves of a cream paper card](docs/images/example.png)
