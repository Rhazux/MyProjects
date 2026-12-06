# Anamorphic Room

Paint one word across the floor and walls of a miniature room. Walk away from its design eye and the apparent lettering pulls apart.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/anamorphic-room/). From the repository root on Windows, run `start projects/anamorphic-room/index.html`. The bundled example works offline.

## Try it

Step aside and notice where the sign bends along the wall. Return to the design eye to read it. Move to a different position, type a short word, project it there and try to find that viewpoint again.

Drag across the room to shift your eye. The horizontal and height sliders offer the same view by keyboard. Set a new eye and project fresh lettering there.

## How it works

Each small cell of the virtual stencil is projected from the design eye onto the first room plane its ray meets. The pigment stays in world coordinates. Reprojecting those points from a different eye creates parallax. A short word is sampled at a finer resolution to keep the painted wall corners legible.

Use **Save room view PNG** to keep your result and **Restore example** to start again. Run `node --test projects/anamorphic-room/core.test.cjs` from the repository root.

![A tiled gallery with coral anamorphic lettering across its back wall and floor beside a plan of the viewpoint](docs/images/example.png)
