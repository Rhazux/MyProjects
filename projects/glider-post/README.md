# Glider Post

Open `projects/glider-post/index.html` from the repository root in a current browser. Pull back and down in the sky and release, or set the angle and speed and use **Launch glider**. Try to land between the two flags at 14 and 22 metres. Choose a narrower fold or change elevator trim and compare your last three flights.

Each fixed 25 ms step resolves lift normal to the velocity, drag along it and gravity downwards. The three folds use different lift and drag coefficients. The last step interpolates ground contact. This is a toy flight model with still air. Skip to landing gives the same trajectory. Save flight CSV downloads the latest completed flight in seconds and metres. Restore field clears the session.

Run `node --test projects/glider-post/core.test.cjs` from the repository root.

![A folded glider on the launch post and its projected flight across the orchard](docs/images/example.png)
