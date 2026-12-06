# Treaty Table

Open [index.html](index.html) or [visit the ballot table](https://rhazux.github.io/MyProjects/projects/treaty-table/). Rename three proposals for your own event, add groups of voters, adjust their size and rank the three options with arrows. The ribbons follow each group's first choice into the final count. The JSON report includes every ranking, each round, the explicit tiebreak and the head-to-head counts.

The example gives Night cinema four first choices, Jazz tent three, and Lantern walk two. Jazz tent picks up both Lantern walk ballots and wins the runoff 5–4. Increase the Lantern walk group to three to encounter a tied elimination. You can try either decision. When all remaining candidates tie, the result records the tie.

Every ballot is a complete ranking, so it remains in play until counting ends. Limits are twelve groups and 99 voters per group. Run `node --test projects/treaty-table/core.test.cjs` from the repository root.

![Treaty Table workspace. Rank festival proposals and watch ballots move when a candidate drops out.](docs/images/example.png)
