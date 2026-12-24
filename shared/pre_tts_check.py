#!/usr/bin/env python3
"""
Pre-TTS Tagalog grammar & everyday-phrasing gate + one-time verbatim RMS-aligned
caption lock for free-lunch-renderer.

Pipeline contract
-----------------
1. BEFORE TTS runs, ONE quick grammar / everyday-Tagalog / natural-pacing pass
   checks and (with --fix or lock) normalizes the script:
     - everyday greeting "Kumusta" (fixes "Kamusta"), simple Tagalog phrasing
       suggestions ("pero" over "subalit/gayunpaman"), punctuation & capitalization
     - natural pacing: splits breath-unfriendly 19+ word cues at conjunctions
     - stutter check (accidental repeated words), quote/bracket balance
2. TTS (via --tts-cmd hook) or an existing voiceover (--wav) is generated.
3. Verbatim RMS-aligned captions are computed ONCE from the actual audio energy
   envelope and written to `captions.lock.json` + `captions.ass` together with a
   `narration.wav` (local TTS output). After locking, text is NEVER paraphrased or
   rewritten: `--verify-lock` fails if script text or ASS captions drift.

Examples
--------
# Run the one grammar/everyday-Tagalog pass and apply safe fixes in place
python3 shared/pre_tts_check.py --script shorts/my_short/script.txt --fix

# Generate TTS per line (example uses edge-tts) and lock verbatim RMS captions
python3 shared/pre_tts_check.py --script shorts/my_short/script.txt --lock \
  --tts-cmd "edge-tts --voice tl-PH-FilipinoFemale --file {textfile} --write-media {out}" \
  --pause 0.22 --ass-out shorts/my_short/captions.ass \
  --lock-out shorts/my_short/captions.lock.json

# Align to an already-recorded narration WAV instead of calling a TTS engine
python3 shared/pre_tts_check.py --script shorts/my_short/script.txt --lock \
  --wav shorts/my_short/narration.wav \
  --lock-out shorts/my_short/captions.lock.json \
  --ass-out shorts/my_short/captions.ass

# Verify the lock (used in render-short.yml before any render/TTS work)
python3 shared/pre_tts_check.py --short-dir shorts/my_short --verify-lock
"""
import argparse
import array
import hashlib
import json
import math
import os
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import wave
from datetime import datetime, timezone
from pathlib import Path

# Everyday-Tagalog connector words used for natural-pacing line splits.
CONNECTORS = [
    " kasi ", " pero ", " dahil ", " habang ", " para ", " at ", " ngunit ", ", ",
]

FORMAL_TO_EVERYDAY = {
    "subalit": "pero",
    "gayunpaman": "pero",
    "ngunit": "pero",
    "samakatuwid": "kaya",
    "kung gayon": "kaya",
    "sa gayo'y": "kaya",
}


# ---------------------------------------------------------------------------
# Script loading & the ONE pre-TTS grammar/everyday-Tagalog pass
# ---------------------------------------------------------------------------
def load_script(path):
    p = Path(path)
    raw = p.read_text(encoding="utf-8")
    if p.suffix.lower() == ".json":
        data = json.loads(raw)
        items = data["lines"] if isinstance(data, dict) else data
        return [str(x["text"] if isinstance(x, dict) else x).strip() for x in items if str(x).strip()]
    lines = [ln.strip() for ln in raw.splitlines() if ln.strip() and not ln.lstrip().startswith("#")]
    # Convenience: if a paragraph was pasted as a single very long line, split
    # at sentence-ending punctuation before pacing checks run.
    if len(lines) == 1 and len(lines[0].split()) > 18 and re.search(r"[.?!]\s+", lines[0]):
        lines = [s.strip() for s in re.split(r"(?<=[.?!])\s+", lines[0]) if s.strip()]
    return lines


def write_script(path, lines):
    Path(path).write_text("\n".join(lines) + "\n", encoding="utf-8")


def script_hash(lines):
    return hashlib.sha256("\n".join(lines).encode("utf-8")).hexdigest()


def _cap_first(s):
    for i, ch in enumerate(s):
        if ch.isalpha():
            return s[:i] + ch.upper() + s[i + 1:]
    return s


