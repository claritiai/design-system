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
#: The parts that show a utilisation as a whole percent.
PARTS = ["results-tab-panel.tsx", "docked-results.tsx", "demand-capacity-bar.tsx", "heatstrip.tsx", "radial-gauge.tsx",
         "utilization-bar.tsx"]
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
    source = f"import {{ utilizationPercent, RATIO_NOISE }} from {json.dumps(module)};\n{script}"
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

    def test_every_part_takes_the_percent_from_the_rule(self):
        for name in PARTS:
            with self.subTest(part=name):
                text = (WORKSPACE / name).read_text(encoding="utf-8")
                self.assertIn("utilizationPercent(", text)
                self.assertEqual(re.findall(r"Math\.(?:round|ceil|floor)\(", text), [])


if __name__ == "__main__":
    unittest.main()
