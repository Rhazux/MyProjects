# Foley Footsteps

Score a short silent film as a traveller crosses a platform. Strike the cue pads against the action, then replay your soundtrack.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/foley-footsteps/). From the repository root on Windows, run `start projects/foley-footsteps/index.html`. The bundled example works offline.

## Try it

Empty the track and start the film. Tap Shoe as the traveller steps, Latch at the door and Bell at the end. Pause to move your last cue a tenth of a second earlier, replay, then save the soundtrack.

Run the film and tap Shoe, Latch or Bell. On the focused screen use 1, 2 and 3. Pause and scrub the film to place or nudge a precise cue.

## How it works

The six-second timeline stores each cue as a type and timestamp. Deterministic noise bursts make shoe and latch sounds; a decaying pair of tones makes the bell. The same sound functions drive the live pads and the mixed mono WAV. Up to forty-eight cues fit in a reel.

Use **Save soundtrack WAV** to keep your result and **Restore example** to start again. Run `node --test projects/foley-footsteps/core.test.cjs` from the repository root.

![A traveller under the lamps of a moonlit station above a three-lane strip of synchronised sound cues](docs/images/example.png)