def normalize_lines(lines):
    """Deterministic, idempotent pre-TTS fixes. Never touches wording after lock."""
    out = []
    for raw in lines:
        s = re.sub(r"\s+", " ", raw).strip()
        s = re.sub(r"\bKamusta\b", "Kumusta", s)
        s = re.sub(r"\bkamusta\b", "kumusta", s)
        s = _cap_first(s)
        # Ensure readable pause punctuation at the end of each cue.
        if not re.search(r"[.?!…][\"']?$", s):
            s = s.rstrip(",") + "."
        # Natural pacing: split cues that exceed one comfortable breath (~18 words).
        while len(s.split()) > 18:
            words = s.split()
            best_cut = None
            # Find connector or comma closest to word 11 (range 5..14).
            target = 11
            best_score = 10**9
            for c in CONNECTORS:
                pos = 0
                while True:
                    idx = s.lower().find(c, pos)
                    if idx < 0:
                        break
                    wpos = len(s[:idx].split())
                    cut_idx = idx + len(c)
                    if c != ", ":
                        cut_idx = idx  # split right before connector (keeps connector with next phrase)
                    if 5 <= wpos <= 14:
                        score = abs(wpos - target)
                        if score < best_score:
                            best_score = score
                            best_cut = cut_idx
                    pos = idx + len(c)
            if best_cut is None:
                # Hard fallback at word 16 if no connector exists.
                acc = 0
                best_cut = len(" ".join(words[:11]))
                del acc
            left = s[:best_cut].strip().rstrip(",")
            right = _cap_first(s[best_cut:].strip().lstrip(", ").strip())
            if not left:
                break
            if not re.search(r"[.?!]$", left):
                left += "."
            s = left + "\n" + right
            out.extend(s.split("\n")[:-1])
            s = s.split("\n")[-1]
        out.append(s)
    return out


def check_tagalog(lines):
    issues = []
    if not lines:
        issues.append({"line": 0, "level": "error", "code": "empty_script", "msg": "Script has no spoken lines."})
        return issues
    for n, raw in enumerate(lines, 1):
        s = raw.strip()
        words = s.split()
        nw = len(words)
        if nw == 0:
            issues.append({"line": n, "level": "error", "code": "empty_line", "msg": "Blank spoken cue."})
            continue
        if re.search(r"\b[Kk]amusta\b", s):
            issues.append({"line": n, "level": "warning", "code": "greeting_kumusta",
                           "msg": "Use everyday greeting 'Kumusta' (fixed automatically in --fix / lock pass)."})
        for m in re.finditer(r"\b([A-Za-zÀ-ÿ]{2,})\s+\1\b", s, re.I):
            issues.append({"line": n, "level": "warning", "code": "double_word",
                           "msg": f"Repeated word '{m.group(1)} {m.group(1)}' — check for stutter/typo."})
        if s.count('"') % 2 != 0 or s.count("(") != s.count(")"):
            issues.append({"line": n, "level": "error", "code": "unbalanced_brackets",
                           "msg": "Unbalanced double quotes or parentheses."})
        if nw > 18:
            issues.append({"line": n, "level": "warning", "code": "pacing_words",
                           "msg": f"{nw} words in one cue — split for a natural breath pause (fixed by --fix)."})
        est_sec = nw / 155.0 * 60.0
        if est_sec > 5.5:
            issues.append({"line": n, "level": "warning", "code": "pacing_seconds",
                           "msg": f"Estimated ~{est_sec:.1f}s spoken at 155 wpm — aim for 1-5s phrases."})
        if not re.search(r"[.?!…][\"']?$", s):
            issues.append({"line": n, "level": "warning", "code": "punctuation",
                           "msg": "Missing ending punctuation (. ? !) for natural TTS intonation."})
        if nw >= 2 and s[0].islower():
            issues.append({"line": n, "level": "suggestion", "code": "capitalization",
                           "msg": "Start cue with a capital letter."})
        low = s.lower()
        for formal, casual in FORMAL_TO_EVERYDAY.items():
            if re.search(r"\b" + re.escape(formal) + r"\b", low):
                issues.append({"line": n, "level": "suggestion", "code": "everyday_phrasing",
                               "msg": f"'{formal}' is bookish; everyday Tagalog often prefers '{casual}' (optional)."})
    return issues


def print_issues(lines, issues):
    counts = {"error": 0, "warning": 0, "suggestion": 0}
    for it in issues:
        counts[it["level"]] += 1
        tag = it["level"].upper()
        print(f"[{tag:10s}] L{it['line']} {it['code']}: {it['msg']}")
    print(f"Pre-TTS pass summary: {len(lines)} cue(s), {counts['error']} error(s), "
          f"{counts['warning']} warning(s), {counts['suggestion']} suggestion(s).")
    return counts["error"]


