# Door Number Three

Choose a door before the host opens the empty rooms. Keep your ticket or switch it, then replay both strategies over the same seeded trials.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/door-number-three/) or open `projects/door-number-three/index.html` in the extracted repository. All materials work offline.

## Try it

Pick door one and watch the host open every empty door except a single alternative. Switch to that door or stay to resolve the round. Compare 100 trials, change the door count, and repeat the same seed.

## Inside

The prize and first pick are independent in the batch experiment. A knowledgeable host retains the prize door if the first pick missed, otherwise a uniformly selected other door. Paired stay/switch results use exactly the same hidden rounds. The visible round lets you make your own opening pick.

Save the current scene as SVG or reset to the example. From the repository root, run `node --test projects/door-number-three/core.test.cjs`.

![A velvet-curtained game-show stage with numbered doors, envelopes, a prize bouquet and a trial scoreboard](docs/images/example.png)
