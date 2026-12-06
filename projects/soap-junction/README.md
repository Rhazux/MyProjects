# Soap Junction

Stretch four pins inside a soap frame. Release the film and watch two free junctions settle as the five edges compete for length.

[Open the live workshop](https://rhazux.github.io/MyProjects/projects/soap-junction/). To run offline, open `projects/soap-junction/index.html` in the extracted repository.

The four brass pins are fixed until you move them. Two free junctions are connected to one another and to one pair of pins each. Dragging a pin stretches the connected edge immediately. On release the film relaxes; choose a different pairing to compare possible networks. Trace current film preserves a dashed outline and its length. Keyboard controls select pins with 1–4 and move them ten units per arrow press.

Each step applies a damped geometric-median iteration to both free junctions. This shortens the network within the chosen connectivity. Short edges may collapse when a junction converges to a pin or its neighbor.

Select **Save plate PNG** to download the current exhibit. **Reset bench** restores the starting setup. Run `node --test projects/soap-junction/core.test.cjs` from the repository root.

![An iridescent soap frame with four movable brass pins and two relaxing film junctions](docs/images/example.png)
