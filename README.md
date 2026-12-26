# FREE LUNCH — Consolidated Cartoon Renderer Monorepo

One repo, one Three.js copy, one patched v14/v15 cartoon kit, one reusable frame
capture script, one GitHub Actions workflow for **all** shorts.

## Layout

```text
free-lunch-renderer/
├── shared/
│   ├── vendor/three.module.js          # Single Three.js copy used by every short
│   ├── vendor/THREE_LICENSE
│   ├── kit/
│   │   ├── cartoon_kit_v15.html        # Master base kit (Rick/Kaya Pala/Mashaket + houses + helpers)
│   │   └── V15_CHARACTER_TEMPLATE.md   # v15 character template spec / outline
│   ├── render_chunk.py                 # Deterministic CDP frame capture -> MP4 chunk
│   ├── build_shorts.py                 # Rebuilds derived shorts from base kit + film.js
│   ├── resolve_short.py                # Resolves inputs + short.json -> chunk matrix
│   ├── pre_tts_check.py                # Pre-TTS Tagalog pass + verbatim RMS caption lock
│   ├── stitch_local.py                 # Local ffmpeg BGM/mixed_audio stitch (never in CI)
│   └── examples/script.example.txt
├── shorts/
│   ├── simbang_gabi/                   # simbang_gabi.html, film.js, short.json
│   ├── matanda_simbahan/               # matanda_simbahan.html, film.js, short.json
│   ├── taho_v6/                        # taho_v6.html (standalone v6 engine), captions.ass, short.json
│   └── next_short/                     # Starter short for your next film
├── .github/workflows/
│   └── render-short.yml                # THE ONLY render workflow
├── tools/
│   └── flr.py                          # CLI: encrypted PAT -> upload -> render -> download
└── code/                               # Legacy Remotion experiment (reference only, not used by render-short.yml)
```

## 1. Run a render on GitHub Actions (works from phone or PC)

1. Push this repo (public repos get free GitHub-hosted runners).
2. Open **Actions → Render Short (Universal Chunk Renderer) → Run workflow**.
3. Inputs:
   | Input | Meaning | Default |
   |---|---|---|
   | `short_dir` | Folder under `shorts/` (`simbang_gabi`, `matanda_simbahan`, `taho_v6`, `next_short`, or your new short) | `simbang_gabi` |
   | `html_file` | HTML filename inside that folder | blank → `short.json` |
   | `total_frames` | Total frame count (`0` = use `short.json`) | `0` → 2824 for simbang, 10692 for matanda, 2480 for taho |
   | `chunks` | Parallel runners (`1`–`64`; `0` = `short.json`) | `16` (`next_short` defaults to `4`) |
   | `output_name` | Final `.mp4` filename | from `short.json` |
   | `version` | Character style: **`Rick Version`** or **`Ton Version`** | `Rick Version` |
4. Download the **`...-mp4`** artifact at the bottom of the run. That MP4 is **video-only**
   (or video + burned `captions.ass` when `short.json` lists `captions`). Stitch your
   copyrighted BGM or `mixed_audio_*.m4a` **locally** (see section 5).

### How the workflow stays reliable

- **Concurrency keyed to `short_dir`:** starting a new run for the same `short_dir`
  automatically cancels an older superseded run. Different shorts never cancel each other.
- **`setup` job:** verifies caption locks (`pre_tts_check.py --verify-lock`) and builds the
  exact chunk matrix from `total_frames` and `chunks` (empty trailing chunks are omitted).
- **`render` job:**
  - `timeout-minutes: 15` hard cap per chunk runner, `fail-fast: false` so a failing chunk
    never cancels sibling chunks.
  - Automatic retry (up to **3 attempts**) with an inner `timeout` watchdog of **270 s**
    per attempt plus per-CDP-command timeouts inside `render_chunk.py`. A frozen Chromium
    process is killed and a fresh one launched on the next attempt.
  - Every completed chunk MP4 is uploaded immediately as its own artifact (`chunk-0`, …).
