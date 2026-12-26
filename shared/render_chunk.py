#!/usr/bin/env python3
"""
Single reusable deterministic frame-capture script for EVERY short in this repo.

Usage (called by .github/workflows/render-short.yml, or locally):
  python3 shared/render_chunk.py --html shorts/simbang_gabi/simbang_gabi.html \
      --out out/chunk_0.mp4 --start-frame 0 --end-frame 177 --fps 30 \
      --width 540 --height 960 --version "Rick Version"

Deterministic contract: the HTML exposes window.__renderFrameAt(seconds) (or
window.seek(seconds)) which renders one exact frame from time alone. No audio,
no timers, no Math.random() drive the picture. If --out ends in .mp4, frames are
written to a temp folder and encoded into an H.264 chunk (closed GOP, keyframe
at frame 0, ready for concat demuxer); otherwise --out is a folder of f%05d.jpg.
"""
import argparse
import asyncio
import base64
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

import websockets


def find_chrome():
    env = os.environ.get("CHROME_BIN")
    if env and Path(env).exists():
        return env
    for cand in (
        "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        "C:/Program Files/Google/Chrome/Application/chrome.exe",
    ):
        if Path(cand).exists():
            return cand
    for name in ("chromium", "chromium-browser", "google-chrome", "chrome", "msedge"):
        if shutil.which(name):
            return shutil.which(name)
    raise RuntimeError("No Chromium/Chrome/Edge binary found (set CHROME_BIN)")


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class CDP:
    def __init__(self, ws, cmd_timeout=90):
        self.ws = ws
        self.mid = 0
        self.cmd_timeout = cmd_timeout

    async def send(self, method, params=None):
        self.mid += 1
        cid = self.mid

        async def _roundtrip():
            await self.ws.send(json.dumps({"id": cid, "method": method, "params": params or {}}))
            while True:
                raw = await self.ws.recv()
                msg = json.loads(raw)
                if msg.get("id") == cid:
                    if "error" in msg:
                        raise RuntimeError(f"CDP {method} error: {msg['error']}")
                    return msg.get("result", {})

        # Watchdog on every CDP call: a frozen renderer/page raises fast
        # instead of hanging until the outer job timeout.
        return await asyncio.wait_for(_roundtrip(), timeout=self.cmd_timeout)


