# Platewright

Set a target in kilograms and enter the matching pairs you have. The result gives the total bar weight, shortfall and the plates to put on **each** sleeve, heaviest first.

Open the local HTML file in a current browser. Windows PowerShell, from the repository root:

```powershell
Start-Process .\projects\platewright\index.html
```

The example has a 20 kg bar, two pairs of 20 kg plates and one pair of 5 kg plates. At 110 kg each sleeve takes 20 + 20 + 5. Change the target to 107.5 kg. The closest load below it is **100 kg**, leaving **7.5 kg** to go.

![The 107.5 kg target with 100 kg achievable and two 20 kg plates on each sleeve.](docs/images/example.png)

Use **Add plate size** or **Remove** to match your rack. Count collars or any other fixed mass in **Bar mass**. Masses accept 0.25 kg increments through 1,000 kg. The rack holds up to 12 different sizes and 20 pairs per size. With an empty rack, the bar is the only possible load. If even the bar exceeds the target, the result says so. **Restore rack** recovers the first example.

### Why search the inventory?

Try a 100 kg target with a 20 kg bar, one 25 kg pair and two 20 kg pairs. The first 25 kg plate would leave an unfillable gap. Two 20 kg plates per side give the exact total. The solver searches reachable one-sleeve sums in integer quarter-kilograms. For each pair it visits sums in descending order so that pair can enter a load only once. Equal totals favour fewer plates, then the larger plate at the first difference.

From the repository root, `node --test projects/platewright/core.test.cjs` runs the rule checks with Node.js 24.

Use **Load 25 / 20 kg rack** to open the second inventory and see the two-pair solution immediately.
