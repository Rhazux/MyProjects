# Tile Treaty

Open [index.html](index.html) directly in a modern browser. Negotiate the edges of a canal district. Place a block and watch its neighbors rule out incompatible tiles.

Assign a street block or canal to a square. Each canal must meet another canal at its neighbor's edge. Choose a tile from the library to change its edge contract. Contradictions can be undone or cleared.

Choose a block and tap a square. Miniature symbols show every contract still permitted there. Change a library edge to renegotiate all placements. Use **Save drawing SVG** to keep an editable snapshot of the current experiment. **Reset** reopens the initial setup.

Run the model checks locally with `node --test core.test.cjs`.

![illustrated town blocks with possible canal connections and highlighted conflicts](docs/images/example.png)