- **`stitch` job:** runs when chunks succeed, concatenates MP4s in numeric order with
  `ffmpeg -f concat -safe 0 -c copy` (closed GOP keyframe-aligned chunks, re-encodes only
  if burning `captions.ass`), verifies with `ffprobe`, and uploads one MP4 artifact.

## 2. Character preference: Rick Version vs Ton Version

Every short derived from `shared/kit/cartoon_kit_v15.html` has a **Character** dropdown
in the top-right corner:

- **Rick Version** — the original v14 cartoon kit proportions and look (default).
- **Ton Version** — inspired by Ton Animation's Pinoy boarding-house cartoon look
  (reference: *Boarding House Experience Part 2 | Pinoy Animation*): fuller rounded
  heads, slightly wider body, thicker/tapered limbs and fuller hands, warm soft cel tint,
  and deterministic idle breathing + natural blinking every 3.7 s.

Ways to select it:
- Browser UI dropdown (persisted in `localStorage['flr_char_version']`).
- URL query: `shorts/simbang_gabi/simbang_gabi.html?version=Ton%20Version`.
- JS: `window.setCharacterVersion('Ton Version')` or `window.getCharacterVersion()`.
- Capture CLI: `python3 shared/render_chunk.py ... --version "Ton Version"` (locks the
  preference before page scripts run via `window.__LOCKED_CHAR_VERSION__`).
- GitHub Actions `version` dropdown.

## 3. Baked base-kit patches & helpers

Baked once into `shared/kit/cartoon_kit_v15.html` (inherited by derived shorts):
- Natural downward elbow IK (`fb = 1 / -1`); relaxed resting poses (`think` no longer
  touches the chin like a microphone, plus `rest` pose).
- `hairFront2` styles: `youth_messy`, `elder_receding`, `priest_comb`, `curly`, `ponytail`.
- Clean `hopeful` expression (`happy` eyes + smile — no blue teardrops).
- Ready-made cast looks in `Parts.LOOKS`: `mangJose`, `alingRosa`, `lolaNena`,
  `estudyante`, `mayor`, `guro`, `tindero`, `mayaman`, `ana`, `ben`, `miguel`, `tatay`,
  `padre`, `cora`, `dan`.
- Lighting presets with PointLight budgets (no blown-out walls behind characters):
  `applyLightingPreset(sc, 'night_warm_church' | 'rain_moody' | 'day_plaza')` and
  `tunePointLights(sc, cap, dist, totalCap)`. Also added to `applyMood` presets.
- `edisonString(sc, { from, to, sag, count, bulbCol, glow })` — sagging wire, brass
  sockets, warm bulbs and soft glow sprites (no PointLight stacking).
- `weatheredStoneMat(hex)`, `adobeWallMat(hex)`, `weatheredBox(w,h,d,mat,x,y,z)` —
  deterministic seeded textures (no `Math.random()`).
- `attachAccessories(actor, { necklace:'cross', cordColor, glasses:true, stole:'#f4ead6',
  satchel:'#8c5a32' })` and `detachAccessories(actor)`. Necklace cord (lace) + brass
  bail ring + cross, glasses, stole, and satchel strap/pouch are parented to each rig's
  `hips`/`head`, so they follow walk/sit/lie and view changes and **never float**.

## 4. Houses, facilities, and navigation (from `build/` house modules)

The v15 house/facility modules built earlier in `build/` (`sets_v15.js` +
`houses_lib.js`, `houses_facilities.js`, `houses_exteriors.js`, `houses_interiors.js`,
`houses_nav.js`) are embedded directly into `shared/kit/cartoon_kit_v15.html` and
every derived short (`simbang_gabi`, `matanda_simbahan`, `next_short`).