# ---------------------------------------------------------------------------
# WAV + RMS envelope helpers (pure Python stdlib)
# ---------------------------------------------------------------------------
SR = 22050


def to_pcm_wav(src, sr=SR):
    src = Path(src)
    fd, name = tempfile.mkstemp(suffix=".wav")
    os.close(fd)
    tmp = Path(name)
    try:
        r = subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src),
             "-vn", "-ac", "1", "-ar", str(sr), "-sample_fmt", "s16", str(tmp)],
            capture_output=True, text=True,
        )
        if r.returncode != 0:
            raise RuntimeError(f"ffmpeg audio conversion failed for {src}: {r.stderr[:300]}")
        return tmp
    except Exception:
        tmp.unlink(missing_ok=True)
        raise


def read_pcm_mono(path):
    with wave.open(str(path), "rb") as wf:
        ch, width, sr, n = wf.getnchannels(), wf.getsampwidth(), wf.getframerate(), wf.getnframes()
        raw = wf.readframes(n)
    if width != 2:
        raise RuntimeError("Expected 16-bit PCM WAV after conversion")
    arr = array.array("h")
    arr.frombytes(raw)
    if ch != 1:
        arr = array.array("h", (arr[i] for i in range(0, len(arr), ch)))
    return arr, sr


def write_pcm_mono(path, samples, sr=SR):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    arr = array.array("h", samples)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(arr.tobytes())


def rms_envelope(samples, sr=SR, step_ms=10):
    win = max(1, int(sr * step_ms / 1000))
    out = []
    for i in range(0, len(samples), win):
        chunk = samples[i:i + win]
        if not chunk:
            break
        sq = sum(v * v for v in chunk)
        out.append(math.sqrt(sq / len(chunk)))
    return out, step_ms / 1000.0


