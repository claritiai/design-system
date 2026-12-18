"""A product's drawing goes into a signed-in page as markup, so workspace/quiet-svg.ts writes out only the elements and
attributes it names. Each case here got through a list of forbidden names, or would.

The function runs under Node on a parsed tree written here, as a browser's DOMParser gives it for XML."""
import json
import os
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SVG = "http://www.w3.org/2000/svg"
HTML = "http://www.w3.org/1999/xhtml"


def el(name, attributes=None, *children, ns=SVG):
    return {"nodeType": 1, "nodeName": name, "nodeValue": None, "namespaceURI": ns, "childNodes": list(children),
            "attributes": [{"name": k, "value": v} for k, v in (attributes or {}).items()]}


def node(kind, value):
    return {"nodeType": kind, "nodeName": "#", "nodeValue": value, "childNodes": []}


def quiet(*trees):
    exe = shutil.which("node")
    if not exe:
        if os.environ.get("CI"):
            raise AssertionError("node is not on the path: set it up in the workflow (actions/setup-node)")
        raise unittest.SkipTest("no node to run the function with")
    module = (ROOT / "workspace" / "quiet-svg.ts").as_uri()
    source = (f"import {{ quietSvgTree }} from {json.dumps(module)};\n"
              f"console.log(JSON.stringify({json.dumps(trees)}.map(quietSvgTree)));")
    out = subprocess.run([exe, "--input-type=module", "-e", source], capture_output=True, text=True, cwd=ROOT)
    if out.returncode:
        raise AssertionError(out.stderr)
    return json.loads(out.stdout)


def inside(*children):
    """What is left of `children` in a drawing."""
    got, = quiet(el("svg", None, *children))
    head, tail = f'<svg xmlns="{SVG}">', "</svg>"
    assert got.startswith(head) and got.endswith(tail), got
    return got[len(head):-len(tail)]


class QuietSvg(unittest.TestCase):
    def test_keeps_a_drawing_as_it_is(self):
        self.assertEqual(
            quiet(el("svg", {"viewBox": "0 0 10 5", "width": "10mm", "height": "5mm", "font-family": "'Helvetica Neue', Arial"},
                     el("g", {"data-part": "run", "transform": "translate(1 2) scale(0.5)"},
                        el("rect", {"x": "1", "fill": "url(#h)", "stroke": "rgb(1, 2, 3)"}),
                        el("text", {"xml:space": "preserve"}, node(3, "a < b & \"c\""), el("tspan", {"dy": "1"}, node(4, "<i>"))))))[0],
            f'<svg xmlns="{SVG}" viewBox="0 0 10 5" font-family="\'Helvetica Neue\', Arial">'
            '<g data-part="run" transform="translate(1 2) scale(0.5)"><rect x="1" fill="url(#h)" stroke="rgb(1, 2, 3)"></rect>'
            '<text xml:space="preserve">a &lt; b &amp; &quot;c&quot;<tspan dy="1">&lt;i&gt;</tspan></text></g></svg>')

    def test_leaves_out_every_element_it_does_not_name(self):
        run = {"srcdoc": "<script>alert(1)</script>", "onload": "alert(1)", "href": "https://x.example"}
        for name in ("script", "SCRIPT", "style", "iframe", "IFRAME", "foreignObject", "foreignobject", "desc", "title", "a", "use",
                     "image", "img", "animate", "set", "svg", "s:g", "G"):
            with self.subTest(name=name):
                self.assertEqual(inside(el(name, run, el("rect"))), "")
        self.assertEqual(inside(el("g", run, ns=HTML)), "", "an HTML element under a drawing's name")
        self.assertEqual(quiet(el("html"), el("svg", ns=HTML), None), ["", "", ""], "no drawing")

    def test_passes_on_no_comment_or_instruction(self):
        # harmless as XML, an image that runs as the HTML it is inserted as
        self.assertEqual(inside(node(8, "> <img src=x onerror=alert(1)> "), node(7, "> <img src=x onerror=alert(1)>")), "")

    def test_leaves_out_every_attribute_it_does_not_name(self):
        for name in ("onclick", "ONLOAD", "href", "xlink:href", "style", "class", "filter", "mask", "cursor", "tabindex"):
            with self.subTest(name=name):
                self.assertEqual(inside(el("rect", {name: "x"})), "<rect></rect>")

    def test_a_value_reaches_nothing_outside_the_drawing(self):
        for value in ("url(#h)", "url('#h')", 'url("#h")', "url( #h )"):
            with self.subTest(kept=value):
                self.assertIn("fill=", inside(el("rect", {"fill": value})))
        for value in ("url(https://x.example/a.svg#h)", "url('//x.example')", "u\\72l(https://x.example)", "url(#h) url(//x.example)",
                      "image-set('//x.example' 1x)", "var(--x)"):
            with self.subTest(left_out=value):
                self.assertEqual(inside(el("rect", {"fill": value, "transform": f"{value} 'x:/'"})), "<rect></rect>")


if __name__ == "__main__":
    unittest.main()
