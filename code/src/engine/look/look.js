import * as THREE from "three";
import { getInputProps } from "remotion";
import { patchToon } from "./premium";
import { TOD } from "@story/look";
var _exp = (() => {
  try {
    return String(getInputProps()?.exp ?? "");
  } catch {
    return "";
  }
})().split("+");
var X = (k) => _exp.includes(k);
var XV = (k, def) => {
  const e = _exp.find((s) => s.startsWith(k + "="));
  return e ? +e.slice(k.length + 1) : def;
};
var V4 = X("v4");
var V5 = V4 || X("v5");
var LOOK_RAMP = (() => {
  const d = new Uint8Array([74, 76, 102, 255, 128, 128, 150, 255, 198, 196, 204, 255, 240, 238, 238, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();
var DAY_V4 = {
  sun: "#fff0da",
  sunI: 4.6,
  sunOff: [8, 9, 7],
  skyFill: "#9dbef2",
  groundFill: "#c9a983",
  hemiI: 0.8,
  amb: "#c9cfe6",
  ambI: 0.12,
  rim: "#d8e8ff",
  rimI: 0.9,
  bounce: "#ffc890",
  bounceI: 0.28,
  shadowRadius: XV("shr", 12),
};
var DAY_PREM = {
  sun: "#fff0da",
  sunI: 6.4,
  sunOff: [8, 8.2, 7.8],
  skyFill: "#c2bcc8",
  groundFill: "#d6aa8a",
  hemiI: 1.57,
  amb: "#c9c2cf",
  ambI: 0.235,
  rim: "#e4e2ee",
  rimI: 0.9,
  bounce: "#ffc890",
  bounceI: 0.39,
  shadowRadius: XV("shr", 12),
};
var DAY_C2 = {
  sun: "#fff3e2",
  sunI: 6.4 * XV("sun2", 0.88),
  sunOff: [8, 8.2, 7.8],
  skyFill: "#b4b8dc",
  groundFill: "#c8ae9a",
  hemiI: 1.57,
  amb: "#c0c2dc",
  ambI: 0.235,
  rim: "#e4e6f4",
  rimI: 0.9,
  bounce: "#ffd8b0",
  bounceI: 0.3,
  shadowRadius: XV("shr", 12),
};
var GOLDEN_V4 = {
  sun: "#ffc27a",
  sunI: 3.6,
  sunOff: [12, 4.5, -6],
  skyFill: "#8f9ee0",
  groundFill: "#d49a6a",
  hemiI: 1.15,
  amb: "#b8a8d8",
  ambI: 0.14,
  rim: "#ffd0a0",
  rimI: 1.3,
  bounce: "#ffb070",
  bounceI: 0.35,
  shadowRadius: XV("shr", 12),
};
var GOLDEN_C2 = {
  sun: "#ffb46c",
  sunI: 6,
  sunOff: [12, 5, 4.5],
  skyFill: "#9a9ccc",
  groundFill: "#c89478",
  hemiI: 1.35,
  amb: "#b8a6cc",
  ambI: 0.18,
  rim: "#ffd6b0",
  rimI: 0.8,
  bounce: "#ffb880",
  bounceI: 0.34,
  shadowRadius: XV("shr", 12),
};
var LOOK_LIGHT = {
  day: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,
  golden: V5 ? GOLDEN_V4 : GOLDEN_C2,
  indoor: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,
  workshop: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,
};
var LOOK_FOG = V5
  ? { day: { color: "#c3d6ec", near: 26, far: 175 }, golden: { color: "#f2c6a8", near: 22, far: 150 }, workshop: { color: "#c3d6ec", near: 26, far: 175 } }
  : { day: { color: "#bcd2ee", near: 16, far: 120 }, golden: { color: "#e8b49c", near: 30, far: 170 }, workshop: { color: "#bcd2ee", near: 26, far: 175 } };
var SKY_V5 = {
  stops: [
    [0, "#3c7fd6"],
    [0.42, "#7fb2e8"],
    [0.74, "#c9dff2"],
    [0.9, "#e9eef2"],
    [1, "#f6ead8"],
  ],
  cap: "#3c7fd6",
  skyline: ["rgba(150,172,206,.55)", "rgba(132,150,190,.62)"],
  cloud: "rgba(255,255,255,.95)",
  cloudShade: "rgba(170,182,220,.45)",
};
var LOOK_SKY = V5
  ? { day: SKY_V5, golden: SKY_V5, workshop: SKY_V5 }
  : {
      day: {
        stops: [
          [0, "#2f6fd0"],
          [0.4, "#5f9ae2"],
          [0.7, "#a9cdf0"],
          [0.84, "#d8e8f6"],
          [0.9, "#e8eff4"],
          [1, "#dfe6ee"],
        ],
        cap: "#2f6fd0",
        skyline: ["rgba(158,184,222,.75)", "rgba(138,164,208,.8)"],
        cloud: "rgba(255,255,255,.96)",
        cloudShade: "rgba(160,178,222,.5)",
      },
      golden: {
        stops: [
          [0, "#3f52b0"],
          [0.38, "#7a74c0"],
          [0.62, "#d08aa4"],
          [0.78, "#f6a070"],
          [0.88, "#ffc884"],
          [1, "#eaa888"],
        ],
        cap: "#4f62b8",
        skyline: ["rgba(186,128,150,.55)", "rgba(150,104,140,.62)"],
        cloud: "rgba(255,214,186,.95)",
        cloudShade: "rgba(196,128,150,.5)",
        glow: [0.86, "rgba(255,226,170,.85)"],
      },
      workshop: {},
    };
LOOK_SKY.workshop = LOOK_SKY.day;
var LOOK_CHAR_TINT = { day: "#fffdf9", golden: V5 ? "#fff1e2" : "#fff2e6", workshop: V5 ? "#fffdf9" : "#fff6ec" };
var LOOK_HALO = { day: { color: "#e6f0ff", opacity: 0.16 }, golden: { color: "#ffd7a8", opacity: 0.22 }, workshop: { color: "#ffe2b8", opacity: 0.16 } };
var LOOK_PALETTE = V5
  ? {}
  : {
      "#e9b0a0": "#e39a6e",
      "#a8d0b8": "#6fb0bc",
      "#f2d27a": "#e8b040",
      "#efe0c0": "#e8c49a",
      "#d8cdb4": "#c4ccd4",
      "#d0607a": "#2f7f86",
      "#8a3a5a": "#2a5f9a",
      "#5b8fb5": "#2f6f9a",
      "#e8c8a8": "#d6c2b6",
      "#d8dce4": "#b6c6da",
      "#c8a890": "#c2b2ac",
      "#e4d8c0": "#c6d0dc",
      "#b8c4cc": "#a6b8cc",
      "#c9b48e": "#b4ac9c",
      "#b8ad98": "#b2aca2",
    };
var lookPal = (c) => LOOK_PALETTE[c.toLowerCase()] ?? c;
var _h = { h: 0, s: 0, l: 0 };
function lookColor(c) {
  const col = new THREE.Color(typeof c === "string" ? lookPal(c) : c);
  col.getHSL(_h);
  let { h, s, l } = _h;
  const deg = h * 360;
  if (l > 0.82) s *= 0.55;
  else if (deg > 15 && deg < 60 && s < 0.6 && l < 0.6) {
    s *= 0.82;
    l = Math.max(l, 0.3);
  } else if (deg >= 60 && deg < 100 && s < 0.5) {
    h += 20 / 360;
    s *= 0.8;
  } else if (s > 0.45) s = Math.min(1, s * (V5 ? 1.08 : 1.14));
  if (l < 0.16) l = 0.16 + (l - 0.16) * 0.4;
  return col.setHSL(h, s, l);
}
var lookToon = (o, gloss = 0) => {
  const col = o.color !== void 0 ? { color: lookColor(o.color) } : {};
  if (X("pbr")) {
    const { gradientMap: _g, ...r } = o;
    return patchToon(new THREE.MeshStandardMaterial({ ...r, ...col, roughness: gloss > 0 ? 0.35 : 0.8, metalness: 0 }), 0);
  }
  return patchToon(new THREE.MeshToonMaterial({ ...o, gradientMap: LOOK_RAMP, ...col }), V4 ? 0 : gloss);
};
var GRADE_V5 = {
  day: V4
    ? { ky: [0, 0.085, 0.255, 0.56, 0.84, 0.955, 1], sat: [1.15, 1.38, 1], tintS: [0.032, 0.012], tintM: [0.004, 0], tintH: [-0.004, 0.002], vig: [0.4, 0.42] }
    : { ky: [0, 0.085, 0.255, 0.56, 0.84, 0.955, 1], sat: [0.95, 1.38, 1.2], tintS: [0, 0.014], tintM: [0.004, 0], tintH: [-0.004, 0.002], vig: [0.32, 0.42] },
  golden: {
    ky: [0, 0.12, 0.3, 0.58, 0.83, 0.95, 1],
    sat: [1, 1.12, 1.05],
    tintS: [0.04, 0.012],
    tintM: [-0.006, 0.01],
    tintH: [-0.03, 0.022],
    vig: [0.34, 0.45],
  },
};
var LOOK_GRADE = V5
  ? { ...GRADE_V5, workshop: GRADE_V5.day }
  : {
      day: {
        ky: [0, 0.1, 0.25, 0.5, 0.76, 0.905, 0.985],
        sat: [1.05, 1.4, 1.22],
        tintS: [XV("tsb", 0.006), 0.01],
        tintM: [XV("tmb", 0.01), 0.002],
        tintH: [XV("thb", 0.006), 0],
        vig: [0.32, 0.42],
      },
      golden: {
        ky: [0, 0.1, 0.26, 0.51, 0.76, 0.905, 0.985],
        sat: [1.02, 1.3, 1.15],
        tintS: [0.014, 0.012],
        tintM: [0, 0.01],
        tintH: [-0.01, 0.012],
        vig: [0.34, 0.44],
      },
      workshop: {
        ky: [0, 0.08, 0.24, 0.53, 0.82, 0.95, 1],
        sat: [0.95, 1.05, 1],
        tintS: [0.028, 0.006],
        tintM: [0.008, 0.002],
        tintH: [-0.006, 0.006],
        vig: [0.46, 0.38],
      },
    };
var LOOK_COLOUR = V5
  ? null
  : {
      day: { vib: [XV("vib", 0.3), 0.08, 0.3, 0.5], hue: [XV("cool", 0.55), XV("warm", 0.05), XV("red", 0), XV("pink", -0.45)], hue2: [0, XV("hlf", 0.93)] },
      golden: { vib: [0, 0.08, 0.3, 0.5], hue: [0.4, -0.12, 0, -0.15], hue2: [-0.1, 0.82] },
      workshop: { vib: [0, 0.08, 0.3, 0.5], hue: [0.4, -0.42, -0.15, -0.2], hue2: [0, 0.84] },
    };
var LOOK_BLACK = [10 / 255, 9 / 255, 20 / 255];
var LOOK_BLOOM = V4 ? { intensity: 0.55, threshold: 0.82, smoothing: 0.25, radius: 0.75 } : { intensity: 0.33, threshold: 0.92, smoothing: 0.25, radius: 0.75 };
var LOOK_NOISE = 0.035;
var LOOK_DOF = { cInfScale: V5 ? 0.6 : XV("dof", 0.47) };
var LOOK_BG = { day: "#c3d6ec", golden: "#f2c6a8", workshop: "#c3d6ec" };
LOOK_FOG.indoor = LOOK_FOG.day;
LOOK_SKY.indoor = LOOK_SKY.day;
LOOK_CHAR_TINT.indoor = LOOK_CHAR_TINT.day;
LOOK_HALO.indoor = LOOK_HALO.day;
LOOK_BG.indoor = LOOK_BG.day;
LOOK_GRADE.indoor = { ...LOOK_GRADE.day, sat: [XV("isat0", 1), XV("isat1", 1.12), XV("isat2", 0.88)] };
if (LOOK_COLOUR) LOOK_COLOUR.indoor = { vib: [XV("ivib", 0), 0.08, 0.3, 0.5], hue: [XV("icool", 0), 0, 0, -0.45], hue2: [0, 0.85] };
var LOOK_PREM = V4
  ? {
      shadow: { extent: 11, mapSize: 2048, dist: 0, far: 30 },
      cookie: { strength: 0, tile: 34 },
      macro: 0,
      ground: 0,
      ao: { strength: 0, radius: 0.9, gain: 6, color: "#2a2440", scale: 0.5 },
      pool: { gain: 0, edge: 0, radius: 0.45 },
      ink: { farOpacity: 0.85, fadeNear: 18, fadeFar: 30 },
      interior: null,
      asphalt: "#5c5e6c",
      sidewalk: "#b9b3a8",
      macroGround: 1,
    }
  : {
      shadow: { extent: 26, mapSize: 4096, dist: 60, far: 110 },
      cookie: { strength: 0.3, tile: 34 },
      macro: 0.1,
      ground: 0.2,
      ao: { strength: 1, radius: 0.9, gain: 6, color: "#2a2440", scale: 0.5 },
      pool: { gain: 0.08, edge: 0, radius: 0.45 },
      ink: { farOpacity: 0.5, fadeNear: 9, fadeFar: 26 },
      interior: V5 ? { sun: 0.45, sky: 0.45, amb: 0.6, rim: 0.4, lamp: 60, cool: 0 } : { sun: 0.28, sky: 0.24, amb: 0.34, rim: 0.3, lamp: 70, cool: 24 },
      asphalt: V5 ? "#67616a" : "#5d5862",
      sidewalk: V5 ? "#b4ada0" : "#a59c92",
      macroGround: 1.6,
    };
var todAt = (f) => {
  if (V5 || X("allday")) return "day";
  const t = f / 30 + 1e-6;
  let r = "day";
  for (const [a, k] of TOD) if (t >= a) r = k;
  if (r === "workshop") return r;
  return X("allgold") ? "golden" : r;
};
var LOOK_POST = {};
var NIGHT_TODS = new Set();
var isNightTod = (t) => NIGHT_TODS.has(t);
var LOOK_NIGHT = {};
var LOOK_FACE = { castK: {}, gain: {} };
for (const T of [LOOK_LIGHT, LOOK_FOG, LOOK_SKY, LOOK_CHAR_TINT, LOOK_HALO, LOOK_GRADE, LOOK_COLOUR, LOOK_BG, LOOK_POST, LOOK_NIGHT])
  if (T && T.indoor && !T.shopin) T.shopin = typeof T.indoor === "object" ? { ...T.indoor } : T.indoor;
if (!LOOK_NIGHT.shopin) LOOK_NIGHT.shopin = { subj: null, sky: null, inK: { lamp: 1, pt: 1, cool: 1 } };
for (const T of [LOOK_LIGHT, LOOK_FOG, LOOK_SKY, LOOK_CHAR_TINT, LOOK_HALO, LOOK_GRADE, LOOK_COLOUR, LOOK_BG, LOOK_POST, LOOK_NIGHT])
  if (T && T.shopin && !T.shopnight) T.shopnight = typeof T.shopin === "object" ? { ...T.shopin } : T.shopin;
function applyCityLook(cl) {
  if (!cl || applyCityLook.done) return;
  applyCityLook.done = true;
  const LL = LOOK_LIGHT;
  for (const [t, p] of Object.entries(cl.light ?? {})) {
    if (!LL[t]) continue;
    const o = { ...LL[t] };
    for (const [k, v] of Object.entries(p)) o[k] = typeof v === "number" && k.endsWith("I") ? o[k] * v : v;
    LL[t] = o;
  }
  if (cl.interior && LOOK_PREM.interior) {
    const I = { ...LOOK_PREM.interior };
    for (const [k, v] of Object.entries(cl.interior)) I[k] = (I[k] ?? 1) * v;
    LOOK_PREM.interior = I;
    LOOK_PREM.interiorPt = cl.interior.pt ?? 1;
  }
  for (const [t, p] of Object.entries(cl.grade ?? {})) if (LOOK_GRADE[t]) LOOK_GRADE[t] = { ...LOOK_GRADE[t], ...p };
  for (const [t, p] of Object.entries(cl.sky ?? {})) if (LOOK_SKY[t]) LOOK_SKY[t] = { ...LOOK_SKY[t], ...p };
  Object.assign(LOOK_FACE.castK, cl.face?.castK ?? {});
  Object.assign(LOOK_FACE.gain, cl.face?.gain ?? {});
  for (const [t, p] of Object.entries(cl.colour ?? {})) if (LOOK_COLOUR && LOOK_COLOUR[t]) LOOK_COLOUR[t] = { ...LOOK_COLOUR[t], ...p };
  for (const [t, p] of Object.entries(cl.night ?? {})) {
    const N = LOOK_NIGHT[t];
    if (!N) continue;
    const n = { ...N, subj: N.subj ? { ...N.subj } : null, inK: N.inK ? { ...N.inK } : void 0 };
    for (const [k, v] of Object.entries(p)) {
      if (n.subj && k in n.subj) n.subj[k] *= v;
      else if (n.inK && k in n.inK) n.inK[k] *= v;
    }
    LOOK_NIGHT[t] = n;
  }
  const PO = LOOK_POST;
  for (const t of Object.keys(LOOK_LIGHT)) {
    const b = PO[t] ?? { ink: true, noise: LOOK_NOISE, bloomI: LOOK_BLOOM.intensity, bloomT: LOOK_BLOOM.threshold, dof: 1 };
    const B = cl.bloom?.[t] ?? cl.bloom?.["*"];
    PO[t] = { ...b, ...(B ? { bloomI: b.bloomI * B.k, bloomT: Math.max(b.bloomT, B.tMin) } : {}), ...(cl.post?.[t] ?? {}) };
  }
}
export {
  LOOK_BG,
  LOOK_BLACK,
  LOOK_BLOOM,
  LOOK_CHAR_TINT,
  LOOK_COLOUR,
  LOOK_DOF,
  LOOK_FACE,
  LOOK_FOG,
  LOOK_GRADE,
  LOOK_HALO,
  LOOK_LIGHT,
  LOOK_NIGHT,
  LOOK_NOISE,
  LOOK_POST,
  LOOK_PREM,
  LOOK_RAMP,
  LOOK_SKY,
  X,
  XV,
  applyCityLook,
  isNightTod,
  lookToon,
  todAt,
};
