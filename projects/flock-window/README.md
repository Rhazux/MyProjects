# Flock Window

Open `projects/flock-window/index.html`. Choose a roost and start the patrol. Drag the lantern just ahead of the flock in Gather mode. Its broad circle marks hearing range. Lead the birds around the south side of the central island, then north into Reed haven. Drive pushes nearby birds away. Arrow keys on the marsh and four on-screen arrow buttons move the lantern. Pause or advance one second at a time.

Each bird integrates a fixed 1/30-second step with separation, alignment, cohesion and local lantern steering. Reeds deflect birds; birds inside the active roost settle permanently for the patrol. Switching destinations or recalling the flock starts a fresh patrol. Capture positions and settlement status with Save bird census.

Run `node --test projects/flock-window/core.test.cjs` to check boundaries and guide all fourteen birds to each roost.

![Lantern light on the dusk marsh with fourteen birds and two reed-ringed roosts](docs/images/example.png)
