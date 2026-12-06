# Sluice Yard

Build a basin, pour in water and sand, then turn gravity sideways to test your construction.

![A cutaway tank with bright water, amber sand and two stone baffles.](docs/images/example.png)

Open the sluice to release the reservoir, then enable the inlet to keep feeding water at the brass nozzle. **Save tank** preserves all 3,600 cells, gravity direction and tick in a versioned JSON file. **Open tank** resumes from a paused snapshot. Malformed files leave the current tank intact. Start the spillway and cut a gap with **Erase**. Draw a new wall, turn gravity and watch the same particles settle against a different edge. **Empty tank** gives you a blank 80 × 45 construction surface. Each tick moves loose particles at most once, checking gravity, diagonals and lateral flow for water. Sand can trade places with water. The sealed edges conserve each material until you paint. This is a cellular sandbox with discrete particles. To check a boundary, empty the tank, paint a stone enclosure, and advance single ticks.

## Run and verify

From a full checkout, open `projects/sluice-yard/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\sluice-yard\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/sluice-yard/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