- **`makeSet(kind, opts)`** supports:
  - Original 9 upgraded v15 sets: `simbahan`, `simbahanLabas`, `hospital`, `palengke`,
    `kitchen`, `bedroom`, `classroom`, `street` (`mood:'rainyNight'` for wet night rain),
    `park`.
  - **6 houses**: `bahayKubo`, `bahayNaBato`, `modernBahay`, `bungalow`, `townhouse`,
    `resthouse` (`window.HOUSE_KINDS`).
    - `makeSet('bahayKubo')` → exterior layer (gate/approach path, openable front door).
    - `makeSet('bahayKubo', { layer: 'interior' })` → multi-room interior / loft.
  - **`barangay`**: covered court, stage, banners, flags, barangay hall, sari-sari,
    tricycle terminal, playground/basketball options.
- **Facilities**: `makeSet('bungalow', { facilities: 'all' })` or specific IDs from
  `window.FACILITY_KINDS` (12 outdoor IDs: `gate, carport, tricycle, sariSari,
  basketball, playground, sampayan, poso, bbq, lamp, garden, bench`), arrays of custom
  `{id, x, z, ry}` objects, `{id:[x,z]}` maps, or `false`. Indoor extras via
  `opts.facilities` on interiors: `videoke, fan, waterDispenser, plants, altar`.
  Curated non-overlapping defaults spawn automatically.
- **Navigation**: every house exposes `sc.userData.entry`, `doors`, `routes`
  (`approach`, `enter`, interior routes like `toSala`, `toLoft`), `cams`, `anchors`,
  `seats`, and `surfaces` (with exact root `pos`, `surface` height and `ry`).

```js
// Walking in through the gate, to the front door, then inside to the sala:
const ext = makeSet('bahayNaBato');
const int = makeSet('bahayNaBato', { layer: 'interior' });
const a = addActor(ext, 'mangJose', 0, 0);
// Phase 1 (t = 0..5s) on exterior:
walkTo(a, ext.userData.routes.approach, t, { speed: 1.5 });
// Phase 2 (t = 5..12s) on interior after swapping active scene:
const b = addActor(int, 'mangJose', 0, 0); // or reuse actor root across scenes
walkTo(b, int.userData.routes.toSala, t - 5, { speed: 1.4 });
// Bed lying pose uses surface metadata:
const sp = int.userData.surfaces.mezzanineBed; // key names vary per house
a.root.position.set(...sp.pos); a.root.rotation.y = sp.ry || 0;
a.play({ pose: 'lie', view: sp.view || 'side', surface: sp.surface, dir: sp.dir || 1, t });

facilityCam(ext, 'tricycle');       // camera preset aimed at a placed facility
auditHouseNav('bahayKubo');         // [] when doors, corridors, furniture & facilities pass
```

`taho_v6.html` is a self-contained legacy v6 engine (kept so its exact original story
stays intact); it uses `shared/vendor/three.module.js` and the same `render_chunk.py`
and `render-short.yml` pipeline. It does not run v14 `makeSet`.

## 5. Pre-TTS checklist & one-time verbatim caption lock

Use this whenever you generate narration TTS for a short with an external script.

1. Write `shorts/<name>/script.txt` — **one spoken caption line per line** (put
   comments on lines starting with `#`). See `shared/examples/script.example.txt`.
2. Run the **pre-TTS grammar / everyday-Tagalog / natural-pacing pass before TTS**:
   - normalizes `Kamusta` → `Kumusta`, adds terminal pause punctuation, capitalizes;
   - flags repeated-word stutters and unbalanced quotes/parens (errors block lock);
   - flags bookish phrasing (`subalit`, `gayunpaman` → everyday `pero`, optional);
   - splits breath-unfriendly 19+ word lines at natural connectors (`kasi`, `pero`,
     `dahil`, commas) so pacing stays natural.
3. Generate TTS and lock captions **once**. Captions are **verbatim** (word-for-word
   identical to the locked script) and **RMS-aligned** to actual audio energy:

