# Starter short (`next_short`)

- `film.js` — Section 9 film code. Demonstrates `makeSet`, `applyLightingPreset`,
  `mangJose`, and `attachAccessories`. Also inherits all 6 houses (`layer: 'exterior'`
  or `'interior'`), `barangay`, 12 outdoor facilities, `walkTo`, `facilityCam`, and
  the `Rick Version` / `Ton Version` selector from the base kit.
- `next_short.html` — generated file. Regenerate after editing `film.js` (or after
  editing `shared/kit/cartoon_kit_v14.html`) by running:

  ```bash
  python3 shared/build_shorts.py
  ```

- `short.json` — default `total_frames`, `fps`, `width`, `height`, `chunks`, and
  `output_name` used by `render-short.yml` (all overridable from the Actions form).

## Optional external narration + pre-TTS lock

If you add `shorts/next_short/script.txt` (one spoken caption line per line), CI's
pre-TTS gate requires it to be locked before rendering:

```bash
cp shared/examples/script.example.txt shorts/next_short/script.txt
# Review / fix grammar & pacing, then run TTS + lock verbatim RMS-aligned captions once:
python3 shared/pre_tts_check.py --short-dir shorts/next_short --lock \
  --tts-cmd "edge-tts --voice tl-PH-FilipinoMale --file {textfile} --write-media {out}"
```

Stitch the resulting `narration.wav` (and optional local BGM) onto the rendered MP4
locally with `shared/stitch_local.py`. Remember `shorts/next_short` does NOT have
`script.txt` committed by default, so it renders out of the box immediately.
