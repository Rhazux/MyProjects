# Dye Column

Build an ink from three pigments, dip a paper strip, and watch the solvent carry each color to a different height. Keep a second run for comparison.

[Open the live workshop](https://rhazux.github.io/MyProjects/projects/dye-column/). To run offline, open `projects/dye-column/index.html` in the extracted repository.

Add up to eight drops of each pigment. Dip starts a fresh strip using the current recipe and carrier. The mixing cup can then be edited while that strip develops. Lift to rack freezes the current pattern and solvent-front mark, then leaves the chamber ready for another strip. Two recent comparisons fit in the rack.

The front advances with the square root of elapsed run time. Each fictional pigment has a carrier-specific retention factor, which fixes the center of its band relative to the front. Band intensity represents the number of drops.

Select **Save plate PNG** to download the current exhibit. **Reset bench** restores the starting setup. Run `node --test projects/dye-column/core.test.cjs` from the repository root.

![A glass chromatography chamber and a notebook of separated colored dye bands](docs/images/example.png)
