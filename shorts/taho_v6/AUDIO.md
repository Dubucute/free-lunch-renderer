# Taho sa Umaga (`taho_v6`) — local audio stitching

`taho_v6.html` is the original self-contained v6 film (its own story, scenes, and
rig code). It loads `../../shared/vendor/three.module.js` and renders with the
unified `shared/render_chunk.py` and `.github/workflows/render-short.yml`.

`short.json` has `"captions": "captions.ass"`, so the **CI `stitch` job automatically
burns `captions.ass`** into the final `taho_sa_umaga_30fps.mp4` artifact (matching the
original legacy workflow). Only audio was removed from CI.

## Copyrighted BGM / voice mix — never committed

Put your local voice+BGM mix in this folder named `mixed_audio.m4a` (or
`mixed_audio_*.m4a`). `.gitignore` blocks `*.m4a`, `*.mp3`, `*.wav` and `*.mp4` so
nothing copyrighted is pushed to the public repo.

## Stitch locally after downloading the CI MP4 artifact

Because CI already burned the captions, just copy the audio in (`-c:v copy` — fast,
no quality loss):

```bash
python3 shared/stitch_local.py \
  --video taho_sa_umaga_30fps.mp4 \
  --audio shorts/taho_v6/mixed_audio.m4a \
  --out taho_sa_umaga_final.mp4
```

If you render frames locally without burned captions and want to burn the ASS
yourself, add `--ass shorts/taho_v6/captions.ass` to the same command.

## Re-recording narration?

Run the pre-TTS checklist and lock verbatim RMS-aligned captions BEFORE generating
TTS (see root `README.md` section 5). Once `captions.lock.json` exists, `script.txt`
and `captions.ass` cannot silently drift — `--verify-lock` (and CI `setup`) enforces it.
