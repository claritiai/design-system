"""report/parts.ts: the parts a printed report is laid out with and the document around them. Text is escaped, a part
without content prints nothing, the document is in the order every report has and carries the host's words, and the
classes the parts write are report.css's.

The module runs under Node, which strips the types (Node 22.18 or later). KaTeX is a peer of the package, installed by
the host: here a stand-in sets a formula as its text, and fails on one marked bad, so the fallback is tested too."""
import json
import os
import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARTS = ROOT / "report" / "parts.ts"
CSS = re.sub(r"/\*.*?\*/", "", (ROOT / "report.css").read_text(encoding="utf-8"), flags=re.S)

# A stand-in for KaTeX: `renderToString` sets the LaTeX in a span, and throws on "\bad".
KATEX = """
export default {
  renderToString(latex, options) {
    if (latex.includes('\\\\bad')) throw new Error('KaTeX parse error');
    return '<span class="katex' + (options.displayMode ? '-display' : '') + '">' + latex + '</span>';
  },
};
"""
HOOKS = """
export async function resolve(specifier, context, next) {
  if (specifier === 'katex') return { url: 'data:text/javascript,' + encodeURIComponent(%s), shortCircuit: true };
  // The design system imports its own TypeScript without an extension, as a host's bundler resolves it.
  if (specifier.startsWith('.') && !/\\.[a-z]+$/.test(specifier) && context.parentURL?.endsWith('.ts')) return next(specifier + '.ts', context);
  return next(specifier, context);
}
""" % json.dumps(KATEX)
REGISTER = "import { register } from 'node:module'; register('data:text/javascript,' + encodeURIComponent(%s));" % json.dumps(HOOKS)


def run(script):
    node = shutil.which("node")
    if not node:
        if os.environ.get("CI"):
            raise AssertionError("node is not on the path: set it up in the workflow (actions/setup-node)")
        raise unittest.SkipTest("no node to run the module with")
    source = f"const p = await import({json.dumps(PARTS.as_uri())});\n{script}"
    out = subprocess.run([node, "--import", f"data:text/javascript,{REGISTER}", "--input-type=module", "-e", source],
                         capture_output=True, text=True, cwd=ROOT)
    if out.returncode:
        raise AssertionError(out.stderr)
    return json.loads(out.stdout)


HOST = {
    "project": [{"label": "Designer", "value": "A <b>bold</b> engineer"}, {"label": "Project", "value": "K213"}],
    "basis": ["Checked by an engine 1.0.0."],
    "digest": "Code SHA-256: 00ff",
    "disclaimer": "The host's own disclaimer.",
    "stylesheet": ".report { color: red; } </style><script>alert(1)</script>",
    "frame": {"title": 'Calculation 1 · "Quoted" </style>', "date": "12/12/2026", "status": "CFS"},
}
PARTS_OF = {
    "words": {"title": "A check", "scope": "What it checks.", "coverage": ["Not the fixture.", "Not the plate."]},
    "lead": '<p class="callout warn">Provisional</p>',
    "sections": '<section data-part="summary"><h2>Summary</h2></section>',
    "basis": ["Input snapshot SHA-256: abc"],
    "styles": ".report .x { color: blue; }",
}


