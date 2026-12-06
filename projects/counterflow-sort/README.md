# Counterflow Sort

Open [index.html](index.html) directly in a modern browser. Build a sorting network one comparator at a time, then send a rack of numbered tokens through it.

Pick two distinct lanes to append a gate. The smaller number exits onto the upper lane. Test all 24 input permutations, then send the first counterexample through the network.

Select two lane labels to append one compare-and-exchange gate. The smaller token always leaves on the upper lane. Use **Save drawing SVG** to keep an editable snapshot of the current experiment. **Reset** reopens the initial setup.

Run the model checks locally with `node --test core.test.cjs`.

![four instrument tracks and colored input tokens moving between comparator gates](docs/images/example.png)
