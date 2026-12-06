# Clutch Arcade

Feed in the throttle and let the clutch bite. Bring the little coupe off its standstill and compare the engine and wheel speeds.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/clutch-arcade/). From the repository root on Windows, run `Start-Process .\projects\clutch-arcade\index.html`. The app also opens directly from the offline gallery.

## Try it

Run the starting example in first gear with 40% throttle and 45% clutch. Set the clutch to zero for a separate free-rev experiment. The painted distance marks travel under the car and the two clutch faces begin turning together. Try a standing start at zero throttle with the clutch fully engaged. Restart with the clutch open.

During a run use the pedals or arrow keys on the drawing. Up and Down adjust throttle. Right and Left feed or release the clutch. The drawing can be saved as a PNG. Restore example returns to the starting setup.

![Interactive Clutch Arcade example](docs/images/example.png)

## How it works

A bounded two-inertia model trades speed difference for torque through a friction clutch. Gear ratio relates axle speed to engine speed. Road drag, engine response and the stall threshold operate in fixed time steps. The fictional drivetrain is tuned for a clear tabletop experiment.

With the clutch open, raising throttle spins the engine while the wheels stay still. A stationary first-gear launch at full engagement and zero throttle stalls.

Run `node --test projects/clutch-arcade/core.test.cjs` from the repository root.
