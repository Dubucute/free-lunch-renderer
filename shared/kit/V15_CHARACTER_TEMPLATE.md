# v15 Character Template — Specification & Current Implementation

The goal of the v15 character template is a warmer, fuller Pinoy-animation look
inspired by Ton Animation's *Boarding House Experience* style — **without** giving
up the deterministic, fast Three.js + canvas-plane renderer used by `render_chunk.py`.

## Selectable styles (Rick / Kaya Pala / Mashaket)

The kit selector (top-right) offers **3 character styles**:
**Rick Version** (original v14 stick-limb base), **Kaya Pala Version** (chibi glossy face, hair, modern hair/outfit library)
and **Mashaket Version** (long-limbed noodle cartoon proportions with the same modern hair/outfit library).

- Switch in code: `window.setCharacterVersion('Rick Version' | 'Kaya Pala Version' | 'Mashaket Version', false)`
  (only these 3 styles are selectable).
- Switching back to **Rick Version** restores the exact base rig (`CSX.restore`, pixel-identical).
- For **all movement, pose, action, lip-sync, and body/gender rules**, use the clean example template file
  `character_template.html` and read `CHARACTER_MOTION_GUIDE.md`.

## v15 Character Template Outline

### 1. Silhouette & proportions (`applyCharacterStyle(actor, {t, pose})`)
- **Head:** `1.16x` scale relative to the Rick rig for a fuller rounded appeal.
- **Torso (Kaya/Mash):** modern capsule bodies with straight shoulder line (flat-top caps, no triangle dome).
- **Limbs & hands:** Kaya Pala and Mashaket render 3D cylindrical limbs + articulated hands with true object grips (cup handle away from palm, bread held from outer side, pen tripod pinch, notepad held). Rick stays stick limbs.
- Optional next iteration (template extension points):
  - Replace straight capsule limb planes with tapered 2D canvas limb shapes (wider
    shoulder/hip, gentle taper toward elbow/knee, rounded mitten fingers).
  - Keep the same `Parts.SK` skeleton anchors (`NECK`, `HC`, shoulder/elbow/hip/wrist
    joints) so existing Section 9 choreography, IK (`_reach`), and `walkTo` continue
    to work unchanged.

### 2. Soft cel-shading & outline treatment
- Warm tint (`#fff6ea`) over lit canvas fill planes for a softer cartoon palette.
- Keep crisp dark ink outlines (`Parts.INK`) with lighter shadow tones on the 2D
  canvases (2-tone cel ramp + warm rim highlight), rather than heavy PBR gradients
  on character planes. This keeps render cost per frame flat and predictable.

### 3. Idle life — subtle breathing & blinking (deterministic)
- **Breathing:** when `pose` is `stand` or `sit`, vertical body scale modulates by
  `1 + sin(t * 2.1) * 0.012` (~0.33 Hz gentle breath). Pure function of `t` — identical
  frame `n` every render, scrub, or parallel chunk retry.
- **Blinking:** every `3.7 s` (plus per-actor `_blinkPhase` offset so characters don't
  blink in unison), for a `0.11 s` window, non-back eye planes swap to
  `Parts.eyesTex('closed').tex`, then restore `_eyesBaseMap` on the next frame.
  Switching back to Rick restores original textures.

### 4. Accessories & hair
- Distinct `hairFront2` silhouettes (`youth_messy`, `elder_receding`, `priest_comb`,
  `curly`, `ponytail`) and clean `hopeful` expression (no blue teardrops).
- `attachAccessories(actor, ...)` attaches cross necklace (cord + bail + cross),
  glasses, stole, and satchel to `rig.head` / `rig.hips` in every view — props inherit
  rig transforms so they never detach during walk, sit, or lie.

### 5. Determinism & performance budget
- No `Math.random()` anywhere in character style or idle logic — `t` and
  `actor._blinkPhase` are the only inputs.
- Per-frame work is a handful of `scale`/`position` assignments and occasional texture
  swaps — well under 0.5 ms per actor. Measured capture speed on SwiftShader is
  ~0.5–0.6 s/frame at 540×960 including PNG/JPEG CDP screenshot transfer.

### How to extend toward full v15 rigs
1. Add new canvas limb/face drawers in `Parts` alongside existing ones (keep old
   drawers for Rick Version compatibility).
2. Gate new drawers on `window.getCharacterVersion()` (e.g. `'Kaya Pala Version'` or `'Mashaket Version'`).
3. Always restore exact base scales and textures when the version switches back to
   Rick — never let state leak between versions in a single browser session.
