#!/usr/bin/env python3
"""Resolve workflow_dispatch inputs + shorts/<name>/short.json into a chunk matrix.

Used by .github/workflows/render-short.yml (and handy locally to preview chunk ranges):
  python3 shared/resolve_short.py --short-dir simbang_gabi --chunks 16 --total-frames 0
"""
import argparse
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def normalize_short_dir(raw):
    s = (raw or "").strip().replace("\\", "/").strip("/")
    if s.startswith("shorts/"):
        s = s[len("shorts/"):]
    s = s.strip("/")
    if not s or s in (".", "..") or ".." in s.split("/"):
        raise ValueError(f"Invalid short_dir: {raw!r}")
    return s


def resolve(short_dir, html_file="", total_frames=0, chunks=0, output_name=""):
    name = normalize_short_dir(short_dir)
    d = (ROOT / "shorts" / name).resolve()
    shorts_root = (ROOT / "shorts").resolve()
    if shorts_root not in d.parents or not d.is_dir():
        raise FileNotFoundError(f"Short directory not found under shorts/: {name}")

    meta_file = d / "short.json"
    meta = json.loads(meta_file.read_text(encoding="utf-8")) if meta_file.exists() else {}

    hf = (html_file or "").strip() or meta.get("html_file") or meta.get("html") or (name + ".html")
    html_path = (d / hf).resolve()
    if d not in html_path.parents and html_path != d:
        raise ValueError(f"html_file escapes short folder: {hf!r}")
    if not html_path.is_file():
        raise FileNotFoundError(f"HTML file not found: {html_path.relative_to(ROOT)}")

    fps = int(meta.get("fps", 30))
    tf = int(total_frames or 0) or int(meta.get("total_frames", 0))
    if tf <= 0 and meta.get("duration"):
        tf = int(math.ceil(float(meta["duration"]) * fps))
    if tf <= 0:
        raise ValueError("total_frames must be > 0 (pass input total_frames or set short.json total_frames/duration)")

    nc = int(chunks or 0) or int(meta.get("chunks") or 0) or int(meta.get("runners") or 0) or 16
    if nc < 1 or nc > 64:
        raise ValueError(f"chunks must be between 1 and 64 (got {nc})")

    oname = (output_name or "").strip() or meta.get("output_name") or f"{name}_30fps.mp4"
    if oname.endswith("/") or "/" in oname or "\\" in oname or ".." in oname:
        raise ValueError(f"output_name must be a file name, not a path: {oname!r}")
    if not oname.lower().endswith(".mp4"):
        oname += ".mp4"

    per = math.ceil(tf / nc)
    matrix_items = []
    for i in range(nc):
        start = i * per
        end = min(start + per, tf)
        if start < tf:
            matrix_items.append({"index": i, "start": start, "end": end})

    captions_rel = (meta.get("captions") or "").strip()
    if captions_rel and not (d / captions_rel).is_file():
        raise FileNotFoundError(f"captions file from short.json missing: {captions_rel}")

    return {
        "short_dir": name,
        "short_path": f"shorts/{name}",
        "html_file": hf,
        "html_path": f"shorts/{name}/{hf}",
        "total_frames": tf,
        "chunks": nc,
        "effective_chunks": len(matrix_items),
        "fps": int(meta.get("fps", 30)),
        "width": int(meta.get("width", 540)),
        "height": int(meta.get("height", 960)),
        "output_name": oname,
        "artifact_name": re.sub(r"[^A-Za-z0-9._-]+", "-", oname[:-4]).strip("-") + "-mp4",
        "captions_rel": f"shorts/{name}/{captions_rel}" if captions_rel else "",
        "matrix": {"include": matrix_items},
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--short-dir", required=True)
    ap.add_argument("--html-file", default="")
    ap.add_argument("--total-frames", type=int, default=0)
    ap.add_argument("--chunks", type=int, default=0)
    ap.add_argument("--output-name", default="")
    args = ap.parse_args()
    try:
        cfg = resolve(args.short_dir, args.html_file, args.total_frames, args.chunks, args.output_name)
    except Exception as e:
        print(f"ERROR: {e}", file=sys.stderr)
        return 2
    print(json.dumps(cfg, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
