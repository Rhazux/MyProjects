# Canopy Script

Open [index.html](index.html) or [visit the herbarium](https://rhazux.github.io/MyProjects/projects/canopy-script/). Start with a preset, edit its seed and replacement rules, then grow the specimen. F draws forward, X is a growth placeholder, + and - turn, and brackets save and restore the pen position and heading.

Try seed **F**, rule **F[+F]F**, a 90° turn and one generation. You get three segments with a side branch. Two generations produce nine. The SVG export includes the recipe in its description. An invalid rule keeps the last successful drawing available for export.

The rewrite limit is 29,000 symbols and six generations. Geometry scales to the plate when the drawing grows. Run `node --test projects/canopy-script/core.test.cjs` from the repository root.

![Canopy Script workspace. Rewrite a short branching rule to grow a botanical drawing from a single seed.](docs/images/example.png)
