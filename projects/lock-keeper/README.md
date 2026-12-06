# Lock Keeper

Open [the live project](https://rhazux.github.io/MyProjects/projects/lock-keeper/) or open `projects/lock-keeper/index.html` in a current browser from the extracted gallery.

For the uphill passage, open the lower gate, move the boat, close the lower gate, fill the chamber, open the upper gate and move the boat again. Reverse the sequence for a downhill passage. Every operation moves the gate, water surface or boat in the cutaway.

A transition is accepted only when the water levels match across an opening gate. Water changes require both gates closed. Each operation interpolates between the two valid state snapshots before permitting another move. Restart can interrupt an operation.

Run `node --test projects/lock-keeper/core.test.cjs` from the repository root.

![A canal narrowboat beside a two-gate lock chamber](docs/images/example.png)