```bash
# Example with edge-tts (pip install edge-tts) — {textfile} avoids shell quoting issues:
python3 shared/pre_tts_check.py --short-dir shorts/my_short --lock \
  --tts-cmd "edge-tts --voice tl-PH-FilipinoFemale --file {textfile} --write-media {out}" \
  --pause 0.20
```

Outputs (all local except `captions.lock.json` / `captions.ass` which you may commit):
- `shorts/my_short/narration.wav` — local TTS track (gitignored via `*.wav`).
- `shorts/my_short/captions.lock.json` — verbatim segments, start/end times,
  script SHA-256 and ASS SHA-256, timestamp.
- `shorts/my_short/captions.ass` — styled ASS captions matching the lock hash.

Already have a recorded voiceover? Lock captions against it instead:
`python3 shared/pre_tts_check.py --short-dir shorts/my_short --lock --wav path/to/voiceover.m4a`

**Lock rules:**
- Once locked, neither TTS nor caption alignment rewrites text.
- `--verify-lock` (run automatically by `render-short.yml` in `setup` before any render)
  fails if `script.txt` or `captions.ass` was edited after locking, or if a
  `script.txt` exists with no lock.
- Re-running `--lock` on the exact same script is a no-op (does not regenerate or
  rewrite). Changing wording requires a fresh review and explicit `--relock`.

### Local stitching of copyrighted BGM / `mixed_audio_*.m4a`

`.gitignore` blocks `*.m4a`, `mixed_audio*.m4a`, `*.mp3`, `*.wav`, and `*.mp4`.
Never commit copyrighted music mixes to the public repo; `render-short.yml` never
references them. Stitch locally with ffmpeg via `shared/stitch_local.py`:

```bash
# Taho from CI already has captions.ass burned in — just add your local mix:
python3 shared/stitch_local.py \
  --video taho_sa_umaga_30fps.mp4 \
  --audio shorts/taho_v6/mixed_audio.m4a \
  --out taho_sa_umaga_final.mp4

# Simgang / matanda / Ton-version render + your local mix:
python3 shared/stitch_local.py \
  --video simbang_gabi_30fps.mp4 \
  --audio path/to/local/mixed_audio_simbang.m4a \
  --out simbang_gabi_with_music.mp4

# Or mix locked TTS narration with a quiet local BGM bed and verify the caption lock:
python3 shared/stitch_local.py \
  --video my_short_render.mp4 \
  --audio shorts/my_short/narration.wav \
  --bgm path/to/local/piano.mp3 --bgm-volume 0.16 \
  --lock shorts/my_short/captions.lock.json \
  --out my_short_final.mp4
```

`--lock` verifies `captions.ass` against `ass_sha256` before burning so a caption
edited after lock can never silently slip into the final export.

## 6. Making a new short / updating the base kit

- Start from `shorts/next_short/` (copy folder, rename HTML + `short.json`
  `html_file`/`output_name`/`total_frames`).
- Put your film (Section 9 code, from `renderAt(t)` / `window.__renderFrameAt` /
  `window.seek` down to `</script></body></html>`) in `shorts/<name>/film.js`, or edit
  its generated `.html` Section 9 directly.
- To propagate an edit to the shared base kit into derived shorts:
  1. Edit `shared/kit/cartoon_kit_v15.html` (Sections 1–8D).
  2. Run `python3 shared/build_shorts.py` — rebuilds every short that has a `film.js`
     file from the shared base prefix + `film.js` (uses the one shared Three.js path).
  - `taho_v6` has no `film.js` (standalone v6 engine) and is never overwritten by
    `build_shorts.py`.

## 7. Deterministic capture contract

