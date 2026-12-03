"""A status-only results row (workspace/status-row.tsx) and a docked summary without a ratio (workspace/status-summary.tsx)
draw a status in one of five tones, by workspace/status-tone.ts: each tone a text and a dot colour in the status roles,
the engineer's to decide in the assumed role and never a pass. A row's radio dot is filled for the one picked, empty for
one that can be picked and blank for any other; a row is a button only when it can be picked. A family reads the parts
by their test ids, so those stay as they are.

The tones and the dot run under Node, which strips the types (Node 22.18 or later)."""
import json
import os
import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKSPACE = ROOT / "workspace"
TONES = ["pass", "fail", "warn", "open", "info"]
#: Each tone's role: the text and the dot are drawn in it.
ROLES = {"pass": "status-pass", "fail": "status-fail", "warn": "status-warn", "open": "assumed", "info": "muted-foreground"}
#: The test ids a family's view and its tests read, by part.
TEST_IDS = {
    "status-row.tsx": ["status-row-dot", "status-row-title", "status-row-detail", "status-row-status"],
    "status-summary.tsx": ["docked-verdict"],
}


def run(script):
    node = shutil.which("node")
    if not node:
        if os.environ.get("CI"):
            raise AssertionError("node is not on the path: set it up in the workflow (actions/setup-node)")
        raise unittest.SkipTest("no node to run the tones with")
    module = (WORKSPACE / "status-tone.ts").as_uri()
    source = f"import {{ STATUS_DOT, STATUS_TEXT, statusRowDot }} from {json.dumps(module)};\n{script}"
    out = subprocess.run([node, "--input-type=module", "-e", source], capture_output=True, text=True, cwd=ROOT)
    if out.returncode:
        raise AssertionError(out.stderr)
    return json.loads(out.stdout)


class Status(unittest.TestCase):
    def test_each_tone_reads_in_its_role(self):
        text, dot = run("console.log(JSON.stringify([STATUS_TEXT, STATUS_DOT]))")
        self.assertEqual(list(text), TONES)
        self.assertEqual(list(dot), TONES)
        for tone in TONES:
            with self.subTest(tone=tone):
                self.assertEqual(text[tone], f"text-{ROLES[tone]}")
                self.assertEqual(dot[tone], f"bg-{ROLES[tone]}")

    def test_every_role_is_a_colour_of_the_theme(self):
        theme = (ROOT / "theme.css").read_text(encoding="utf-8")
        for role in sorted(set(ROLES.values())):
            with self.subTest(role=role):
                self.assertRegex(theme, rf"--color-{role}:")

    def test_the_dot_picked_pickable_or_none(self):
        cases = [(True, True, "picked"), (True, False, "picked"), (False, True, "pickable"), (False, False, "none")]
        got = run(f"console.log(JSON.stringify({json.dumps([c[:2] for c in cases])}.map(([p, q]) => statusRowDot(p, q))))")
        for (picked, pickable, want), dot in zip(cases, got):
            with self.subTest(picked=picked, pickable=pickable):
                self.assertEqual(dot, want)

    def test_the_parts_draw_their_tone_and_dot_from_the_rule(self):
        row = (WORKSPACE / "status-row.tsx").read_text(encoding="utf-8")
        summary = (WORKSPACE / "status-summary.tsx").read_text(encoding="utf-8")
        self.assertIn("data-dot={statusRowDot(picked, pickable)}", row)
        self.assertIn("STATUS_TEXT[tone]", row)
        self.assertIn("STATUS_DOT[tone]", summary)
        self.assertIn("STATUS_TEXT[tone]", summary)
        for text in (row, summary):
            self.assertEqual(re.findall(r"\b(?:text|bg)-(?:status-\w+|assumed)\b", text), [])

    def test_a_row_is_a_button_only_when_it_can_be_picked(self):
        row = (WORKSPACE / "status-row.tsx").read_text(encoding="utf-8")
        self.assertRegex(row, r"\{onPick \? \(\s*<button type=\"button\" aria-pressed=\{!!picked\} onClick=\{onPick\}")
        self.assertEqual(row.count("<button"), 1)

    def test_the_test_ids_a_family_reads(self):
        for name, ids in TEST_IDS.items():
            text = (WORKSPACE / name).read_text(encoding="utf-8")
            for testid in ids:
                with self.subTest(part=name, testid=testid):
                    self.assertIn(f'data-testid="{testid}"', text)


if __name__ == "__main__":
    unittest.main()
