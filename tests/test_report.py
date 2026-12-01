"""report.css: the look of every printed document. Its page frame reads the document's words; the page sizes it
writes agree with the sizes it declares for code that draws without CSS; its generated files are current."""
import base64
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build  # noqa: E402

CSS = re.sub(r"/\*.*?\*/", "", (ROOT / "report.css").read_text(encoding="utf-8"), flags=re.S)
SETTINGS = build.report_settings((ROOT / "report.css").read_text(encoding="utf-8"))


def page_rule(name=""):
    """The declarations of `@page <name>` outside its margin boxes."""
    match = re.search(r"@page" + (r"\s+" + name if name else "") + r"\s*\{", CSS)
    body, depth, i = "", 1, match.end()
    while depth:
        ch = CSS[i]
        depth += ch == "{"
        depth -= ch == "}"
        body += ch if depth == 1 and ch != "}" else ""
        i += 1
    return re.sub(r"@[\w-]+\s*\{[^}]*\}?", "", body)


def style_selectors(css):
    """Every selector of a style rule, @page rules left out and @media rules opened, split at top-level commas."""
    out, i = [], 0
    while i < len(css):
        start = css.find("{", i)
        if start < 0:
            break
        prelude = css[i:start].strip()
        depth, j = 1, start + 1
        while depth:
            depth += css[j] == "{"
            depth -= css[j] == "}"
            j += 1
        if prelude.startswith("@media"):
            out += style_selectors(css[start + 1:j - 1])
        elif not prelude.startswith("@"):
            part, level = "", 0
            for ch in prelude:
                level += ch == "("
                level -= ch == ")"
                if ch == "," and level == 0:
                    out.append(part.strip())
                    part = ""
                else:
                    part += ch
            out.append(part.strip())
        i = j
    return out


class Frame(unittest.TestCase):
    def test_the_page_margins_are_the_declared_ones(self):
        # @page cannot read a custom property, so its margins are written out: they must be the declared ones.
        self.assertIn(f"margin: {SETTINGS['a4-margin']};", page_rule())
        self.assertIn(f"margin: {SETTINGS['a3-margin']};", page_rule("sheet"))
        self.assertIn("size: A4;", page_rule())
        self.assertIn("size: A3 landscape;", page_rule("sheet"))

    def test_the_margins_read_the_documents_words(self):
        for box, prop in (("top-left", "--report-logo"), ("top-center", "--report-title"), ("top-right", "--report-date"),
                          ("bottom-center", "--report-status"), ("bottom-right", "--report-foot")):
            with self.subTest(box=box):
                self.assertRegex(CSS, r"@" + box + r"\s*\{[^}]*content:\s*var\(" + prop + r"\)")
        self.assertRegex(CSS, r'@bottom-left\s*\{[^}]*content:\s*"Page " counter\(page\) " of " counter\(pages\)')

    def test_every_rule_but_the_page_is_scoped_to_a_report(self):
        # A host may print a report inside its own app: nothing here may restyle the app's page.
        for selector in style_selectors(CSS):
            with self.subTest(selector=selector):
                self.assertTrue(selector.startswith((".report", ":where(.report)", ":root")), selector)


class Generated(unittest.TestCase):
    def test_current(self):
        self.assertEqual(build.main(["--check"]), 0)

    def test_report_json_states_the_pages_and_badges(self):
        report = json.loads((ROOT / "dist" / "report.json").read_text(encoding="utf-8"))
        light, _ = build.themes((ROOT / "tokens.css").read_text(encoding="utf-8"))
        self.assertEqual(report["pages"]["a4"]["margin_mm"], build.millimetres(SETTINGS["a4-margin"]))
        self.assertEqual(report["pages"]["a3"]["size_mm"], [420, 297])
        self.assertEqual(report["status"]["pass"]["text"], light["verified"])
        self.assertEqual(report["status"]["fail"]["text"], light["error"])
        self.assertTrue((ROOT / report["logo"]["file"]).is_file())

    def test_the_logo_is_the_lockup_at_the_headers_height(self):
        css = (ROOT / "dist" / "report-logo.css").read_text(encoding="utf-8")
        svg = base64.b64decode(re.search(r"base64,([^\"]+)", css).group(1)).decode("utf-8")
        lockup = (ROOT / "brand" / "clariti-lockup-ink.svg").read_text(encoding="utf-8")
        height = float(re.search(r'height="([\d.]+)"', svg[:svg.index(">")]).group(1))
        self.assertAlmostEqual(height, float(SETTINGS["logo-height"].removesuffix("mm")) * 96 / 25.4, places=1)
        self.assertEqual(svg[svg.index(">"):], lockup[lockup.index(">"):])


class Template(unittest.TestCase):
    def test_links_the_stylesheets_in_order_and_sets_the_words_on_root(self):
        html = (ROOT / "templates" / "report.html").read_text(encoding="utf-8")
        links = re.findall(r'<link rel="stylesheet" href="\.\./([^"]+)">', html)
        self.assertEqual(links, ["tokens.css", "fonts.css", "report.css", "dist/report-logo.css"])
        self.assertRegex(html, r":root \{[^}]*--report-title:")
        self.assertIn('<body class="report">', html)


if __name__ == "__main__":
    unittest.main()
