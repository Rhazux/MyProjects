# Crossfold

Reconstruct a solid on a 3 × 3 × 3 grid. The three drawings show the front, top and right silhouettes. A hollow square marks a missing part of a projection, a filled square marks a match and an × marks an extra cell.

Open the local HTML file in a current browser. Windows PowerShell, from the repository root:

```powershell
Start-Process .\projects\crossfold\index.html
```

![Corner stair in progress with front, top and right drawings and four projection cells left to match.](docs/images/example.png)

Choose a **Build layer** and toggle cells with a click, or Tab to a cell and press Space. The floor is z = 0. In the layer editor, x grows to the right and y grows toward the top of the grid (the back of the solid). The right drawing reads from near to far, left to right. Each button has its coordinates in its accessible label.

Try the first drawing, **Landing**. On the floor, fill the near row from left to right. On the middle layer, fill the front-right cell and the one immediately behind it. When all three drawings match, **Next level** opens the next puzzle. **Undo move** works across layer changes. **Reset level** clears the current drawing. After the fifth puzzle, **Finish collection** offers a replay of the last level.

A silhouette records occupied sight lines. In **Hidden corner**, removing one corner from a full 2 × 2 × 2 block leaves every sight line covered. Both builds win because the game compares projected cells. The asymmetric test fixes the expected right-view coordinates independently of the drawing code.

From the repository root, `node --test projects/crossfold/core.test.cjs` runs the rule checks with Node.js 24.

The isometric preview redraws after every layer edit, undo and reset. It shows your candidate, keeping the target solid concealed.
