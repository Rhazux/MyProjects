# Orbit Ferry

Open [the live project](https://rhazux.github.io/MyProjects/projects/orbit-ferry/) or open `projects/orbit-ferry/index.html` in a current browser from the extracted gallery.

Set the burn position and impulse, or click the orbital chart to place the burn marker. Fly manoeuvre starts each flight at the parking orbit. The ship coasts, fires and holds its arrival fix. Reverse burn changes the sign of the impulse. Save flight SVG keeps the chart at its current position.

The normalized two-body model uses velocity Verlet integration. A tangential impulse changes the speed at a scheduled phase of the initial circular orbit. A zero impulse preserves the circular orbit. The predicted path is faint and the travelled path grows in gold.

Run `node --test projects/orbit-ferry/core.test.cjs` from the repository root.

![An orbital ferry and its planned burn around a blue planet](docs/images/example.png)
