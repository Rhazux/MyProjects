# Overtone Glass

![Four glass instruments with coloured water, selectable rims and frequency readings](docs/images/example.png)


Open `projects/overtone-glass/index.html` from the extracted repository, or use the gallery. The quartet comes with an audible five-note example. Choose a glass by number or touch and circle its rim. Hold Space on **Hold to sing** for a stationary keyboard alternative. Pour water into each of the four glasses independently.

Record a new take, release the last note, finish, and download a mono 22,050 Hz PCM WAV. Recording holds up to 64 gestures beginning during the first 45 seconds. Each captured note lasts at most eight seconds. Restore quartet returns the original score and fills.

Glass resonance is approximated by a mass-loading curve. An empty Alto reads 392 Hz and its pitch falls when filled. The angular difference unwraps across the ±π seam. The exported performance preserves the pitches at recording time. Run `node --test projects/overtone-glass/core.test.cjs` from the repository root.
