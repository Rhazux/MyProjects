# Lantern Crossing

Bring four night walkers across a one-lantern bridge. Choose companions, pass the light back, and design a crossing schedule for your own walking times.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/lantern-crossing/) or open `projects/lantern-crossing/index.html` in the extracted repository. All materials work offline.

## Try it

For the starting expedition, send A and B, return A, send C and D, return B, then send A and B once more. The four reach the far bank in seventeen minutes. Change their walking times and compare your schedule with a fastest route.

## Inside

A bitmask records each walker’s bank, plus a bit for the lantern. A shortest-path search enumerates legal parties of one or two and uses the slowest traveler’s time as the edge cost. Walking times are whole minutes from one to thirty. Hints solve from the current banks rather than replaying a fixed answer.

Save the current scene as SVG or reset to the example. From the repository root, run `node --test projects/lantern-crossing/core.test.cjs`.

![Four cloaked travelers carry a golden lantern across a rope bridge above a blue mountain ravine](docs/images/example.png)
