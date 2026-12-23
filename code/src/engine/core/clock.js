import * as THREE from "three";
import { SHOT_START, OLD_TOTAL, SHOT_REAL, WORDS_REAL, END_REAL, VOICE_END, WARP, warp } from "@story/timeline";
var TOTAL = Math.ceil(VOICE_END * 30);
var cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
var ease = (t) => {
  t = cl(t);
  return t * t * (3 - 2 * t);
};
var sm01 = ease;
var pop = (t) => {
  t = cl(t);
  return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1;
};
var V = (x, y, z) => new THREE.Vector3(x, y, z);
var norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
var SH = Object.entries(SHOT_START).sort((a, b) => a[1] - b[1]);
var shotAt = (f) => {
  let i = 0;
  while (i + 1 < SH.length && SH[i + 1][1] <= f) i++;
  const a = SH[i][1],
    b = i + 1 < SH.length ? SH[i + 1][1] : OLD_TOTAL;
  return { name: SH[i][0], lf: f - a, len: b - a, t: (f - a) / (b - a) };
};
var oldF = (rt) => warp(rt) * 30;
var realOf = (os) => {
  const A = WARP;
  if (os <= 0) return 0;
  for (let i = 1; i < A.length; i++)
    if (os <= A[i][1]) {
      const [a0, b0] = A[i - 1],
        [a1, b1] = A[i];
      return a0 + ((a1 - a0) * (os - b0)) / Math.max(1e-6, b1 - b0);
    }
  return A[A.length - 1][0] + (os - A[A.length - 1][1]);
};
var SPAN = null;
var span = (n) => {
  if (!SPAN) {
    SPAN = {};
    for (let i = 0; i < TOTAL; i++) {
      const k = shotAt(oldF(i / 30)).name;
      if (!SPAN[k]) SPAN[k] = [i / 30, i / 30];
      SPAN[k][1] = i / 30;
    }
  }
  return SPAN[n];
};
var SHOTS = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]);
var shotEndReal = (n) => {
  const i = SHOTS.findIndex((s) => s[0] === n);
  return i + 1 < SHOTS.length ? SHOTS[i + 1][1] : END_REAL;
};
var T = (shot, word, n = 1) => {
  const a = SHOT_REAL[shot],
    b = shotEndReal(shot);
  let k = 0;
  for (const w of WORDS_REAL) if (w[1] >= a - 0.01 && w[1] < b - 0.01 && norm(w[0]) === norm(word) && ++k === n) return w[1];
  throw new Error(`word ${word}#${n} not in shot ${shot}`);
};
export { END_REAL, SHOT_REAL, T, TOTAL, V, cl, ease, oldF, pop, realOf, shotAt, shotEndReal, sm01, span, warp };
