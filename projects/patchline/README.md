# Patchline

Find the switch port behind a classroom wall outlet. The classroom opens with Desk B selected. Its fixed cable reaches PP-02 and the removable lead reaches SW-07.

Open `projects/patchline/index.html` in a current browser, or run this in Windows PowerShell from the repository root. No installation is required.

```powershell
Start-Process .\projects\patchline\index.html
```

1. Click **Unplug lead**. The trace now ends at **PP-02 → Open connection**.
2. Choose **SW-04 · free** and click **Connect lead**. The selected trace now reaches SW-04.
3. Try **SW-02**. Desk A already uses it. The message names PP-01 and both connections stay in place. Select Desk A to check.
4. **Restore classroom** returns the equipment to its starting state.

![Desk B routed through PP-02 to SW-04, with the other outlets connected to their own switch ports.](docs/images/example.png)

Each outlet owns a fixed panel termination. A separate mapping assigns each panel's removable lead to a switch port or to an open end. The same mapping drives the drawing, port occupancy and ordered text trace. All controls work with Tab, arrow keys and Enter. The cabinet models three desks and eight switch ports.

From the repository root, `node --test projects/patchline/core.test.cjs` runs the rule checks with Node.js 24.

**Undo cable move** restores the last successful change and selects its desk. An occupied-port error leaves the undo history intact.
