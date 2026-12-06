# Time Slit

Feed a moving scene past a narrow slit. Your photograph records a different moment in every column.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/time-slit/) or open `projects/time-slit/index.html` in an extracted copy of the gallery. The project works offline.

## Try it

Load blank film, place the slit through the wheel and start an exposure. Halfway through, slide the slit toward the passing train. Try the reef at a slower film speed and compare the width of the fish trails. Save PNG downloads the developed film.

## Inside

Every exposed column is taken straight from a rendered 360 × 100 scene. Film speed controls the simulated time between adjacent columns; previously exposed columns stay intact. The direction is locked after the first sample until a new strip is loaded.

Run `node --test projects/time-slit/core.test.cjs` from the repository root.

![Ferris wheel and passing carriages above a colourful photographic strip.](docs/images/example.png)
