"""The document parts (documents/) show an app's PDFs: they import React, the icon set and pdf.js, and nothing from an
app. The hook a view reads (value-source.ts) loads no PDF reader, so an app without documents needs no pdf.js. A printed
page number opens the page of the PDF it is printed on."""
import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path

DOCUMENTS = Path(__file__).resolve().parent.parent / "documents"
ALLOWED = {"react", "lucide-react", "pdfjs-dist"}
#: (printed, rule, page of the PDF)
PAGES = [
    ("4", {}, 4),
    ("0", {}, None),
    ("14", {"first": "12"}, 3),
    ("11", {"first": "12"}, None),
    ("02-03", {"first": "02-01"}, 3),
    ("03-03", {"first": "02-01"}, None),
    ("15-16", {}, 15),    # a range opens at its first page
    ("5", {"spreads": "4"}, 4),
    ("6", {"spreads": "4"}, 5),
    ("07", {"printed": {"7": 2, "9": 3}}, 2),
    ("8", {"printed": {"7": 2, "9": 3}}, None),
    ("constructor", {"printed": {"7": 2}}, None),
]


def sources(path):
    return re.findall(r"""^(?:import|export)\b[^'"]*?from\s+['"]([^'"]+)['"]""", path.read_text(encoding="utf-8"), re.M)


class Documents(unittest.TestCase):
    def test_imports_nothing_from_an_app(self):
        files = sorted(p for p in DOCUMENTS.iterdir() if p.name != "copy-pdf-viewer.mjs")
        self.assertTrue(files)
        for path in files:
            with self.subTest(file=path.name):
                self.assertEqual(sorted(s for s in sources(path) if s not in ALLOWED and not s.startswith("./")), [])

    def test_the_hook_loads_no_pdf_reader(self):
        # The page rule's types only, which a build drops: an app's test runner may not read .mjs.
        text = (DOCUMENTS / "value-source.ts").read_text()
        self.assertEqual(sorted(sources(DOCUMENTS / "value-source.ts")), ["./pdf-page.mjs", "react"])
        self.assertIn("import type { PageRule, PdfFile } from './pdf-page.mjs';", text)
        self.assertEqual(sources(DOCUMENTS / "pdf-page.mjs"), [])

    @unittest.skipUnless(shutil.which("node"), "needs Node")
    def test_a_printed_page_opens_its_page(self):
        script = ("const { pdfPage } = await import(process.argv[1]);"
                  "console.log(JSON.stringify(JSON.parse(process.argv[2]).map(([p, rule]) => pdfPage(p, rule))))")
        out = subprocess.run(["node", "--input-type=module", "-e", script,
                              (DOCUMENTS / "pdf-page.mjs").as_uri(), json.dumps(PAGES)], capture_output=True, text=True)
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(json.loads(out.stdout), [page for *_, page in PAGES])


if __name__ == "__main__":
    unittest.main()
