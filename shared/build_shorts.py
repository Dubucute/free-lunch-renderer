#!/usr/bin/env python3
"""Regenerate derived short HTMLs from shared/kit/cartoon_kit_v15.html.

Every short with a `shorts/<name>/film.js` file inherits Sections 1..8D of the
shared base kit (Rick/Ton preference, elbow IK, hairstyles, lighting presets,
Edison strings, weathered stone/adobe, rig-attached accessories, and all v15
houses + facilities + walkTo navigation). Only Section 9 (the film) differs.

Usage:  python3 shared/build_shorts.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE_FILE = ROOT / "shared/kit/cartoon_kit_v15.html"
BASE_SEC9 = "    // 9. BASE KIT PREVIEW"


def build_all():
    base = BASE_FILE.read_text(encoding="utf-8")
    head = base[: base.index(BASE_SEC9)]
    count = 0
    for film in sorted((ROOT / "shorts").glob("*/film.js")):
        short_dir = film.parent
        meta = {}
        meta_file = short_dir / "short.json"
        if meta_file.exists():
            meta = json.loads(meta_file.read_text(encoding="utf-8"))
        html_name = meta.get("html_file") or (short_dir.name + ".html")
        body = film.read_text(encoding="utf-8").strip()
        for tag in ("</html>", "</body>", "</script>"):
            if body.endswith(tag):
                body = body[: -len(tag)].rstrip()
        html = (
            head.replace(
                '"three": "../vendor/three.module.js"',
                '"three": "../../shared/vendor/three.module.js"',
                1,
            )
            + body
            + "\n  </script>\n</body>\n</html>\n"
        )
        out = short_dir / html_name
        out.write_text(html, encoding="utf-8")
        print("built", out.relative_to(ROOT), len(html), "bytes")
        count += 1
    print(f"{count} short(s) rebuilt from shared base kit")


if __name__ == "__main__":
    build_all()
