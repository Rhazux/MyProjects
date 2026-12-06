# Stitch Trail

Turn ordered pegs into a thread drawing with a finite length of string.

[Play online](https://rhazux.github.io/MyProjects/projects/stitch-trail/) or open `projects/stitch-trail/index.html` from the extracted repository in a modern browser. No installation, account, or network connection is needed for the local edition.

![Coral, mint and honey threads crossing a numbered brass pin board](docs/images/example.png)

## Try it

1. Unwind the roundel. Wind to Pin 1 and then Pin 17. This diameter uses 226 mm of thread (226.2 before display rounding).
2. Change colour, try a short stride and wind a circuit. Each chord starts where the previous one ended. Unpick last returns its length to the spool.
3. Download the SVG. Its description records the pin order and its coloured chords reproduce the board.

## How it works

The model stores an ordered list of pin indices and thread colours. Consecutive coordinates determine Euclidean chord length in millimetres. Changing the outline reloads its own sample.

The 4,600 mm spool rejects a chord it cannot fund. The next-pin selector and Wind to pin duplicate direct pin selection for keyboard users.

Run `node --test projects/stitch-trail/core.test.cjs` from the repository root.
