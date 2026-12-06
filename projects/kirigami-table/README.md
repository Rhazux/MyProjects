# Kirigami Table

Cut a radial rosette by altering a folded sector of a paper disc.

[Play online](https://rhazux.github.io/MyProjects/projects/kirigami-table/) or open `projects/kirigami-table/index.html` from the extracted repository in a modern browser. No installation, account, or network connection is needed for the local edition.

![An open sixfold cut-paper rosette on the cutting mat](docs/images/example.png)

## Try it

1. Inspect the sixfold sample, then choose Uncut sheet. Set a kite notch halfway out from the centre and snip the folded edge.
2. Unfold. The cut is reflected across the crease and repeated six times. Try ten repeats, trim a pointed outer rim or cut the angled crease instead. Change stock to coral to compare finishes.
3. The SVG exports the open design, even while the paper is folded. Its holes and exterior are transparent.

## How it works

The source sector has angle π/n. Each edge notch is mirrored about the crease and repeated under n rotations. A luminance mask removes paper from the exported sheet; no flat-colour overlay imitates holes.

Keep cut centres at least five percentage points apart and use up to sixteen snips. All tools have keyboard controls. Touch the folded diagram to set the centre, or use the position slider.

Run `node --test projects/kirigami-table/core.test.cjs` from the repository root.
