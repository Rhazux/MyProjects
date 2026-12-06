# Ghost Split

At 200 m, lap B leads by one second. At 400 m, it trails by one second. The gap crosses zero at 300 m. Use **Jump to sample**, drag the cursor or enter that crossing distance to see both clocks agree at 18 seconds.

Open the local `index.html` in a current browser. From the repository root in Windows PowerShell:

```powershell
Start-Process .\projects\ghost-split\index.html
```

![Both lap traces and the signed gap at 400 metres, where lap B trails by one second.](docs/images/example.png)

The signed gap is B's elapsed time minus A's. Positive values mean B is behind. At 1,000 m, B finishes in 62 seconds and A in 60.

### Compare your own traces

Open **Replace lap data** and choose a CSV for either lap. See [Lap A](examples/lap-a.csv) and [Lap B](examples/lap-b.csv) for the header and units. Use two or more strictly increasing distance/time samples with nonnegative decimal values up to 10,000,000. The reader accepts up to 2,000 data rows and 128 KiB per file. A bad row leaves both current traces available. If a valid replacement lies outside the current replay, it waits while you load an overlapping file for the other lap. **Restore example laps** reloads the original pair.

Each clock uses linear interpolation between the two samples bracketing the cursor. Row two of A's data is at 400 m while row two of B's is at 200 m. Comparing those rows would mix two different positions. Both plots use the intersection of the distance ranges and need a shared interval of positive length. The gap bends at sample distances from either lap.

From the repository root, `node --test projects/ghost-split/core.test.cjs` runs the rule checks with Node.js 24.

The **Equal-time points** controls jump to ties, including crossings between sampled distances. In the example, use the 300 m button to inspect the lead change.
