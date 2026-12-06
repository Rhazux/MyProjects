# Boulder Balance

Open [the live project](https://rhazux.github.io/MyProjects/projects/boulder-balance/) or open `projects/boulder-balance/index.html` in a current browser from the extracted gallery.

Choose one of four stones and slide it across the cairn, or place its guide by tapping the landscape. Flip the profile, then lower the stone. The gold segment marks the narrowest supporting contact; its pointer marks the combined load above that joint. Undo reclaims a stone after it tips.

Each profile has a distinct mass, centre of mass and top and bottom support span. A stack is stable only if the total load above every joint falls within its contact interval. The tipping animation illustrates the first failing support from the bottom. Seven stones fit on the field.

Run `node --test projects/boulder-balance/core.test.cjs` from the repository root.

![A mountain cairn on its plinth with a translucent stone ready to place](docs/images/example.png)
