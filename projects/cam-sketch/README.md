# Cam Sketch

Shape a cam from eight lift measurements and watch a translating follower ride the profile.

![A brass cam with a vertical follower, a lift chart and eight editable measurement stations.](docs/images/example.png)

The **Rise and return** profile moves from 8 mm at 90° to 12 mm at 135°. Halfway between those stations the lift is 10 mm. Edit one station, rotate the shaft or switch to the double-lobe profile. Each 45° interval uses a smoothstep blend with zero slope at the stations, including the wrap at 360°. The follower reads the same function as the plot. The drawing models an ideal radial contact. Export one row per integer degree for a full turn. Invalid stations retain the previous valid profile.

## Run and verify

From a full checkout, open `projects/cam-sketch/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\cam-sketch\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/cam-sketch/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
