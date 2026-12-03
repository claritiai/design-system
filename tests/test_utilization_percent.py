"""A utilisation ratio is shown as a whole percent by one rule, workspace/utilization-percent.ts: always rounded up, so
a percent never reads against its verdict. A check over its limit never reads 100 %, and one that reads 100 % or less
is within it. Every part that shows a utilisation as a percent takes it from there and rounds nothing itself.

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
    (0.07, 7),           # 0.07 × 100 is 7.000000000000001
    (0.29, 29),          # 0.29 × 100 is 28.999999999999996
    (0.741, 75),
    (0.994, 100),
    (0.996, 100),
    (1, 100),
    (1 + 1e-12, 100),    # a rounding error above 1
    (1 + 2e-9, 101),
    (1.0001, 101),
    (1.003, 101),
    (1.2, 120),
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

    def test_zero_reads_zero_not_minus_zero(self):
        self.assertEqual(run("console.log(JSON.stringify(Object.is(utilizationPercent(0), 0)))"), True)

    def test_a_percent_never_reads_against_its_verdict(self):
        # Every ratio from 0 to 2 in steps of 0.0001, and each one a hair either side of 1.
        bad = run("""
            const ratios = Array.from({ length: 20001 }, (_, i) => i / 10000);
            ratios.push(1 - 1e-15, 1 + 1e-15, 1 + RATIO_NOISE * 2);
            const bad = ratios.filter((r) => {
              const p = utilizationPercent(r);
              const fails = r > 1 + RATIO_NOISE;
              return !Number.isInteger(p) || fails !== p > 100 || p < r * 100 - 1e-6 || p >= r * 100 + 1;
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
