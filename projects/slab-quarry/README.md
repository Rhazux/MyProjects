# Slab Quarry
Segment a finite slab and match dimensioned customer orders.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/slab-quarry/) or open `projects/slab-quarry/index.html` from the extracted gallery. It runs offline in a current browser.

## Try it
Run the example 36 cm vertical cut with 2 cm kerf. You get a 36 × 72 piece, an 82 × 72 remainder and 144 cm² of saw waste. Reserve the first piece. Select the remainder and change the cut direction for the next order.

## Inside
Every cut replaces one rectangle with two smaller rectangles. Width, height and cut offsets are integer centimetres. The selected piece must leave stone on both sides. Undo restores an entire operation. The JSON cutting schedule includes the operation history, orders, reserved pieces and waste.

Run `node --test projects/slab-quarry/core.test.cjs` from the repository root.

![Veined slab on the cutting table with a dashed fence and piece dimensions.](docs/images/example.png)
