# Bellows Alley

Pull the concertina open, push it shut and finger two different reed banks. Keep a phrase and hear it played back.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/bellows-alley/) or open `projects/bellows-alley/index.html` in an extracted copy of the gallery. The project works offline.

## Try it

Play the two-stroke example, clear the roll, select reeds 1 and 3, then drag right and left. The buttons stay engaged as you change direction. Enable sound for an audible chord; replay the phrase and save its illustrated score or the playable WAV. Disengage every reed and move the bellows to record a rest.

## Inside

The instrument uses two MIDI note banks, one for each direction. Each completed stroke stores its extension, direction, duration and fingering. The most recent sixteen strokes fit on the roll. Web Audio oscillators sound locally after you enable them. WAV export renders the recorded notes and silent strokes as mono 16-bit PCM at 22,050 Hz. Each note has a short attack and release.

Run `node --test projects/bellows-alley/core.test.cjs` from the repository root.

![Green concertina with brass end plates and an illustrated phrase roll.](docs/images/example.png)
