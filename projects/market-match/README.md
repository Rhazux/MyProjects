# Market Match

Rank the stalls as a maker, then rank the makers as a stallholder. Deliver offers across the market and see which partnerships hold.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/market-match/) or open `projects/market-match/index.html` in the extracted repository. All materials work offline.

## Try it

Deliver the first two offers. Both go to Arch and its preference order decides who stays. Change Arch’s rankings to reverse its decision. Finish the market, then swap assignments and inspect any blocking pair.

## Inside

Makers propose in sequence to their highest remaining choice. A stall may release its previous maker for a preferable offer. Each complete pair of rankings has a stable maker-proposing outcome in at most nine offers. A blocking pair is a maker and stall who both prefer each other to their assigned partners.

Save the current scene as SVG or reset to the example. From the repository root, run `node --test projects/market-match/core.test.cjs`.

![Three illustrated maker cards opposite striped market stalls, with proposal envelopes crossing the square](docs/images/example.png)
