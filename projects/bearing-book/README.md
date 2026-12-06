# Bearing Book

Take two sightings on a fictional survey map. Move the stations or change a bearing to see where the rays meet.

![A topographic survey map with two sight lines meeting at the signal station.](docs/images/example.png)

The cairns start at (20, 20) and (80, 20) metres. Bearings 45° and 315° meet at (50, 50). Move a station by clicking the map or entering coordinates, then turn its bearing by half a degree. Compare the ±1° wedges to see sensitivity to angle errors. Parallel rays and intersections behind a station are reported separately. Off-sheet fixes retain their coordinates. The renderer converts survey northing to an inverted screen y coordinate; the ray intersection stays in metres. Export the current survey as a self-contained SVG.

## Run and verify

From a full checkout, open `projects/bearing-book/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\bearing-book\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/bearing-book/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
