import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from platform_zero import Service, allocate, clock


class StationTests(unittest.TestCase):
    def setUp(self):
        self.elm = Service("Elm", 480, 490)
        self.ash = Service("Ash", 490, 500)
        self.birch = Service("Birch", 485, 495)

    def test_scheduled_release_precedes_same_minute_arrival(self):
        self.assertEqual(allocate([self.ash, self.elm])["minimum_platforms"], 1)
        self.assertEqual(allocate([self.elm, self.ash], 1)["minimum_platforms"], 2)

    def test_unsorted_input_and_peak_witness(self):
        result = allocate([self.ash, self.elm, self.birch])
        self.assertEqual(result["minimum_platforms"], 2)
        self.assertEqual(result["peak"], dict(start="08:05", end="08:10", services=["Birch", "Elm"]))
        self.assertEqual([r["platform"] for r in result["assignments"]], [1, 2, 1])

    def test_deterministic_ties_and_next_day_release(self):
        a, b = Service("A", 1438, 1439), Service("B", 1438, 1439)
        result = allocate([b, a], 2)
        self.assertEqual(result, allocate([a, b], 2))
        self.assertEqual(result["assignments"][0]["release"], "00:01 (+1d)")
        self.assertEqual(clock(480), "08:00")

    def test_cli_empty_timetable_and_invalid_rows(self):
        script = Path(__file__).with_name("platform_zero.py")
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "day.csv"
            def invoke(row, *args):
                path.write_text("service,arrival,departure\n" + row, encoding="utf-8")
                return subprocess.run([sys.executable, script, path, *args],
                                      capture_output=True, text=True, check=False)
            empty = invoke("", "--json")
            self.assertEqual(empty.returncode, 0)
            self.assertIsNone(json.loads(empty.stdout)["peak"])
            self.assertEqual(json.loads(empty.stdout)["minimum_platforms"], 0)
            for row in ("Night,23:55,00:12", "Late,25:10,25:11", "Only,02:11"):
                bad = invoke(row)
                self.assertEqual(bad.returncode, 2)
                self.assertIn("row 2", bad.stderr)
            for delay in ("-1", "1.5"):
                self.assertNotEqual(invoke("", "--turnaround", delay).returncode, 0)


if __name__ == "__main__":
    unittest.main()