def start_browser(binary, port, width, height, user_dir):
    proc = subprocess.Popen([
        binary,
        "--headless=new", "--no-sandbox", "--disable-gpu-sandbox",
        "--disable-dev-shm-usage", "--allow-file-access-from-files",
        "--use-gl=angle", "--use-angle=swiftshader-webgl",
        "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
        "--mute-audio", "--hide-scrollbars", "--disable-background-timer-throttling",
        f"--window-size={width},{height}",
        f"--user-data-dir={user_dir}",
        f"--remote-debugging-port={port}",
        "about:blank",
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(80):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=1) as r:
                for tab in json.loads(r.read().decode()):
                    if tab.get("type") == "page" and tab.get("webSocketDebuggerUrl"):
                        return proc, tab["webSocketDebuggerUrl"]
        except Exception:
            time.sleep(0.25)
    proc.kill()
    raise RuntimeError("Chromium CDP failed to start")


async def eval_js(cdp, expr, timeout=90):
    cdp.cmd_timeout = timeout
    r = await cdp.send("Runtime.evaluate", {
        "expression": expr, "returnByValue": True, "awaitPromise": True,
    })
    if r.get("exceptionDetails"):
        det = r["exceptionDetails"]
        desc = (det.get("exception") or {}).get("description") or det.get("text")
        raise RuntimeError(f"Page JS exception: {str(desc)[:400]}")
    return r.get("result", {}).get("value")


async def capture(args, frames_dir):
    chrome = find_chrome()
    port = int(os.environ.get("CDP_PORT") or free_port())
    user_dir = tempfile.mkdtemp(prefix="flr_chr_")
    proc, ws_url = start_browser(chrome, port, args.width, args.height, user_dir)
    try:
        async with websockets.connect(ws_url, max_size=64 * 1024 * 1024, ping_interval=20, ping_timeout=30) as ws:
            cdp = CDP(ws)
            await cdp.send("Page.enable")
            await cdp.send("Runtime.enable")
            await cdp.send("Emulation.setDeviceMetricsOverride", {
                "width": args.width, "height": args.height,
                "deviceScaleFactor": 1, "mobile": False,
            })
            ver_js = json.dumps(args.version)
            await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
                "source": (
                    "window.__CAPTURE_MODE__ = true; "
                    f"window.__LOCKED_CHAR_VERSION__ = {ver_js}; "
                    f"try {{ localStorage.setItem('flr_char_version', {ver_js}); }} catch(e) {{}}"
                )
            })
            url = Path(args.html).resolve().as_uri()
            if args.version:
                from urllib.parse import quote
                url += ("&" if "?" in url else "?") + "version=" + quote(args.version)
            await cdp.send("Page.navigate", {"url": url})
            for _ in range(120):
                ok = await eval_js(cdp, 'typeof window.__renderFrameAt === "function" || typeof window.seek === "function"')
                if ok is True:
                    break
                await asyncio.sleep(0.25)
            else:
                raise RuntimeError("window.__renderFrameAt / window.seek never became available")
            # Allow module scene builders to finish initial lazy setup.
            await eval_js(cdp, "true")
            await cdp.send("Runtime.evaluate", {"expression":
                'for (const id of ["hud","preview-bar","audio-panel","char-pref"]) { const e=document.getElementById(id); if(e) e.style.display="none"; } true;'})
            call = 'window.__renderFrameAt ? window.__renderFrameAt(%s) : window.seek(%s); true;'
            t0 = time.time()
            total = args.end_frame - args.start_frame
            for idx, f in enumerate(range(args.start_frame, args.end_frame)):
                t = f / float(args.fps)
                await eval_js(cdp, call % (f"{t:.5f}", f"{t:.5f}"), timeout=60)
                shot = await cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 90})
                (frames_dir / f"f{f:05d}.jpg").write_bytes(base64.b64decode(shot["data"]))
                if (idx + 1) % 30 == 0 or idx + 1 == total:
                    print(f"[{args.start_frame}..{args.end_frame}] {idx+1}/{total} frames ({time.time()-t0:.1f}s)", flush=True)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
        shutil.rmtree(user_dir, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", required=True, help="Path to the short's HTML file")
    ap.add_argument("--out", required=True, help="Output .mp4 path OR frames directory")
    ap.add_argument("--start-frame", type=int, required=True)
    ap.add_argument("--end-frame", type=int, required=True)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--width", type=int, default=540)
    ap.add_argument("--height", type=int, default=960)
    ap.add_argument("--version", default="Rick Version", help="Locked character style: 'Rick Version', 'Kaya Pala Version', or 'Mashaket Version'")
    args = ap.parse_args()

    if args.end_frame <= args.start_frame:
        raise SystemExit("end-frame must be greater than start-frame")

    is_mp4 = args.out.lower().endswith(".mp4")
    out_path = Path(args.out).resolve()
    if is_mp4:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        frames_dir = Path(tempfile.mkdtemp(prefix=f"flr_frames_{args.start_frame}_"))
    else:
        frames_dir = out_path
        frames_dir.mkdir(parents=True, exist_ok=True)

    try:
        asyncio.run(capture(args, frames_dir))
        if is_mp4:
            tmp_mp4 = out_path.with_suffix(".tmp.mp4")
            tmp_mp4.unlink(missing_ok=True)
            subprocess.check_call([
                "ffmpeg", "-y", "-loglevel", "warning",
                "-framerate", str(args.fps), "-start_number", str(args.start_frame),
                "-i", str(frames_dir / "f%05d.jpg"),
                "-c:v", "libx264", "-profile:v", "main", "-level:v", "3.1",
                "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "20",
                "-g", str(args.fps), "-keyint_min", str(args.fps), "-sc_threshold", "0",
                "-movflags", "+faststart", str(tmp_mp4),
            ])
            tmp_mp4.replace(out_path)
            print("Wrote chunk:", out_path, out_path.stat().st_size, "bytes", flush=True)
    except Exception:
        if is_mp4:
            # Never leave a partial mp4 behind that a retry or stitch could mistake for good.
            out_path.unlink(missing_ok=True)
        raise
    finally:
        if is_mp4:
            shutil.rmtree(frames_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
