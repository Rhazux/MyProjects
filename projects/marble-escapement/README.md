# Marble Escapement

![A brass-railed wooden music box with a release chute and three tuned bells](docs/images/example.png)


Open `projects/marble-escapement/index.html`. Drop a marble through the example music box to strike C4, E4 and G4. Turn sound on for synthesized chimes. Trace fall advances immediately to the completed trajectory. Change the release position, drag rail ends or hang a bell in the falling path. Every placement also has numeric keyboard controls. Restore music box restores the example.

Each cabinet holds up to sixteen sloped rails and twelve bells. Rails need left-to-right endpoints at least eighteen units apart. The solver advances in fixed 1/120-second steps and resolves velocity along each rail with a small impact rebound. Bells record the first close pass per drop. A run ends on leaving the cabinet or after nine simulated seconds. Export trajectory SVG keeps the board and the entire dotted fall in a standalone drawing.

Run `node --test projects/marble-escapement/core.test.cjs` from the repository root.
