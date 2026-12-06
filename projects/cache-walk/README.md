# Cache Walk

Step a memory trace through a tiny cache. Predict a hit or miss, then inspect exactly which block moved.

![A green memory board with two sets, replacement order and a stepped address trace.](docs/images/example.png)

The example opens after reads 0, 2 and 0. Predict the next access to block 4. In a two-way, two-set cache it misses and evicts 2 under LRU. Reload the same trace with FIFO and read through position four to see 0 evicted instead. Each block maps to `block % sets`. The chips list replacement order, oldest first. Click any address to inspect its post-read state, or export the whole trace as CSV. Invalid input keeps the current replay available.

## Run and verify

From a full checkout, open `projects/cache-walk/index.html` in a current desktop browser. On Windows, run this from the repository root.

```powershell
Start-Process .\projects\cache-walk\index.html
```

The application uses local files and browser APIs. For the calculation checks, run `node --test projects/cache-walk/core.test.cjs` with Node.js 24. [Portfolio](../../README.md)
