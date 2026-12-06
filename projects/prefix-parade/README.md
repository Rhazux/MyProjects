# Prefix Parade

Choose two weighted banners to stitch into a fork. Send a message through your finished tree and follow the bits down to each letter.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/prefix-parade/) or open `projects/prefix-parade/index.html` in the extracted repository. All materials work offline.

## Try it

Load BANANA. Join B and N first, then join the remaining pair. March the message. Each bead follows a zero or one fork until a letter reaches the receiver. Undo a join or enter another message to compare bit lengths.

## Inside

Every leaf has its own root-to-leaf code. Internal weights sum the frequency of their descendants. Joining the two lightest roots at each stage produces a minimum weighted path length. Messages accept two to six distinct Latin letters and at most twenty-four letters.

Save the current scene as SVG or reset to the example. From the repository root, run `node --test projects/prefix-parade/core.test.cjs`.

![A navy parade ground with gold forked poles, colored letter pennants and transmission beads](docs/images/example.png)
