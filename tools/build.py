#!/usr/bin/env python3
"""Write what the stylesheets give to code that cannot read CSS:
- dist/tokens.json from tokens.css: the palette (PDF generators, Python). Roles lose their --c- prefix; values are
  kept as written.
- dist/report.json from report.css and tokens.css: a report's pages, type, colours and status badges, for code
  that draws a sheet without CSS (an SVG sheet of a building).
- dist/report-logo.css: the lockup sized for a report's header, as the --report-logo report.css reads.

    python3 tools/build.py           # write them
    python3 tools/build.py --check   # exit 1 if one is not what its sources give

Stdlib only."""
import argparse
import base64
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOKENS = ROOT / "tokens.css"
REPORT = ROOT / "report.css"
LOCKUP = ROOT / "brand" / "clariti-lockup-ink.svg"
JSON_OUT = ROOT / "dist" / "tokens.json"
REPORT_OUT = ROOT / "dist" / "report.json"
LOGO_OUT = ROOT / "dist" / "report-logo.css"
COMMENT = "Generated from tokens.css by tools/build.py. Do not edit."
#: CSS pixels per millimetre and per point.
PX_MM = 96 / 25.4
PX_PT = 96 / 72


def blocks(css):
    """{selector: {name: value}} for every innermost block, comments removed."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out = {}
    for prelude, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        selector = " ".join(prelude.split(";")[-1].split())
        out.setdefault(selector, {}).update(
            (name, value.strip()) for name, value in re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", body))
    return out


def themes(css):
    """(light, dark) role maps, each {name without --c-: value}."""
    b = blocks(css)
    light = b[":root"]
    dark = next(v for k, v in b.items() if "dark" in k)
    strip = lambda d: {name[len("--c-"):]: value for name, value in d.items()}
    return strip(light), strip(dark)


def render(css):
    light, dark = themes(css)
    return json.dumps({"$comment": COMMENT, "light": light, "dark": dark}, indent=2) + "\n"


def report_settings(css):
    """{name without --report-: value} of report.css's :root block."""
    return {name[len("--report-"):]: value for name, value in blocks(css)[":root"].items() if name.startswith("--report-")}


def millimetres(value):
    """'24mm 18mm 25mm 18mm' -> [24, 18, 25, 18]."""
    return [float(v[:-2]) for v in value.split()]


def size(px):
    """A size in CSS pixels, as px, pt and mm."""
    return {"px": px, "pt": round(px / PX_PT, 3), "mm": round(px / PX_MM, 3)}


def render_report(report_css, tokens_css):
    s = report_settings(report_css)
    light, _ = themes(tokens_css)
    px = lambda name: float(s[name].removesuffix("px"))
    status = lambda text, fill, line: {"text": light[text], "fill": light[fill], "line": light[line]}
    return json.dumps({
        "$comment": "Generated from report.css and tokens.css by tools/build.py. Do not edit.",
        "pages": {
            "a4": {"size_mm": [210, 297], "orientation": "portrait", "margin_mm": millimetres(s["a4-margin"])},
            "a3": {"size_mm": [420, 297], "orientation": "landscape", "margin_mm": millimetres(s["a3-margin"])},
        },
        "fonts": {"sans": s["sans"], "mono": s["mono"]},
        "type": {name: size(px(name)) for name in ("h1", "h2", "h3", "text", "small", "label")},
        "radius": size(px("radius")),
        "logo": {"file": "brand/clariti-lockup-ink.svg", "height_mm": float(s["logo-height"].removesuffix("mm"))},
        "colours": {role: light[role] for role in ("surface", "sunken", "muted", "line", "line-strong", "ink", "ink-2", "ink-3")},
        "status": {
            "pass": status("verified", "verified-bg", "verified-line"),
            "fail": status("error", "error-bg", "error-line"),
            "warn": status("warn", "warn-bg", "warn-line"),
            "none": status("ink-2", "sunken", "line"),
        },
        "footer": {"right": json.loads(s["foot"])},
    }, indent=2) + "\n"


def render_logo(report_css, svg):
    """The lockup with its root sized to the header's height, as a data URL in --report-logo."""
    height_mm = float(report_settings(report_css)["logo-height"].removesuffix("mm"))
    view = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
    height = round(height_mm * PX_MM, 2)
    width = round(height * view[2] / view[3], 2)
    root = re.sub(r'\swidth="[^"]*"|\sheight="[^"]*"', "", svg[:svg.index(">")])
    sized = root + f' width="{width}" height="{height}"' + svg[svg.index(">"):]
    data = base64.b64encode(sized.encode("utf-8")).decode("ascii")
    return ("/* Generated from brand/clariti-lockup-ink.svg and report.css by tools/build.py. Do not edit.\n"
            "   The lockup sized for a report's header (report.css, --report-logo). */\n"
            f':root {{ --report-logo: url("data:image/svg+xml;base64,{data}"); }}\n')


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args(argv)
    tokens, report = TOKENS.read_text(encoding="utf-8"), REPORT.read_text(encoding="utf-8")
    outputs = {
        JSON_OUT: render(tokens),
        REPORT_OUT: render_report(report, tokens),
        LOGO_OUT: render_logo(report, LOCKUP.read_text(encoding="utf-8")),
    }
    if args.check:
        stale = [path for path, want in outputs.items() if not path.exists() or path.read_text(encoding="utf-8") != want]
        for path in stale:
            print(f"{path.relative_to(ROOT).as_posix()} is stale: run python3 tools/build.py")
        return 1 if stale else 0
    for path, want in outputs.items():
        path.write_text(want, encoding="utf-8", newline="\n")
        print(f"{path.relative_to(ROOT).as_posix()} written")
    return 0


if __name__ == "__main__":
    sys.exit(main())
