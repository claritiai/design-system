"""The palette every Clariti product reads: complete in both themes, colours only, and its JSON
export current. Products follow main, so what merges here is live at their next build."""
import re
import sys
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build  # noqa: E402

CSS = (ROOT / "tokens.css").read_text(encoding="utf-8")
COLOUR = re.compile(r"^(#[0-9a-f]{6}|rgba\(\d{1,3}, \d{1,3}, \d{1,3}, (0|1|0?\.\d+)\))$")


class Palette(unittest.TestCase):
    def test_both_themes_declare_every_role(self):
        light, dark = build.themes(CSS)
        self.assertTrue(light)
        self.assertEqual(sorted(dark), sorted(light))

    def test_every_value_is_a_colour(self):
        for theme in build.themes(CSS):
            for role, value in theme.items():
                with self.subTest(role=role):
                    self.assertRegex(value, COLOUR)

    def test_json_export_is_current(self):
        self.assertEqual(build.main(["--check"]), 0)


def code(name):
    return re.sub(r"/\*.*?\*/", "", (ROOT / name).read_text(encoding="utf-8"), flags=re.S)


class Layers(unittest.TestCase):
    """theme.css (Tailwind products), plugin.css (plain HTML plugins), controls.css (shared form
    controls), slides.css (presentations) and report.css (printed reports) name palette roles and hold no colour
    of their own."""
    LAYERS = ("theme.css", "plugin.css", "controls.css", "slides.css", "report.css")

    def test_name_only_roles_the_palette_declares(self):
        light, dark = build.themes(CSS)
        for layer in self.LAYERS:
            with self.subTest(layer=layer):
                named = set(re.findall(r"var\(--c-([\w-]+)\)", code(layer)))
                self.assertTrue(named)
                self.assertEqual(sorted(named - set(light)), [])
                self.assertEqual(sorted(named - set(dark)), [])

    def test_write_no_colour_and_no_role(self):
        for layer in self.LAYERS:
            with self.subTest(layer=layer):
                self.assertEqual(re.findall(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(", code(layer)), [])
                self.assertEqual(re.findall(r"(--c-[\w-]+)\s*:", code(layer)), [])

    def test_every_theme_utility_reads_a_declared_variable(self):
        theme = code("theme.css")
        declared = set(re.findall(r"(--[\w-]+)\s*:", theme))
        block = re.search(r"@theme inline \{(.*?)\n\}", theme, flags=re.S).group(1)
        read = set(re.findall(r"var\((--[\w-]+)\)", block))
        self.assertEqual(sorted(r for r in read - declared if not r.startswith("--c-")), [])


class Viewer(unittest.TestCase):
    """viewer.css: chrome and status name palette roles; the scene's own roles are colours, and
    none of them is the brand accent, which never paints geometry."""
    ALIASED = ("--viewer-background", "--viewer-panel", "--viewer-fill", "--viewer-foreground",
               "--viewer-muted", "--viewer-border", "--viewer-accent", "--viewer-accent-bg",
               "--pass", "--pass-bg", "--pass-border", "--warn", "--warn-bg", "--warn-border",
               "--fail", "--fail-bg", "--fail-border")
    # the white card model: palette roles too, but a different one in each theme
    MODEL = ("--model-card", "--model-shade")
    # a check's status (docs/3d.md, "A check's status"): the status a product names, drawn in a status role above
    CHECK = {"--check-fine": "--pass", "--check-needs-you": "--warn", "--check-fails": "--fail",
             "--check-out": "--viewer-muted", "--check-held": "--check-fine", "--check-not-held": "--check-needs-you"}
    # how near its limit a part is (docs/3d.md, "Utilisation in the scene"): three steps of one blue, and what is over it
    USE = ("--use-low", "--use-mid", "--use-high")

    def setUp(self):
        blocks = build.blocks((ROOT / "viewer.css").read_text(encoding="utf-8"))
        self.light = blocks[":root"]
        self.dark = next(v for k, v in blocks.items() if "dark" in k)

    def test_dark_overrides_only_roles_light_declares(self):
        self.assertEqual(sorted(set(self.dark) - set(self.light)), [])

    def test_chrome_and_status_name_palette_roles(self):
        light, _ = build.themes(CSS)
        for role in self.ALIASED:
            with self.subTest(role=role):
                match = re.fullmatch(r"var\(--c-([\w-]+)\)", self.light[role])
                self.assertIsNotNone(match)
                self.assertIn(match.group(1), light)
                self.assertNotIn(role, self.dark)

    def test_model_names_palette_roles_in_both_themes(self):
        light, dark = build.themes(CSS)
        for role in self.MODEL:
            for theme, palette in ((self.light, light), (self.dark, dark)):
                with self.subTest(role=role):
                    match = re.fullmatch(r"var\(--c-([\w-]+)\)", theme[role])
                    self.assertIsNotNone(match)
                    self.assertIn(match.group(1), palette)
                    self.assertNotIn(match.group(1), ("accent", "accent-tint", "accent-line"))

    def test_a_checks_status_names_a_status_role_in_both_themes(self):
        # every status a check may name, and nothing else under --check-; each the role the docs give it, so it flips
        # with the theme and is never a colour of its own
        self.assertEqual({r: v for r, v in self.light.items() if r.startswith("--check-")},
                         {r: f"var({v})" for r, v in self.CHECK.items()})
        self.assertEqual(sorted(r for r in self.dark if r.startswith("--check-")), [])
        docs = (ROOT / "docs" / "3d.md").read_text(encoding="utf-8")
        for role in self.CHECK:
            with self.subTest(role=role):
                self.assertIn(f"| `{role.removeprefix('--check-')}` |", docs)

    def test_utilisation_steps_go_away_from_the_ground_in_both_themes(self):
        # the nearest to its limit stands out most: darker step by step on the light ground, lighter on the dark one
        def light_of(colour):
            r, g, b = (int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5))
            return 0.2126 * r ** 2.2 + 0.7152 * g ** 2.2 + 0.0722 * b ** 2.2
        low, mid, high = (light_of(self.light[r]) for r in self.USE)
        self.assertTrue(low > mid > high)
        low, mid, high = (light_of(self.dark[r]) for r in self.USE)
        self.assertTrue(low < mid < high)
        # one with no utilisation has no hue and stands back: nearer the ground than the middle step
        for theme, back in ((self.light, lambda none, mid: none > mid), (self.dark, lambda none, mid: none < mid)):
            none = theme["--use-none"]
            channels = [int(none[i:i + 2], 16) for i in (1, 3, 5)]
            self.assertLess(max(channels) - min(channels), 24)
            self.assertTrue(back(light_of(none), light_of(theme["--use-mid"])))
        self.assertEqual(self.light["--use-over"], "var(--check-needs-you)")
        self.assertNotIn("--use-over", self.dark)

    def test_scene_roles_are_colours_and_never_the_accent(self):
        light, dark = build.themes(CSS)
        accents = {light["accent"], dark["accent"]}
        for theme in (self.light, self.dark):
            for role, value in theme.items():
                if role in self.ALIASED or role in self.MODEL or role in self.CHECK or role == "--use-over":
                    continue
                with self.subTest(role=role):
                    self.assertRegex(value, COLOUR)
                    self.assertNotIn(value, accents)


class ViewerTheme(unittest.TestCase):
    """viewer-theme/: the white card model every 3D page shares (docs/3d.md), served by each product at
    /viewer-theme/. It reads the palette, the 3D palette and the faces where a product serves this package
    (/brand/), names only roles they declare, and writes no colour of its own."""
    FILES = ("model.css", "tokens.css", "theme.js", "studio.js")

    def text(self, name):
        return (ROOT / "viewer-theme" / name).read_text(encoding="utf-8")

    def test_reads_the_palette_and_faces_where_a_product_serves_them(self):
        served = re.findall(r'@import url\("/brand/([\w.-]+)"\)', self.text("tokens.css"))
        self.assertEqual(served, ["tokens.css", "viewer.css", "fonts.css"])
        self.assertIn('@import url("/viewer-theme/tokens.css")', self.text("model.css"))

    def test_names_only_declared_roles(self):
        light, dark = build.themes(CSS)
        blocks = build.blocks((ROOT / "viewer.css").read_text(encoding="utf-8"))
        own = set(re.findall(r"(--[\w-]+)\s*:", self.text("tokens.css")))
        scene = {*blocks[":root"], *own}
        for name in self.FILES:
            text = self.text(name)
            # A stylesheet names a role as var(--role); the scripts as viewerColor('role') or a material's role.
            named = {*re.findall(r"var\((--[\w-]+)\)", text), *("--" + r for r in re.findall(r"""(?:viewerColor\(|matte\(|\),\s*)'([\w-]+)'""", text))}
            with self.subTest(file=name):
                palette = {r for r in named if r.startswith("--c-")}
                self.assertEqual(sorted(r for r in palette if r[4:] not in light or r[4:] not in dark), [])
                self.assertEqual(sorted(named - palette - scene), [])
            if name == "studio.js":
                self.assertTrue({"--model-card", "--model-shade", "--material-steel", "--c-ink", "--light-sky"} <= named)

    def test_write_no_colour(self):
        for name in self.FILES:
            with self.subTest(file=name):
                self.assertEqual(re.findall(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(", self.text(name)), [])


class Type(unittest.TestCase):
    """One pair of faces everywhere: the Tailwind theme and the plugin base name the same families."""

    @staticmethod
    def families(css, name):
        value = re.search(r"%s:\s*([^;]+);" % re.escape(name), code(css)).group(1)
        value = re.sub(r"var\(--[\w-]+,\s*([^)]+)\)", r"\1", value)
        return [f.strip().strip('"') for f in value.split(",")]

    def test_theme_and_plugins_share_the_faces(self):
        self.assertEqual(self.families("theme.css", "--font-sans"), self.families("plugin.css", "--plugin-sans"))
        self.assertEqual(self.families("theme.css", "--font-mono"), self.families("plugin.css", "--plugin-mono"))
        self.assertEqual(self.families("theme.css", "--font-sans")[0], "Helvetica Neue")
        self.assertEqual(self.families("theme.css", "--font-mono")[0], "IBM Plex Mono")


class Fonts(unittest.TestCase):
    """fonts.css serves the mono face the theme and the plugin base name, from files beside it."""

    def test_every_face_is_a_shipped_file_of_the_named_family(self):
        css = code("fonts.css")
        faces = re.findall(r"@font-face\s*\{([^}]*)\}", css)
        self.assertEqual(sorted(re.search(r"font-weight:\s*(\d+)", f).group(1) for f in faces), ["400", "500", "600"])
        mono = Type.families("theme.css", "--font-mono")[0]
        for face in faces:
            with self.subTest(face=face):
                self.assertEqual(re.search(r'font-family:\s*"([^"]+)"', face).group(1), mono)
                url = re.search(r'url\("([^"]+)"\)', face).group(1)
                self.assertTrue((ROOT / url).is_file(), url)
        self.assertTrue((ROOT / "fonts" / "OFL.txt").is_file())


class Package(unittest.TestCase):
    """Products install this repository as @clariti/design-system: every file they read is shipped."""

    def test_package_ships_every_product_file(self):
        import json
        files = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["files"]
        for name in ("tokens.css", "theme.css", "controls.css", "viewer.css", "plugin.css", "slides.css", "fonts.css",
                     "fonts/", "brand/", "templates/", "viewer-theme/", "dist/"):
            self.assertIn(name, files)


class Slides(unittest.TestCase):
    """The deck template reads the design system in load order, and every file it names exists."""

    def test_template_loads_the_layers_in_order_and_names_shipped_files(self):
        html = (ROOT / "templates" / "deck.html").read_text(encoding="utf-8")
        sheets = re.findall(r'<link rel="stylesheet" href="\.\./([^"]+)">', html)
        self.assertEqual(sheets, ["tokens.css", "fonts.css", "plugin.css", "slides.css"])
        for src in re.findall(r'src="\.\./([^"]+)"', html):
            with self.subTest(src=src):
                self.assertTrue((ROOT / src).is_file(), src)

    def test_template_writes_no_colour(self):
        html = (ROOT / "templates" / "deck.html").read_text(encoding="utf-8")
        self.assertEqual(re.findall(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(", html), [])


class Brand(unittest.TestCase):
    def test_every_asset_is_an_svg(self):
        assets = sorted((ROOT / "brand").glob("*"))
        self.assertTrue(assets)
        for asset in assets:
            with self.subTest(asset=asset.name):
                self.assertEqual(asset.suffix, ".svg")
                self.assertEqual(ET.parse(asset).getroot().tag, "{http://www.w3.org/2000/svg}svg")


if __name__ == "__main__":
    unittest.main()