Every renderable short HTML exposes `window.__renderFrameAt(seconds)` (or
`window.seek(seconds)`). When `window.__CAPTURE_MODE__` is set to `true` before page
scripts run (done automatically by `shared/render_chunk.py`), the kit's
`requestAnimationFrame` loop stops overriding captured frames. Rendered frames are
pure functions of time: zero `Math.random()`, zero wall-clock drift.

## 8. One-command CLI: upload -> render -> download (`tools/flr.py`)

Full CLI reference: [`tools/README.md`](tools/README.md).

`tools/flr.py` automates the whole loop and keeps your GitHub PAT **encrypted on disk**
(Windows DPAPI, bound to your Windows user account; Fernet key file elsewhere). The
token is never written into the repo, `.git/config`, remotes, or workflow files, and is
never passed on a command line.

```bash
# 1) one-time: paste the PAT into a hidden prompt (not echoed, not stored in plain text)
python tools/flr.py login
python tools/flr.py whoami

# 2) upload local changes: git add -A (gitignore respected) -> commit -> push
python tools/flr.py upload -m "Add EP1 short"

# 3) dispatch render-short.yml, watch the run, download the final MP4 into out/
python tools/flr.py render hanggang_dito_lang_talia_ep1 --version "Kaya Pala Version" --chunks 16

# ...or all three in one go
python tools/flr.py ship hanggang_dito_lang_talia_ep1 --version "Kaya Pala Version" -m "Add EP1 short"

# other helpers
python tools/flr.py runs                       # recent runs of render-short.yml
python tools/flr.py download 1234567890        # wait + download a run started elsewhere
python tools/flr.py download 1234567890 --all  # include chunk-* artifacts too
python tools/flr.py logout                     # delete the encrypted token
```

**Fine-grained PAT permissions** (only this repo selected under Repository access):

| Permission | Level | Needed for |
|---|---|---|
| Contents | Read and write | `upload` (git push) |
| Actions | Read and write | `render` (dispatch), `download` (run + artifacts) |
| Workflows | Read and write | only when pushing `.github/workflows/*` changes |
| Metadata | Read (automatic) | everything |

- Token store: `%APPDATA%\flr-renderer\token.json` (Windows DPAPI) or
  `~/.config/flr-renderer/token.json` + `token.key` (Fernet, mode 600). `FLR_CONFIG_DIR`
  moves the folder; `FLR_TOKEN_STORE` points at an explicit file.
- `FLR_GH_TOKEN` (or `GITHUB_TOKEN`) in the environment overrides the stored token for
  that one invocation.
- `upload` stages all changes (`.gitignore` still blocks audio/video), commits when
  something is staged, pushes `HEAD` to the current branch over HTTPS, then verifies the
  remote tip equals local `HEAD` via the API. The PAT is injected only into that single
  `git push` process through `GIT_CONFIG_COUNT` / `http.https://github.com/.extraHeader`
  env config with `credential.helper=` disabled, so it never lands in argv, `.git/config`
  or the Windows credential manager. `--paths`, `--no-commit`, `--branch`, `--dry-run`
  are available.
- `render` sends `short_dir`, `version` and any of `--chunks`, `--total-frames`,
  `--html-file`, `--output-name` to `workflow_dispatch`, finds the new run, prints job
  progress, then downloads the final `*-mp4` artifact (never `chunk-*` unless `--all`)
  into `out/` (gitignored). If the wait times out (`--timeout`, default 90 min) the run
  keeps going; resume with `python tools/flr.py download <run_id>`. `--no-wait` only
  dispatches. On failure it lists the failed jobs and steps.
- `--version` is validated against the `version` options in the workflow file **as it
  exists on the target ref** (read through the API before dispatching), so a mismatch
  fails with the real option list instead of a 422. Push the local 3-option workflow
  (`Rick Version` / `Kaya Pala Version` / `Mashaket Version`) with `upload` before
  asking for the new versions on `main`.
- `ship` = `upload` + `render`.
- If the push is rejected because the remote has newer commits, run
  `git pull --rebase --autostash` and retry.
