# Typecase

Set a poster from a physical drawer of letters. Adjust the stock, proof the missing pieces and pull an SVG print.

![A two-colour Night Market poster next to a drawer showing the remaining pieces of type.](docs/images/example.png)

The example takes both T pieces in **NIGHT MARKET**. Select T and remove one piece. The proof marks the precise unfilled position. Add the piece back to enable the SVG export. Set up to five lines, choose one of three ink/paper combinations and align the lines. The drawer tracks each piece in reading order. Blank spaces consume no stock. The export contains the same vector artwork as the proof, with editable text. SVG viewers use their available Georgia or serif font.

## Run and verify

From a full checkout, open `projects/typecase/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\typecase\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/typecase/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
