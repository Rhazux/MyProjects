"""Assign interchangeable station platforms for one service day."""
import argparse
import csv
import heapq
import json
import re
import sys
from collections import Counter
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Service:
    name: str
    arrival: int
    departure: int


def minutes(value):
    if not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", value):
        raise ValueError("use a 24-hour HH:MM time")
    hours, minute = map(int, value.split(":"))
    return 60 * hours + minute


def clock(minute):
    day, minute = divmod(minute, 1440)
    hours, minute = divmod(minute, 60)
    return f"{hours:02}:{minute:02}" + (f" (+{day}d)" if day else "")


def read_services(path):
    if path.stat().st_size > 2 * 1024 * 1024:
        raise ValueError("timetable exceeds 2 MiB")
    services, names = [], set()
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.reader(stream, strict=True)
        try:
            if next(reader, []) != ["service", "arrival", "departure"]:
                raise ValueError("row 1 needs the header service,arrival,departure")
            for row in reader:
                try:
                    if len(row) != 3:
                        raise ValueError("expected three columns")
                    name, start, end = (field.strip() for field in row)
                    if not name or len(name) > 32 or not name.isprintable() or name in names:
                        raise ValueError("use a unique, printable service ID of 1–32 characters")
                    arrival, departure = minutes(start), minutes(end)
                    if departure <= arrival:
                        raise ValueError("departure must follow arrival on the same day")
                    if len(services) >= 10000:
                        raise ValueError("limit is 10,000 services")
                    services.append(Service(name, arrival, departure))
                    names.add(name)
                except ValueError as error:
                    raise ValueError(f"row {reader.line_num}: {error}") from error
        except csv.Error as error:
            raise ValueError(f"row {reader.line_num}: {error}") from error
    return services


def allocate(services, turnaround=0):
    if not isinstance(turnaround, int) or turnaround < 0:
        raise ValueError("turnaround must be a nonnegative whole minute count")
    busy, free, assignments = [], [], []
    changes = Counter()
    count = 0
    for service in sorted(services, key=lambda s: (s.arrival, s.name)):
        while busy and busy[0][0] <= service.arrival:
            _, platform = heapq.heappop(busy)
            heapq.heappush(free, platform)
        if free:
            platform = heapq.heappop(free)
        else:
            count += 1
            platform = count
        release = service.departure + turnaround
        heapq.heappush(busy, (release, platform))
        changes[service.arrival] += 1
        changes[release] -= 1
        assignments.append(dict(service=service.name, arrival=clock(service.arrival),
                                departure=clock(service.departure), release=clock(release),
                                platform=platform))
    peak = None
    occupied = 0
    boundaries = sorted(changes)
    for start, end in zip(boundaries, boundaries[1:]):
        occupied += changes[start]
        if occupied == count:
            active = sorted(s.name for s in services if s.arrival <= start < s.departure + turnaround)
            peak = dict(start=clock(start), end=clock(end), services=active)
            break
    return dict(minimum_platforms=count, turnaround_minutes=turnaround,
                assignments=assignments, peak=peak)


def human(report):
    print(f"Minimum platforms: {report['minimum_platforms']}")
    print(f"Turnaround: {report['turnaround_minutes']} min")
    for row in report["assignments"]:
        print(f"P{row['platform']}  {row['arrival']}-{row['departure']}  {row['service']}")
    peak = report["peak"]
    if peak:
        print(f"Peak {peak['start']}-{peak['end']} (end exclusive)")
        for name in peak["services"]:
            print(f"  {name}")
    else:
        print("No services scheduled.")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("timetable", type=Path, help="UTF-8 CSV with service,arrival,departure")
    parser.add_argument("--turnaround", type=int, default=0, metavar="MIN",
                        help="whole minutes to keep a platform after departure (default: 0)")
    parser.add_argument("--json", action="store_true", help="print machine-readable JSON")
    args = parser.parse_args(argv)
    try:
        report = allocate(read_services(args.timetable), args.turnaround)
    except (OSError, ValueError) as error:
        parser.exit(2, f"platform-zero: {error}\n")
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        human(report)
    return 0


if __name__ == "__main__":
    sys.exit(main())
