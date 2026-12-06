# Ballast Bay

Shift cargo through the hold of a floating lighter. Follow the painted waterline and the bow-on view as the vessel settles onto its new trim.

[Open the workshop](https://rhazux.github.io/MyProjects/projects/ballast-bay/). From the repository root on Windows, run `Start-Process .\projects\ballast-bay\index.html`. The app also opens directly from the offline gallery.

## Try it

Transfer the selected ochre block to the forward starboard bay. The bow drops and the bow-on view heels toward its painted starboard mark. Move the heavy red block ashore to reduce the draft. Try an even load and compare the waterline.

Select a block, then tap a bay on the overhead cargo plan. With the plan focused, Left and Right move the selected block fore or aft. Up and Down change its lane. The drawing can be saved as a PNG. Restore example returns to the starting setup.

![Interactive Ballast Bay example](docs/images/example.png)

## How it works

Cargo adds mass and longitudinal and transverse moments about the center. A prismatic displacement approximation maps total mass to draft; bounded restoring slopes map moments to equilibrium heel and trim. A damped spring approaches those targets. The vessel and dimensions are fictional.

Centering every loaded block makes both equilibrium angles zero. Moving a block sideways changes heel but leaves displacement unchanged.

Run `node --test projects/ballast-bay/core.test.cjs` from the repository root.
