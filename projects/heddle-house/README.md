# Heddle House

Raise the heddles and throw a coloured shuttle through the shed. Each pass locks another row into your cloth.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/heddle-house/) or open `projects/heddle-house/index.html` in an extracted copy of the gallery. The project works offline.

## Try it

Unpick one row of the sample, select paired basket and lift shafts 1 and 3. Throw a gold pick, switch to shafts 2 and 4 and throw a teal pick. Try a row with every shaft down to see the long float.

## Inside

The thread-up assigns each warp end to one of four shafts. A pick records which ends are raised and which yarn passed underneath. Existing cloth keeps its original thread-up when you change the draft. The display follows the newest eighteen picks; the PNG exports the full cloth.

Run `node --test projects/heddle-house/core.test.cjs` from the repository root.

![Rose and gold woven sample suspended from a timber floor loom.](docs/images/example.png)
