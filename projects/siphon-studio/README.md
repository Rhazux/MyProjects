# Siphon Studio

Fill a looping tube and lower its mouth. Watch water climb over the arch and fall into a second vessel until the pressure head runs out.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/siphon-studio/). From the repository root on Windows, run `Start-Process .\projects\siphon-studio\index.html`. The app also opens directly from the offline gallery.

## Try it

Prime the example with its outlet at 14 cm. The water fills the arch, the left level drops and the right level rises. Raise the outlet above the left surface and observe the flow stop. Lower it again, or admit air to break the column.

Drag the brass mouth vertically. On the focused drawing, Up and Down raise or lower the outlet. Press Space to prime. The drawing can be saved as a PNG. Restore example returns to the starting setup.

![Interactive Siphon Studio example](docs/images/example.png)

## How it works

A filled siphon transfers volume at a rate proportional to the square root of the pressure head. A submerged outlet uses the receiving surface as its effective head. Identical vessel areas make the two level changes equal. This demonstration omits losses in bends and shows a one-way transfer.

Two vessels starting at 61 cm and 7 cm retain a combined 68 level units throughout a run. An outlet higher than 61 cm cannot start a transfer.

Run `node --test projects/siphon-studio/core.test.cjs` from the repository root.
