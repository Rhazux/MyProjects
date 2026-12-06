# Error Post

Open [index.html](index.html) directly in a modern browser. Send a letter as two rows of signal flags. Damage a flag and let its check pattern lead you back to it.

Type an ASCII letter and dispatch its two four-bit halves. Flip a flag to simulate a damaged transmission. Each seven-flag row can correct one flipped bit. Two errors in one row are beyond this code's correction guarantee.

Click any pennant to turn its bit over. Lit check weights add up to the position the receiver will correct. Use **Save drawing SVG** to keep an editable snapshot of the current experiment. **Reset** reopens the initial setup.

Run the model checks locally with `node --test core.test.cjs`.

![a maritime postcard with two strings of seven parity flags](docs/images/example.png)
