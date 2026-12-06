# Fossil Brush

Sweep a brush across the limestone jacket. Follow each outline through the dust and catalogue the specimens you uncover.

[Open the live workshop](https://rhazux.github.io/MyProjects/projects/fossil-brush/). To run offline, open `projects/fossil-brush/index.html` in the extracted repository.

The field jacket contains three hand-drawn fossil forms. Brushing lowers local sediment cover. A specimen enters the catalogue once at least 72% of its surrounding window is exposed. Use a broad brush for the first pass, then reduce the radius near an edge. Moving to the next specimen places the keyboard cursor above it. The saved field plate includes catalogue marks.

Select **Save plate PNG** to download the current exhibit. **Reset bench** restores the starting setup. Run `node --test projects/fossil-brush/core.test.cjs` from the repository root.

![A limestone field jacket containing a coiled shell, fern and trilobite under removable dust](docs/images/example.png)