class Parts(unittest.TestCase):
    def test_text_is_escaped_and_html_is_passed_on(self):
        got = run("""console.log(JSON.stringify([
            p.facts([{ label: 'A & B', value: '<i>x</i>' }, { label: 'Empty', value: '' }, { label: 'None', value: null }]),
            p.facts([{ label: 'Bold', value: p.html('<b>1</b>') }], 'two'),
            p.badge('pass', 'Pass <1>'), p.verdict('fail', 'Fail', 'Two of 5 fail'), p.verdict('pass', 'Pass', 'Pass'),
            p.why(null), p.why("it's"), p.list([]), p.list(['a', p.html('<b>b</b>')], ''), p.section('x', 'X', '  '),
        ]))""")
        self.assertEqual(got[0], '<dl class="facts"><div><dt>A &amp; B</dt><dd>&lt;i&gt;x&lt;/i&gt;</dd></div></dl>')
        self.assertEqual(got[1], '<dl class="facts two"><div><dt>Bold</dt><dd><b>1</b></dd></div></dl>')
        self.assertEqual(got[2], '<span class="badge pass">Pass &lt;1&gt;</span>')
        self.assertEqual(got[3], '<div class="verdict fail"><strong>Fail</strong><span>Two of 5 fail</span></div>')
        self.assertEqual(got[4], '<div class="verdict"><strong>Pass</strong></div>')
        self.assertEqual(got[5:8], ["", '<span class="why">it&#39;s</span>', ""])
        self.assertEqual(got[8], "<ul><li>a</li><li><b>b</b></li></ul>")
        self.assertEqual(got[9], "")

    def test_a_ratio_reads_by_the_utilisation_rule(self):
        self.assertEqual(run("console.log(JSON.stringify([p.ratio(0.874), p.ratio(1.003), p.ratio(1.0003, 3), p.ratio(null), p.ratio(NaN)]))"),
                         ["0.87", "1.01", "1.001", "\u2014", "\u2014"])

    def test_a_table_reads_its_cells_and_spans_a_group(self):
        got = run("""console.log(JSON.stringify([
            p.table([{ text: 'Check', width: '40%' }, { text: 'Utilisation', kind: 'num' }], [
              { cells: ['Group <1>'], kind: 'group' },
              ['Bearing', { content: '66 %', kind: 'num' }],
              { cells: ['Used', 'x'], kind: 'used' },
            ], { label: 'Table 1 · Checks' }),
            p.table(['A'], []),
        ]))""")
        self.assertEqual(got[0], '<p class="label">Table 1 · Checks</p><table class="table"><thead><tr><th style="width: 40%;">Check</th>'
                                 '<th class="num">Utilisation</th></tr></thead><tbody><tr class="group"><td colspan="2">Group &lt;1&gt;</td></tr>'
                                 '<tr><td>Bearing</td><td class="num">66 %</td></tr><tr class="used"><td>Used</td><td>x</td></tr></tbody></table>')
        self.assertEqual(got[1], "")

    def test_a_group_row_reads_a_cell_given_as_content(self):
        self.assertIn('<tr class="group"><td colspan="1">Group &lt;2&gt;</td></tr>',
                      run("console.log(JSON.stringify(p.table(['Heading'], [{ kind: 'group', cells: [{ content: 'Group <2>', kind: 'mono' }] }])))"))

    def test_an_origin_no_mapping_names_reads_as_itself(self):
        out = run("console.log(JSON.stringify(p.inputsTable([{ label: 'A', value: '1', origin: 'constructor' }, { label: 'B', value: '2', origin: 'toString' }])))")
        self.assertIn("<td>constructor</td>", out)
        self.assertIn("<td>toString</td>", out)
        self.assertNotIn("function", out)

    def test_inputs_mark_a_value_nobody_stated_and_group_by_section(self):
        got = run("""console.log(JSON.stringify(p.inputsTable([
            { label: 'Concrete', value: 'C30/37', origin: 'stated', section: 'Concrete' },
            { label: 'Cover', value: '25 mm', origin: 'default', basis: 'Table 4.1', section: 'Concrete' },
            { label: 'Load', value: '10 kN', origin: 'stated', section: 'Loads' },
        ])))""")
        self.assertIn('<tr class="group"><td colspan="3">Concrete</td></tr>', got)
        self.assertIn('<td class="mono">25 mm</td><td><span class="badge warn">Default</span><span class="why">Table 4.1</span></td>', got)
        self.assertIn("<td>Stated</td>", got)

    def test_a_formula_is_set_and_one_that_cannot_be_reads_as_its_text(self):
        got = run(r"""console.log(JSON.stringify([p.formula('M_{Ed} \\leq M_{Rd}'), p.formula('\\bad <x>'), p.inlineFormula('\\bad')]))""")
        self.assertEqual(got[0], r'<div class="formula"><span class="katex-display">M_{Ed} \leq M_{Rd}</span></div>')
        self.assertEqual(got[1], r'<div class="formula formula-error">\bad &lt;x&gt;</div>')
        self.assertEqual(got[2], r'<span class="mono">\bad</span>')

    def test_a_picture_is_printed_only_as_a_png_or_jpeg_data_url(self):
        png = "data:image/png;base64,iVBORw0KGgo="
        got = run(f"""console.log(JSON.stringify([p.picture({json.dumps(png)}, 'The connection in 3D'),
            p.picture('javascript:alert(1)', 'x'), p.picture('https://example.com/a.png', 'x'), p.picture(null, 'x')]))""")
        self.assertEqual(got[0], f'<figure class="figure"><img src="{png}" alt="The connection in 3D"><figcaption>The connection in 3D</figcaption></figure>')
        self.assertEqual(got[1:], ["", "", ""])

    def test_a_check_card_and_its_steps(self):
        got = run("""console.log(JSON.stringify(p.check({ number: '1.2', title: 'Shear', tags: ['Governing'], status: p.badge('pass', 'Pass'),
            body: p.steps('Load', [{ label: 'Weight', source: 'EN 1991', formula: 'G = 1 + 2', value: '3 kN' }]) })))""")
        self.assertTrue(got.startswith('<article class="check"><header><h3><span class="num">1.2</span> Shear<span class="tag">Governing</span></h3>'
                                       '<span class="badge pass">Pass</span></header><div class="body"><h4>Load</h4><table class="table steps">'))
        self.assertIn('<td class="formula">G = 1 + 2</td><td class="num">3 kN</td>', got)


