# Letter Ladder

Ride from one four-letter word to another. At every stop, exchange a single letter and print the ticket for your next connection.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/letter-ladder/) or open `projects/letter-ladder/index.html` in the extracted repository. All materials work offline.

## Try it

Start with COLD and WARM. Tap CORD on the departure board, then try CARD, WARD and WARM. Type a different word or use the suggested connection. Change both endpoints to open a different journey.

## Inside

A breadth-first search in a fixed four-letter lexicon finds a minimum number of exchanges. The ticket board records your own route and compares its length at arrival. Capitals and lowercase share the same words. Backtrack to revisit a stop.

Save the current scene as SVG or reset to the example. From the repository root, run `node --test projects/letter-ladder/core.test.cjs`.

![Cream letter tickets and colored connections in a green railway ticket office](docs/images/example.png)
