# Word Grafts

![A branching canal story map beside the current passage and its available choices](docs/images/example.png)


Open `projects/word-grafts/index.html`. The built-in canal story has five passages, three endings and a brass key. Walk to the willow, return to the postbox and unlock it. Retracing a step restores the keepsakes carried at that point.

Select a passage on the illustrated map or use the passage selector. Edit its words, give it a token, or attach a choice to any destination. Tokens are exact, case-sensitive words. Each passage supports four choices; a book holds 32 passages. New passages can remain unreachable while you write. Editing restarts the reader so past inventory always agrees with your current draft. Removing a passage also removes incoming choices. The starting passage stays in the book.

Download story writes a versioned JSON file. Use Open story JSON to reopen it. Invalid, oversized or dangling story graphs preserve the current book. Run `node --test projects/word-grafts/core.test.cjs` from the repository root.