class Document(unittest.TestCase):
    def document(self, parts=PARTS_OF, host=HOST):
        return run(f"console.log(JSON.stringify(p.reportDocument({json.dumps(parts)}, {json.dumps(host)})))")

    def test_the_document_is_in_the_order_every_report_has(self):
        doc = self.document()
        body = doc[doc.index("<body"):]
        order = [body.index(s) for s in ("<h1>A check</h1>", '<p class="lede">What it checks.</p>', "Provisional", 'data-part="project"',
                                         'data-part="summary"', 'data-part="coverage"', 'data-part="basis"', 'data-part="disclaimer"')]
        self.assertEqual(order, sorted(order))
        self.assertIn('<body class="report" data-print-ready>', doc)
        self.assertIn("<li>Not the fixture.</li><li>Not the plate.</li>", body)
        # The host's basis, then the family's, then the digest.
        self.assertRegex(body, r'Checked by an engine 1\.0\.0\.</p><p class="basis">Input snapshot SHA-256: abc</p><p class="digest">Code SHA-256: 00ff</p>')

    def test_the_hosts_words_are_text_and_cannot_end_the_style(self):
        doc = self.document()
        self.assertIn("A &lt;b&gt;bold&lt;/b&gt; engineer", doc)
        self.assertNotIn("</style><script>", doc)
        self.assertIn('--report-title: "Calculation 1 · \\"Quoted\\" \\3C /style\\3E ";', doc)
        # A hex escape takes one space as its end: the words' own space after a bracket stays.
        self.assertEqual(run('console.log(JSON.stringify(p.cssString("a>  b\\n")))'), '"a\\3E  b"')
        self.assertIn('--report-status: "CFS";', doc)
        self.assertEqual(doc.count("</style>"), 1)

    def test_a_status_of_the_check_is_said_over_the_hosts_and_a_script_marks_the_body_itself(self):
        doc = self.document({**PARTS_OF, "status": "PROVISIONAL"}, {**HOST, "script": "<script>fit()</script>", "projectTitle": "Enquiry"})
        self.assertIn('--report-status: "PROVISIONAL";', doc)
        self.assertIn('<body class="report">', doc)
        self.assertIn("<script>fit()</script>\n</body>", doc)
        self.assertIn('<section data-part="project"><h2>Enquiry</h2>', doc)

    def test_a_coverage_sentence_and_no_basis(self):
        doc = self.document({"words": {"title": "T", "coverage": "Covers the anchor only."}, "sections": ""},
                            {**HOST, "basis": [], "digest": None})
        self.assertIn('<section data-part="coverage"><h2>Coverage</h2><p class="callout note">Covers the anchor only.</p></section>', doc)
        self.assertNotIn('data-part="basis"', doc)


class Classes(unittest.TestCase):
    def test_every_class_the_parts_write_is_reports(self):
        source = PARTS.read_text(encoding="utf-8")
        written = set()
        for attr in re.findall(r'class="([^"$]+)"', source):
            written.update(attr.split())
        for word in ("pass", "fail", "warn", "note", "used", "group", "num", "mono", "status", "formula", "steps", "result"):
            written.add(word)
        defined = set(re.findall(r"\.([a-z][\w-]*)", CSS))
        # States, kinds and table/cell words that report.css styles as compounds or under an element.
        self.assertEqual(sorted(written - defined - {"katex", "katex-display"}), [])


class Imports(unittest.TestCase):
    def test_imports_katex_and_the_utilisation_rule_only_and_names_no_product_family(self):
        sys_path = ROOT / "tests"
        import sys
        sys.path.insert(0, str(sys_path))
        from test_workspace import FAMILIES, sources  # noqa: E402
        self.assertEqual(sources(PARTS), ["katex", "../workspace/utilization-percent"])
        words = set(re.findall(r"[a-z]+", PARTS.read_text(encoding="utf-8").lower()))
        self.assertEqual(sorted(words & FAMILIES), [])


if __name__ == "__main__":
    unittest.main()
