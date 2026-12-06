# Shadow Theatre

Open `projects/shadow-theatre/index.html`. Drag a paw or foot on the paper hare, or choose its rod and use the two hinge sliders. Tilt the ears and pin the resulting pose. Select an existing pose to edit a copy; replace it explicitly to change the reel. The initial three poses form a bow. Keep between one and twelve poses, set a beat length and perform the loop.

Each limb has two rigid links. The drag solver bounds reach and joint angles and preserves the current elbow or knee direction. The stage interpolates angles between recorded poses using smoothstep and wraps the last pose to the first. Save animated SVG emits a standalone shadow show with six sampled drawings per beat. Open the saved SVG in a browser to see the performance. Restore bow recovers the original example.

Run `node --test projects/shadow-theatre/core.test.cjs` from the repository root.

![An articulated paper hare in a lantern-lit theatre with rods attached to its paws and feet](docs/images/example.png)