def active_regions(samples, sr=SR, rel_thresh=0.07, min_gap=0.14, min_dur=0.07):
    env, dt = rms_envelope(samples, sr)
    if not env:
        return [], 0.0
    peak = max(env)
    noise = sorted(env)[len(env) // 5]  # 20th percentile ~ background floor
    thresh = max(peak * rel_thresh, noise * 2.5, 60.0)
    regions = []
    cur = None
    for i, v in enumerate(env):
        if v >= thresh:
            if cur is None:
                cur = [i * dt, (i + 1) * dt]
            else:
                cur[1] = (i + 1) * dt
    # Rebuild with gap merging
    segs = []
    for i, v in enumerate(env):
        if v >= thresh:
            if segs and i * dt - segs[-1][1] <= min_gap:
                segs[-1][1] = (i + 1) * dt
            else:
                segs.append([i * dt, (i + 1) * dt])
    del regions
    segs = [s for s in segs if s[1] - s[0] >= min_dur]
    return segs, thresh


# ---------------------------------------------------------------------------
# Verbatim ASS + lock serialization
# ---------------------------------------------------------------------------
def _ass_time(t):
    t = max(0.0, t)
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def wrap_ass(text, width=32):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > width:
            lines.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    if cur:
        lines.append(cur)
    if len(lines) > 2:
        # Rebalance into 2 balanced lines; word sequence never changes.
        total = len(words)
        best_i = max(1, min(total - 1, total // 2))
        best_diff = 10**9
        for i in range(max(1, total // 3), min(total - 1, 2 * total // 3) + 1):
            a, b = " ".join(words[:i]), " ".join(words[i:])
            d = abs(len(a) - len(b))
            if d < best_diff:
                best_diff, best_i = d, i
        lines = [" ".join(words[:best_i]), " ".join(words[best_i:])]
    return "\\N".join(x.replace("{", "(").replace("}", ")") for x in lines)


def build_ass(segments):
    header = """[Script Info]
Title: Locked verbatim captions (pre_tts_check.py)
ScriptType: v4.00+
PlayResX: 540
PlayResY: 960
ScaledBorderAndShadow: yes
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Lock,DejaVu Sans,34,&H00FFFFFF,&H0090E5FF,&H00261724,&H80000000,-1,0,0,0,100,100,0,0,1,4,1.2,2,32,32,250,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    rows = [
        f"Dialogue: 0,{_ass_time(s['start'])},{_ass_time(s['end'])},Lock,,0,0,0,,{wrap_ass(s['text'])}"
        for s in segments
    ]
    return header + "\n".join(rows) + "\n"


# ---------------------------------------------------------------------------
# Alignment from audio energy (RMS) with verbatim locked text
# ---------------------------------------------------------------------------
def align_wav_to_lines(samples, sr, lines):
    """Map N verbatim lines onto N speech regions (or energy-weighted pause cuts)."""
    segs, thresh = active_regions(samples, sr)
    total_dur = len(samples) / sr
    n = len(lines)
    out = []
    if len(segs) == n:
        for i, (a, b) in enumerate(segs):
            out.append({"index": i, "text": lines[i], "start": round(a, 3), "end": round(max(a + 0.05, b + 0.04), 3)})
        return out, len(segs)

    # Fallback: find RMS valley points near character-weight targets.
    env, dt = rms_envelope(samples, sr)
    weights = [max(1, len(ln)) for ln in lines]
    wsum = sum(weights)
    # Global active bounds
    first_a = segs[0][0] if segs else 0.0
    last_b = segs[-1][1] if segs else total_dur
    span = max(0.1, last_b - first_a)
    cuts = [first_a]
    acc = 0.0
    for w in weights[:-1]:
        acc += w / wsum
        target = first_a + acc * span
        # Search +-0.35s window for the lowest-RMS frame (a natural pause).
        lo = max(0, int((target - 0.35) / dt))
        hi = min(len(env) - 1, int((target + 0.35) / dt))
        best_i = min(range(lo, hi + 1), key=lambda k: env[k]) if hi >= lo else int(target / dt)
        cut = max(cuts[-1] + 0.05, best_i * dt)
        cuts.append(min(cut, total_dur - 0.05))
    cuts.append(total_dur)
    for i in range(n):
        a, b = cuts[i], cuts[i + 1]
        out.append({"index": i, "text": lines[i], "start": round(a, 3), "end": round(max(a + 0.05, b - 0.01), 3)})
    return out, len(segs)


def _shq(s):
    s = str(s)
    if os.name == "nt":
        return '"' + s.replace('"', '\"') + '"'
    return shlex.quote(s)


def run_tts_segments(lines, tts_cmd, pause=0.2):
    """Run external TTS per verbatim line, trim silence via RMS, concat narration."""
    master = array.array("h")
    segments = []
    cursor = 0.0
    silence_len = int(pause * SR)
    tmpdir = Path(tempfile.mkdtemp(prefix="flr_tts_"))
    try:
        for i, text in enumerate(lines):
            tf = tmpdir / f"line_{i:04d}.txt"
            tf.write_text(text, encoding="utf-8")
            raw_out = tmpdir / f"line_{i:04d}_raw"
            cmd = tts_cmd.format(
                textfile=_shq(tf),
                out=_shq(raw_out),
                text=_shq(text),
                dir=_shq(tmpdir),
            )
            print(f"[TTS {i + 1}/{len(lines)}] {text}", flush=True)
            subprocess.run(cmd, shell=True, check=True)
            # Find produced file (edge-tts writes exact path; allow added .mp3/.wav suffix).
            produced = raw_out if raw_out.exists() else None
            if produced is None:
                cands = sorted(tmpdir.glob(f"line_{i:04d}_raw*"))
                if not cands:
                    raise RuntimeError(f"TTS command produced no file for '{raw_out}'")
                produced = cands[0]
            pcm_path = to_pcm_wav(produced, SR)
            samples, sr = read_pcm_mono(pcm_path)
            pcm_path.unlink(missing_ok=True)
            segs, _ = active_regions(samples, sr, rel_thresh=0.06, min_gap=0.12, min_dur=0.03)
            if segs:
                a = max(0.0, segs[0][0] - 0.03)
                b = min(len(samples) / sr, segs[-1][1] + 0.06)
            else:
                a, b = 0.0, len(samples) / sr
            ia, ib = int(a * SR), int(b * SR)
            speech = samples[ia:ib]
            start_t = cursor
            master.extend(speech)
            master.extend([0] * silence_len)
            end_t = cursor + len(speech) / SR
            cursor = end_t + pause
            segments.append({"index": i, "text": text, "start": round(start_t, 3), "end": round(max(start_t + 0.05, end_t), 3)})
        narration_path = tmpdir.parent / "narration_combined.wav"
        write_pcm_mono(narration_path, master, SR)
        return master, SR, segments, narration_path
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


# ---------------------------------------------------------------------------
# Commands
# ---------------------------------------------------------------------------
def do_verify_lock(short_dir):
    d = Path(short_dir)
    lock_file = d / "captions.lock.json"
    script_file = d / "script.txt"
    if not lock_file.exists():
        if script_file.exists():
            print(f"ERROR: {script_file} exists but captions are NOT locked. Run pre_tts_check.py --lock before TTS/render.")
            return 2
        print(f"OK: {d} has no script.txt or caption lock (captions baked in HTML) — pre-TTS gate not applicable.")
        return 0
    lock = json.loads(lock_file.read_text(encoding="utf-8"))
    lines = [s["text"] for s in lock["segments"]]
    if script_hash(lines) != lock.get("script_sha256"):
        print("ERROR: locked caption text hash mismatch inside captions.lock.json")
        return 2
    if script_file.exists():
        disk_lines = load_script(script_file)
        if script_hash(disk_lines) != lock["script_sha256"]:
            print("ERROR: script.txt changed after caption lock! Re-run pre-TTS review and explicitly unlock/relock.")
            return 2
    if lock.get("ass_file"):
        ap_ = Path(lock["ass_file"])
        ass_path = ap_ if ap_.is_absolute() else (lock_file.parent / ap_)
    else:
        ass_path = lock_file.parent / "captions.ass"
    if not ass_path.exists():
        print(f"ERROR: locked {ass_path} is missing.")
        return 2
    actual_ass = hashlib.sha256(ass_path.read_bytes()).hexdigest()
    if actual_ass != lock.get("ass_sha256"):
        print(f"ERROR: {ass_path} was edited after caption lock. Captions must stay verbatim.")
        return 2
    prev_end = -1.0
    for s in lock["segments"]:
        if not (s["end"] > s["start"] and s["start"] >= prev_end - 0.001):
            print("ERROR: invalid or overlapping caption timings in lock.")
            return 2
        prev_end = s["end"]
    print(f"OK: locked verbatim captions verified ({len(lines)} cues, hash {lock['script_sha256'][:12]}…).")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--script", help="Path to script.txt (one spoken caption line per line)")
    ap.add_argument("--short-dir", help="Short folder containing script.txt / captions.lock.json")
    ap.add_argument("--fix", action="store_true", help="Apply safe Tagalog/pacing fixes in place BEFORE TTS")
    ap.add_argument("--lock", action="store_true", help="Run one pre-TTS pass, generate/prepare audio, and lock verbatim RMS captions once")
    ap.add_argument("--relock", action="store_true", help="Explicitly allow re-locking an existing caption lock (never automatic)")
    ap.add_argument("--tts-cmd", help="Shell TTS template with {textfile}, {out}, or {text} placeholders")
    ap.add_argument("--wav", help="Existing voiceover/narration audio file to RMS-align instead of running TTS")
    ap.add_argument("--pause", type=float, default=0.2, help="Silence gap (seconds) between TTS lines (default 0.2)")
    ap.add_argument("--lock-out", help="Path for captions.lock.json (default alongside script)")
    ap.add_argument("--ass-out", help="Path for locked captions.ass (default alongside script)")
    ap.add_argument("--narration-out", help="Where to save TTS-generated narration.wav (default alongside script)")
    ap.add_argument("--verify-lock", action="store_true", help="Verify caption lock integrity and exit nonzero on drift")
    args = ap.parse_args()

    short_dir = Path(args.short_dir) if args.short_dir else None
    script_path = Path(args.script) if args.script else (short_dir / "script.txt" if short_dir else None)

    if args.verify_lock:
        sd = short_dir or (script_path.parent if script_path else None)
        if not sd:
            print("ERROR: --verify-lock needs --short-dir or --script")
            return 2
        return do_verify_lock(sd)

    if not script_path or not script_path.exists():
        if short_dir and not script_path.exists():
            print(f"OK: no {script_path} yet — nothing to pre-check before TTS.")
            return 0
        print(f"ERROR: script not found: {script_path}")
        return 2

    raw_lines = load_script(script_path)
    lock_out = Path(args.lock_out) if args.lock_out else (short_dir / "captions.lock.json" if short_dir else script_path.with_name("captions.lock.json"))
    ass_out = Path(args.ass_out) if args.ass_out else (short_dir / "captions.ass" if short_dir else script_path.with_name("captions.ass"))

    if lock_out.exists() and not args.relock:
        # Idempotent if identical verbatim script; hard stop if drifted or re-lock attempted.
        existing = json.loads(lock_out.read_text(encoding="utf-8"))
        norm = normalize_lines(raw_lines)
        if args.lock and norm == [s["text"] for s in existing["segments"]]:
            print("Caption lock already exists with identical verbatim script — keeping existing lock (no rewrite).")
            return do_verify_lock(lock_out.parent)
        print("ERROR: captions.lock.json already exists. Locked captions are written ONCE; use --relock only after explicit review.")
        return 2

    # ---- THE ONE PRE-TTS PASS (always before any TTS call) ----
    print("Running single pre-TTS grammar / everyday-Tagalog / natural-pacing pass…")
    if args.fix or args.lock:
        fixed = normalize_lines(raw_lines)
        if fixed != raw_lines:
            write_script(script_path, fixed)
            print(f"Applied safe pre-TTS fixes and wrote normalized script to {script_path} (verbatim source for TTS).")
        raw_lines = fixed
    issues = check_tagalog(raw_lines)
    errors = print_issues(raw_lines, issues)
    report = {"at": datetime.now(timezone.utc).isoformat(), "script": str(script_path), "lines": raw_lines, "issues": issues}
    (script_path.parent / "pre_tts_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if errors:
        print("Pre-TTS gate FAILED: fix the error(s) above before generating TTS.")
        return 1
    if args.fix and not args.lock:
        print("Pre-TTS fixes applied. Ready for TTS.")
        return 0
    if not args.lock:
        print("Pre-TTS gate PASSED. Re-run with --lock to generate TTS and lock verbatim RMS-aligned captions.")
        return 0

    # ---- LOCK STAGE: TTS or existing WAV -> RMS-aligned verbatim captions ----
    if not args.tts_cmd and not args.wav:
        print("ERROR: --lock requires --tts-cmd (generate TTS now) or --wav (align existing voiceover) so captions are genuinely RMS-aligned.")
        return 2

    if args.tts_cmd:
        samples, sr, segments, combined_wav = run_tts_segments(raw_lines, args.tts_cmd, args.pause)
        narr_out = Path(args.narration_out) if args.narration_out else (short_dir / "narration.wav" if short_dir else script_path.with_name("narration.wav"))
        shutil.move(str(combined_wav), str(narr_out))
        print(f"Wrote local TTS narration track: {narr_out} ({narr_out.stat().st_size} bytes, gitignored)")
        source = {"mode": "tts-cmd", "engine_cmd": args.tts_cmd.split(" --")[0]}
    else:
        pcm = to_pcm_wav(args.wav, SR)
        try:
            samples, sr = read_pcm_mono(pcm)
        finally:
            pcm.unlink(missing_ok=True)
        segments, regions = align_wav_to_lines(samples, sr, raw_lines)
        print(f"Aligned {len(segments)} verbatim cue(s) to {regions} detected speech region(s) via RMS envelope.")
        source = {"mode": "existing-wav", "wav": str(args.wav)}

    # Guarantee verbatim fidelity: concatenated words match script 1:1.
    if [w for s in segments for w in s["text"].split()] != [w for ln in raw_lines for w in ln.split()]:
        print("ERROR: internal verbatim guarantee violated — refusing to write lock.")
        return 2

    ass_text = build_ass(segments)
    ass_out.parent.mkdir(parents=True, exist_ok=True)
    ass_out.write_text(ass_text, encoding="utf-8", newline="\n")
    lock = {
        "version": 1,
        "locked": True,
        "locked_at": datetime.now(timezone.utc).isoformat(),
        "script_sha256": script_hash(raw_lines),
        "ass_sha256": hashlib.sha256(ass_out.read_bytes()).hexdigest(),
        "ass_file": ass_out.name if ass_out.resolve().parent == lock_out.resolve().parent else str(ass_out),
        "duration_sec": round(len(samples) / sr, 3),
        "source": source,
        "segments": segments,
    }
    lock_out.write_text(json.dumps(lock, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"LOCKED verbatim RMS-aligned captions ONCE -> {lock_out} and {ass_out}")
    print(f"Script SHA-256: {lock['script_sha256']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
