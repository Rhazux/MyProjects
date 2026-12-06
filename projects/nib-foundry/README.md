# Nib Foundry

Turn a broad nib against the paper. Its angle turns the same hand movement into a hairline or a sweep of ink.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/nib-foundry/). From the repository root on Windows, run `start projects/nib-foundry/index.html`. The bundled example works offline.

## Try it

Start a fresh page. Pull an oval at 38°, change the nib to −38° and make another oval. Its shaded diagonal switches sides even though the hand follows the same path.

Drag to write. On a focused page, arrows position the nib, Space lowers or lifts it, and Shift takes longer steps.

## How it works

Every pair of hand samples sweeps a quadrilateral between parallel nib edges. Their union forms a continuous ink stroke. Each stroke keeps its own width, angle and ink. A specimen holds sixty-four strokes, with at most 1,200 points per stroke.

Use **Save specimen PNG** to keep your result and **Restore example** to start again. Run `node --test projects/nib-foundry/core.test.cjs` from the repository root.

![An ivory ruled specimen sheet with broad dark lettering and an inset diagram of the brass nib](docs/images/example.png)
