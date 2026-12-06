# Whisper String

Rest a fingertip on a harmonic node, pull the string off its centerline and let go. Watch the standing wave in slow motion and listen to the same modes at pitch.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/whisper-string/). From the repository root on Windows, run `Start-Process .\projects\whisper-string\index.html`. The app also opens directly from the offline gallery.

## Try it

Pluck an open note, then touch at half length and pluck again. The two halves swing in opposite directions and the low fundamental disappears. Try plucking at that exact node to hear how much softer the sound becomes. Enable sound to listen or export the current note.

Grab the string and pull vertically, then release to pluck. Left and Right on the focused drawing move the plucking point. Press Space to release a note. The drawing can be saved as a PNG. Restore example returns to the starting setup.

![Interactive Whisper String example](docs/images/example.png)

## How it works

A triangular initial displacement is decomposed into Fourier sine modes. An ideal touch retains modes with a node at the touch point. The plucking location sets each coefficient. The drawing slows the carrier oscillation while the exported mono PCM uses the actual pitch. Different modes decay at different rates.

At a half-length touch all odd modes vanish. Plucking exactly there also removes the even modes, producing silence.

Run `node --test projects/whisper-string/core.test.cjs` from the repository root.
