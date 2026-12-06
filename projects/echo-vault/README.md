# Echo Vault

Open [index.html](index.html) or [enter the room](https://rhazux.github.io/MyProjects/projects/echo-vault/). Choose Sound source or Listener and click or drag on the plan. Two sliders provide the same control in metres. Tap Send a click to hear the five arrivals in stereo. The chart and CSV remain usable without audio.

Place the source at (2, 2) and the listener at (8, 2). The 6 m direct path takes about 17.5 ms. The north reflection touches the wall halfway across the two endpoints, at (5, 0). Change North from Tile to Curtain and inspect its amplitude in the CSV. Its arrival time stays constant.

The 12 m × 6 m plan uses image sources, one bounce per wall, a fixed speed of 343 m/s, and illustrative surface gains. The sound is a short synthetic click. Higher-order reverberation, ceiling reflections and diffraction are outside the model. Run `node --test projects/echo-vault/core.test.cjs` from the repository root.

![Echo Vault workspace. Move the sound source and the listener, line the walls and hear the first echoes.](docs/images/example.png)
