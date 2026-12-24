#!/usr/bin/env python3
"""
Local ffmpeg stitching helper — keeps copyrighted BGM and mixed_audio_*.m4a on
YOUR machine only (never pushed to the public GitHub repo).

Examples
--------
1) Add a local copyrighted mix to a downloaded silent CI render:
   python3 shared/stitch_local.py \
     --video taho_sa_umaga_30fps.mp4 \
     --audio shorts/taho_v6/mixed_audio.m4a \
     --ass shorts/taho_v6/captions.ass \
     --out taho_sa_umaga_final.mp4

2) Mix locked TTS narration with a quiet background music bed locally:
   python3 shared/stitch_local.py \
     --video out/my_short.mp4 \
     --audio shorts/my_short/narration.wav \
     --bgm local_music/warm_piano.mp3 --bgm-volume 0.16 \
     --lock shorts/my_short/captions.lock.json \
     --out out/my_short_final.mp4

`.gitignore` blocks *.m4a, *.mp3, *.wav, and *.mp4 so these files never leave
your computer through git.
"""
import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path


def ff_filter_path(p):
    # Escape for ffmpeg filtergraph (works on Windows drive letters and POSIX).
    s = str(Path(p).resolve()).replace("\\", "/")
    return s.replace(":", "\\:").replace("'", "\\'")


def verify_lock_file(lock_path):
    lock_path = Path(lock_path)
    lock = json.loads(lock_path.read_text(encoding="utf-8"))
    ass_rel = lock.get("ass_file") or "captions.ass"
    ass_p = Path(ass_rel)
    if not ass_p.is_absolute():
        ass_p = lock_path.parent / ass_p
    if not ass_p.exists():
        raise SystemExit(f"Locked ASS missing: {ass_p}")
    actual = hashlib.sha256(ass_p.read_bytes()).hexdigest()
    if actual != lock.get("ass_sha256"):
        raise SystemExit(f"Refusing to burn modified captions ({ass_p} does not match its lock hash).")
    return ass_p


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True, help="Rendered video (silent CI concat or local render)")
    ap.add_argument("--audio", help="Local narration WAV or mixed_audio*.m4a")
    ap.add_argument("--bgm", help="Optional local background music track (stays local)")
    ap.add_argument("--bgm-volume", type=float, default=0.18, help="BGM gain relative to narration (default 0.18)")
    ap.add_argument("--ass", help="ASS subtitles to burn in (if omitted with --lock, uses locked ASS)")
    ap.add_argument("--lock", help="Path to captions.lock.json — verifies lock hash and burns its ASS")
    ap.add_argument("--out", required=True, help="Final local MP4 output")
    ap.add_argument("--crf", type=int, default=20)
    ap.add_argument("--preset", default="medium")
    ap.add_argument("--no-shortest", action="store_true", help="Do not pass -shortest to ffmpeg")
    args = ap.parse_args()

    video = Path(args.video)
    if not video.exists():
        raise SystemExit(f"Video not found: {video}")

    ass_file = Path(args.ass) if args.ass else None
    if args.lock:
        locked_ass = verify_lock_file(args.lock)
        if ass_file and ass_file.resolve() != locked_ass.resolve():
            raise SystemExit("Both --ass and --lock given and they point to different files.")
        ass_file = locked_ass

    cmd = ["ffmpeg", "-y", "-loglevel", "warning", "-stats", "-i", str(video)]
    inputs = 1
    a_labels = []
    if args.audio:
        if not Path(args.audio).exists():
            raise SystemExit(f"Audio file not found: {args.audio}")
        cmd += ["-i", str(args.audio)]
        a_labels.append((inputs, 1.0))
        inputs += 1
    if args.bgm:
        if not Path(args.bgm).exists():
            raise SystemExit(f"BGM file not found: {args.bgm}")
        cmd += ["-stream_loop", "-1", "-i", str(args.bgm)]
        a_labels.append((inputs, args.bgm_volume))
        inputs += 1

    fc_parts = []
    v_map = "0:v"
    if ass_file:
        fc_parts.append(f"[0:v]ass=filename='{ff_filter_path(ass_file)}'[vout]")
        v_map = "[vout]"
    for idx, vol in a_labels:
        fc_parts.append(f"[{idx}:a]volume={vol:.3f}[a{idx}]")
    if a_labels:
        lbls = "".join(f"[a{idx}]" for idx, _ in a_labels)
        if len(a_labels) == 1:
            fc_parts.append(f"{lbls}anull[aout]")
        else:
            fc_parts.append(f"{lbls}amix=inputs={len(a_labels)}:duration=first:dropout_transition=2[aout]")

    if fc_parts:
        cmd += ["-filter_complex", ";".join(fc_parts)]
    cmd += ["-map", v_map]
    if a_labels:
        cmd += ["-map", "[aout]"]
    if ass_file:
        cmd += ["-c:v", "libx264", "-preset", args.preset, "-crf", str(args.crf), "-pix_fmt", "yuv420p"]
    else:
        cmd += ["-c:v", "copy"]
    if a_labels:
        cmd += ["-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2"]
    if not args.no_shortest:
        cmd += ["-shortest"]
    cmd += ["-movflags", "+faststart", str(args.out)]
    print("Running:", " ".join(cmd))
    subprocess.run(cmd, check=True)
    out = Path(args.out)
    print(f"Done -> {out} ({out.stat().st_size} bytes). Keep it local; do not commit BGM/audio to git.")


if __name__ == "__main__":
    main()
