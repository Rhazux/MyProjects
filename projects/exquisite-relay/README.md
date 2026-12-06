# Exquisite Relay

Pass a folded drawing between three hands. Only the join marks peek through the paper until you unfold the creature.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/exquisite-relay/). From the repository root on Windows, run `start projects/exquisite-relay/index.html`. The bundled example works offline.

## Try it

Start a new folded creature. Draw a head ending at the two seam marks and pass it to the next hand. Use a printed middle or draw your own. The third pass reveals the whole sheet. Refold to edit individual panels.

On an open panel, drag to draw. With the sheet focused, position the hand with arrows and hold a line between two presses of Space. Pass the sheet to conceal the finished part.

## How it works

Every loose line is stored in the coordinates of one panel. During the exchange only the active panel is rendered. The little registration notches belong to the paper itself. The export draws all three parts into one continuous sheet after you unfold it. Up to eighty strokes fit on each panel.

Use **Save creature PNG** to keep your result and **Restore example** to start again. Run `node --test projects/exquisite-relay/core.test.cjs` from the repository root.

![A three-part folded-paper creature with a copper fox head, a striped waistcoat and bird feet on an illustrated desk](docs/images/example.png)
