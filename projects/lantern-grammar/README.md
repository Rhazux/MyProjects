# Lantern Grammar

Learn a fictional harbour’s signal language from the keeper’s log, then flash a reply across the water.

![A lighthouse above the night harbour, a keeper’s log of signals and a transmission key.](docs/images/example.png)

The coastline uses a fictional code. Read the matched calls and flashes, compose a reply, then transmit. During **Call signs**, Pier has one short flash and Reef has two. Cove answers to three short flashes. Later watches introduce priority, weather and return routes. A wrong transmission leaves your buffer editable and gives a length or ordering clue. The beacon flashes your actual sequence. Solve the fourth watch to replay the collection. All controls work with the keyboard.

## Run and verify

From a full checkout, open `projects/lantern-grammar/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\lantern-grammar\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/lantern-grammar/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
