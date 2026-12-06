# Spectral Score

Paint pitches into a time–frequency score. A moving reader sounds every band it crosses, including any chords you stack.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/spectral-score/). From the repository root on Windows, run `start projects/spectral-score/index.html`. The bundled example works offline.

## Try it

Wipe the example, sweep upward across the grid and add another band one octave higher. Sound the score to hear where your lines intersect. Switch to Reed harmonics and compare the exported phrase.

Drag across the grid to paint your line. Focus the grid and use arrows and Space to paint with the keyboard. Upper rows sound higher.

## How it works

Twenty-four time columns hold eighteen equal-tempered pitches. The synthesizer mixes occupied cells with a short attack and release to avoid clicks, scaling the chord by its size. The WAV contains precisely one pass at the selected column length.

Use **Save score WAV** to keep your result and **Restore example** to start again. Run `node --test projects/spectral-score/core.test.cjs` from the repository root.

![A midnight spectrogram with amber, turquoise and coral frequency bands beneath a lit scanning head](docs/images/example.png)
