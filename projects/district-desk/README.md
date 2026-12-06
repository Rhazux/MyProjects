# District Desk

Redraw the four wards of fictional Reedwater. Keep each boundary connected while you watch the same neighborhood ballots produce different seat totals.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/district-desk/) or open `projects/district-desk/index.html` in the extracted repository. All materials work offline.

## Try it

Compare Street wards with Block wards. The ballot marks stay fixed as the boundaries move. Choose a pencil and drag across blocks to design a third map. The ledger reports each population, winning slate or tie, and any disconnected ward. Undo restores one stroke.

## Inside

Each of the twenty-four precincts has ten fictional votes for two color slates. Edge-connected components are found by flood fill. Seats become official only when all four wards have exactly sixty residents and one component each. A tie awards neither slate a seat.

Save the current scene as SVG or reset to the example. From the repository root, run `node --test projects/district-desk/core.test.cjs`.

![A harbor town drawn as colored blocks with district boundaries, ballot marks and a four-ward validation ledger](docs/images/example.png)
