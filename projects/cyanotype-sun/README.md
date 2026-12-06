# Cyanotype Sun

Make a botanical sun print with layered exposures.

[Play online](https://rhazux.github.io/MyProjects/projects/cyanotype-sun/) or open `projects/cyanotype-sun/index.html` from the extracted repository in a modern browser. No installation, account, or network connection is needed for the local edition.

![A botanical cyanotype sheet with three silhouettes and the exposure controls](docs/images/example.png)

## Try it

1. Inspect the fern, fan leaf and cosmos on the coated paper. Drag a specimen or use its position and rotation sliders.
2. Expose for four seconds. Move the fern, expose again, then rinse. Paper protected through both exposures stays pale; shifted outlines leave a mid-blue ghost.
3. Save the finished 600 × 420 PNG. Fresh example prepares a new unexposed sheet.

## How it works

Each exposure rasterises the silhouettes into an alpha mask and accumulates the light received by every paper pixel. Rinsing maps accumulated dose through an exponential tone curve. The plants are original vector constructions.

Each sheet accepts up to twelve specimens and sixty seconds of simulated exposure. Rinsing fixes a sheet; fresh paper is available at any time.

Run `node --test projects/cyanotype-sun/core.test.cjs` from the repository root.
