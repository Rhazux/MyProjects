# Portfolio guide

Start from the [catalogue](../README.md), the [idea bank](ideas.md) and recent commits. Check open batch PRs before choosing work. Continue from the newest delivered tree, including an unmerged batch. Finish outstanding in-scope work before starting another batch.

- Use `projects/<short-kebab-case-name>/` for each independent app. English covers new interfaces, fixtures, help, comments, docs and commits. Keep original user-authored material and working entry points.
- Choose distinct interactions from the bank in the requested batch size. Define the visitor's action, a fixture with a hand-checkable answer, a boundary case and the difference from an existing app.
- A new project's core should work locally with fictional data, no keys and no network after setup. Put the example, exact run command, limits, controls and engineering decision in its README. Keep failures recoverable.
- Ship after exercising the documented launch path, a meaningful change and an edge case. Reopen exported files, solve finished games, check the narrow layout and capture the actual UI in `docs/images/`. Use real CLI output for terminal tools.
- Update the catalogue and retire shipped ideas. Check relative paths and case. Review staged changes and existing tests, then push a feature branch and open one PR. Keep deployment and licensing decisions with the maintainer. See also the [original contribution notes](PRIDANI_PROJEKTU.md).

## Local checks

From the repository root, with Node.js 24 and Python 3.9+:

```powershell
node --test projects/*/core.test.cjs
py -3 -B -m unittest discover -s projects/platform-zero
py -3 tests/check_links.py
```

On macOS or Linux, substitute `python3` for `py -3`. Browser verification reuses the repository's existing Playwright dependency. These development-only commands install the pinned packages and browser, then drive the local HTML files with external networking disabled:

```powershell
npm ci --prefix projects/alibi-pod-lupou
node projects/alibi-pod-lupou/node_modules/playwright/cli.js install chromium
node tests/portfolio-browser.cjs
node tests/studio-browser.cjs
node tests/workshops-browser.cjs
node tests/hundred-touch.cjs
node tests/visual-feedback.cjs
node tests/new-scene-feedback.cjs
```

Pass `--screenshots` to refresh example images or `--channel=chrome` to use an installed Chrome. See the [Alibi setup and regression commands](../projects/alibi-pod-lupou/README.md) for the existing application.

The root [browser gallery](../index.html) links to every playable entry. After changing one, run the browser suites with `--screenshots` and inspect the resulting pictures. The studio suite also renders the WebP tiles. The static Alibi edition uses local examples. The station board runs alongside the Python CLI. Build a portable copy from the repository root with `py -3 scripts/build_gallery.py <new-folder>`. Open the resulting `index.html` to try the same assets offline. The `gh-pages` publishing branch contains only the generated static files.
The workshop suite exercises all four workshop collections on 360 px and desktop viewports. Run `node tests/workshops-browser.cjs --collection=hundred --screenshots` to rebuild only the newest workshop previews. Pass `--base=<URL or directory>` to exercise a packaged or published copy. The visual feedback suites compare screenshots of the work surfaces before and after interaction. For time-based actions they also check distinct frames during playback. The glider regression covers an early first animation timestamp, relaunch during flight and the final landing position.
