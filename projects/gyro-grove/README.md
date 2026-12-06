# Gyro Grove

Yank the braided ripcord to set a painted top spinning. Change the tilt and follow the tip of its axle around the pavilion.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/gyro-grove/). From the repository root on Windows, run `Start-Process .\projects\gyro-grove\index.html`. The app also opens directly from the offline gallery.

## Try it

Drag the brass handle to the right, then release. The crest on the lacquer spins while the axle tip precesses; the overhead plot keeps its path. Pin the trail, increase the tilt and pull left to compare directions.

Sweep left or right across the ripcord below the top and let go. A quicker pull spins it faster. On the focused drawing, Left or Right pulls the cord, and Space catches the top. The drawing can be saved as a PNG. Restore example returns to the starting setup.

![Interactive Gyro Grove example](docs/images/example.png)

## How it works

The top uses a steady-precession approximation. Precession is inversely proportional to signed spin angular momentum, and a small drag term gradually reduces the spin. The body and axis are projected separately so the axial rotation and slower sweep remain visible. Release speed and direction are estimated from ripcord displacement and elapsed time.

Two pulls of opposite direction produce opposite precession. At a fixed tilt, doubling the spin approximately halves the initial precession rate.

Run `node --test projects/gyro-grove/core.test.cjs` from the repository root.
