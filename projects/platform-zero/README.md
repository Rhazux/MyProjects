# Platform Zero

Which platform can take the next train, and how many platforms must the station have? Supply one service day as a timetable. The scheduler prints an assignment for every train and the first interval that requires the full platform count.

From the repository root in Windows PowerShell, with Python 3.9 or later installed:

```powershell
py -3 projects/platform-zero/platform_zero.py projects/platform-zero/example.csv
```

On macOS or Linux, use `python3` in place of `py -3`. The program uses only the standard library. Output from the [bundled timetable](example.csv):

```text
Minimum platforms: 2
Turnaround: 0 min
P1  08:00-08:10  Elm
P2  08:05-08:15  Birch
P1  08:10-08:20  Ash
Peak 08:05-08:10 (end exclusive)
  Birch
  Elm
```

Elm releases P1 at 08:10, just as Ash arrives. Remove Birch and these two services fit one platform. Add one minute of turnaround and Ash needs a second platform even without Birch. To print release times and assignments as JSON, run this from the same directory:

```powershell
py -3 projects/platform-zero/platform_zero.py projects/platform-zero/example.csv --turnaround 1 --json
```

### Timetable rules

Each UTF-8 CSV row has a unique service ID, arrival and departure in 24-hour `HH:MM` format. Include the header `service,arrival,departure`. The input may be unsorted. A header alone is a valid day with zero trains. Departure must be later on the same day. Overnight services are rejected with a row number. Turnaround can extend a platform release into the next day, printed with a day offset. Limits are 2 MiB, 10,000 services and 32 printable characters per ID.

All platforms serve all trains. Occupancy starts at arrival and ends immediately before departure plus turnaround. The scheduler processes arrivals in order, sorting equal arrivals by service ID. Two heaps track release times and free platform numbers. It reuses the lowest available number. A new platform is necessary only when every allocated platform is occupied at that arrival. The reported peak lists the simultaneous occupants and witnesses the minimum.

Run `py -3 -B -m unittest discover -s projects/platform-zero` from the repository root to verify shared boundaries, turnaround, invalid CSV and deterministic output.

## Browser station board

Open `index.html` in this folder to edit the timetable, change the turnaround and export its platform allocation as JSON. With Elm, Birch and Ash, increasing turnaround from 0 to 1 minute changes the minimum from two platforms to three. Invalid rows retain the last valid diagram. The original CLI remains available for full CSV imports.
