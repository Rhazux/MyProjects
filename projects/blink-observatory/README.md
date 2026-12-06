# Blink Observatory

Turn scattered observations into a repeating light curve. Choose a trial period, fold the sky log, and choose when the telescope measures again.

[Open the live workshop](https://rhazux.github.io/MyProjects/projects/blink-observatory/). To run offline, open `projects/blink-observatory/index.html` in the extracted repository.

Take extra samples by clicking the top chart or choosing a date and pressing Observe at date. The lower chart wraps every measurement onto a trial period. When the trial period matches the synthetic star, successive cycles overlap and reveal its shape. Check period evaluates your estimate. Each target has its own light curve and resets the observing log.

The fictional data combine a periodic signal with small deterministic measurement noise. The observation panel tracks elapsed days. Folded phase is the fractional part of time divided by the trial period.

Select **Save plate PNG** to download the current exhibit. **Reset bench** restores the starting setup. Run `node --test projects/blink-observatory/core.test.cjs` from the repository root.

![A star field and telescope beside an observation timeline and a phase-folded brightness chart](docs/images/example.png)
