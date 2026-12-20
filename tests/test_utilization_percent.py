"""A utilisation ratio is shown as a whole percent by one rule, workspace/utilization-percent.ts: up to its limit to
the nearest, over its limit (a ratio above 1) rounded up, so 100 % always passes and a failing check reads 101 % at least.
Every part that shows a utilisation as a percent takes it from there and rounds nothing itself.

The function runs under Node, which strips the types (Node 22.18 or later)."""
import json
import os
import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKSPACE = ROOT / "workspace"
#: The parts that show a utilisation as a percent or a ratio.
PARTS = ["results-tab-panel.tsx", "docked-results.tsx", "demand-capacity-bar.tsx", "heatstrip.tsx", "radial-gauge.tsx",
         "utilization-bar.tsx", "utilization-list.tsx", "results-parts.tsx"]
#: Ratio and the text it reads: as a percent to one place, as a ratio to two and to three places.
TEXT_CASES = [
    (0.883, "88.3", "0.88", "0.883"),
    (0.996, "99.6", "1.00", "0.996"),
    (0.9995, "100.0", "1.00", "1.000"),   # passes: 100.0 % and 1.00
    (1, "100.0", "1.00", "1.000"),
    (1 + 1e-12, "100.0", "1.00", "1.000"),
    (1.0003, "100.1", "1.01", "1.001"),   # fails: never 100.0 % or 1.00
    (1.003, "100.3", "1.01", "1.003"),
    (1.202, "120.2", "1.21", "1.202"),
]
#: Ratio and the percent it reads.
CASES = [
    (0, 0),
    (0.07, 7),
    (0.741, 74),
    (0.883, 88),
    (0.994, 99),
    (0.996, 100),        # passes: 100 %
    (1, 100),
    (1 + 1e-12, 100),    # a rounding error above 1, not a failure
    (1 + 2e-9, 101),
    (1.001, 101),
    (1.003, 101),        # fails: never 100 %
    (1.005, 101),
    (1.07, 107),         # 1.07 × 100 is 107.00000000000001
    (1.2, 120),
    (1.202, 121),        # over the limit, rounded up
]


def run(script):
    node = shutil.which("node")
    if not node:
        if os.environ.get("CI"):
            raise AssertionError("node is not on the path: set it up in the workflow (actions/setup-node)")
        raise unittest.SkipTest("no node to run the function with")
    module = (WORKSPACE / "utilization-percent.ts").as_uri()
    names = "utilizationPercent, utilizationPercentText, utilizationRatioText, utilizationBand, UTILIZATION_BANDS, RATIO_NOISE"
    source = f"import {{ {names} }} from {json.dumps(module)};\n{script}"
    out = subprocess.run([node, "--input-type=module", "-e", source], capture_output=True, text=True, cwd=ROOT)
    if out.returncode:
        raise AssertionError(out.stderr)
    return json.loads(out.stdout)


class UtilizationPercent(unittest.TestCase):
    def test_the_boundary_ratios(self):
        ratios = [r for r, _ in CASES]
        got = run(f"console.log(JSON.stringify({json.dumps(ratios)}.map(utilizationPercent)))")
        for (ratio, want), percent in zip(CASES, got):
            with self.subTest(ratio=ratio):
                self.assertEqual(percent, want)

    def test_the_text_at_one_two_and_three_places(self):
        ratios = [r for r, *_ in TEXT_CASES]
        got = run(f"console.log(JSON.stringify({json.dumps(ratios)}.map((r) => "
                  "[utilizationPercentText(r, 1), utilizationRatioText(r), utilizationRatioText(r, 3)])))")
        for (ratio, *want), texts in zip(TEXT_CASES, got):
            with self.subTest(ratio=ratio):
                self.assertEqual(texts, want)

    def test_a_shown_figure_never_reads_against_its_verdict_at_any_places(self):
        # Every ratio from 0.99 to 1.02 in steps of 0.00001: at 0, 1 and 2 places a failing ratio reads above 100.
        bad = run("""
            const bad = [];
            for (let i = 99000; i <= 102000; i++) {
              const r = i / 100000;
              for (const d of [0, 1, 2]) {
                const p = Number(utilizationPercentText(r, d));
                if ((r > 1 + RATIO_NOISE) !== p > 100) bad.push([r, d, p]);
              }
            }
            console.log(JSON.stringify(bad.slice(0, 5)));
        """)
        self.assertEqual(bad, [])

    def test_a_percent_never_reads_against_its_verdict(self):
        # Every ratio from 0 to 2 in steps of 0.0001, and each one a hair either side of 1.
        bad = run("""
            const ratios = Array.from({ length: 20001 }, (_, i) => i / 10000);
            ratios.push(1 - 1e-15, 1 + 1e-15, 1 + RATIO_NOISE * 2);
            const bad = ratios.filter((r) => {
              const p = utilizationPercent(r);
              const fails = r > 1 + RATIO_NOISE;
              // Within the limit to the nearest; over it rounded up, never below the ratio.
              const wrong = fails ? p < r * 100 - 1e-6 || p >= r * 100 + 1 : Math.abs(p - r * 100) > 0.5 + 1e-9;
              return !Number.isInteger(p) || fails !== p > 100 || wrong;
            });
            console.log(JSON.stringify(bad));
        """)
        self.assertEqual(bad, [])

    def test_a_parts_colour_agrees_with_the_percent_it_reads(self):
        # 59.4 reads 59 and 59.6 reads 60; 100.1 reads 101, over its limit. Each step has its colour in viewer.css.
        ratios = [0, 0.594, 0.596, 0.894, 0.896, 1, 1 + 1e-12, 1.001]
        got = run(f"console.log(JSON.stringify([{json.dumps(ratios)}.map(utilizationBand), UTILIZATION_BANDS]))")
        self.assertEqual(got[0], ["low", "low", "mid", "mid", "high", "high", "high", "over"])
        css = (ROOT / "viewer.css").read_text(encoding="utf-8")
        for band in got[1]:
            self.assertEqual(band["colour"], f"--use-{band['key']}")
            self.assertIn(f"  {band['colour']}:", css)

    def test_every_part_takes_the_percent_from_the_rule(self):
        for name in PARTS:
            with self.subTest(part=name):
                text = (WORKSPACE / name).read_text(encoding="utf-8")
                self.assertRegex(text, r"utilization(?:Percent|PercentText|RatioText)\(")
                self.assertEqual(re.findall(r"Math\.(?:round|ceil|floor)\(|\.toFixed\(", text), [])


if __name__ == "__main__":
    unittest.main()
