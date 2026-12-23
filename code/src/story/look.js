import { SHOTS, PLACE_TOD, NIGHT, INTERIOR_P } from "./shots";
const TOD = SHOTS.map((s) => [s.start, PLACE_TOD[s.place]]);
const INTERIOR = {
  shots: SHOTS.filter((s) => INTERIOR_P[s.place]).map((s) => s.name),
  centre: [0, 0],
  pool: [0, 0, 0],
  lamp: [0, 2.4, 0],
  lampPt: [0, 2.3, 0],
  cool: [0, 2.2, 0],
  warm: [0, 2.6, 0],
};
const MOOD = (f) => {
  const t = f / 30;
  let s = SHOTS[0];
  for (const x of SHOTS) if (x.start <= t + 1e-6) s = x;
  return NIGHT[s.place];
};
const NO_STREET_FX = true;
const CITY_LOOK = {
  halo: { "*": 0 },
  v: 3,
  bloom: { "*": { k: 0.6, tMin: 0.95 } },
  soft: [0.92, 0.985],
  light: { shopin: { hemiI: 0.62, ambI: 0.52, skyFill: "#bcc8ea", groundFill: "#c8a488", amb: "#bcc0d8" } },
  interior: { lamp: 0.8, pt: 0.35, cool: 0.4, sky: 1, amb: 1 },
  grade: {
    shopin: {
      ky: [0, 0.08, 0.21, 0.46, 0.75, 0.915, 0.98],
      sat: [1.05, 1.12, 0.98],
      tintS: [0.01, -0.002],
      tintM: [0.004, 0],
      tintH: [-0.006, 0.004],
      vig: [0.12, 0.5],
    },
  },
  colour: {},
  face: { castK: { shopin: 0.2 }, gain: { shopin: 1.15 } },
  night: { shopin: { lamp: 0.3, pt: 0.4, cool: 0.6 } },
  post: { shopin: { ao: 0.55, noise: 0.012, dof: 0.6 } },
  fill: {
    shopin: [
      { cam: false, dir: [0.05, -1, 0.15], color: "#ffdcc0", i: 0.55 },
      { cam: true, dir: [0.35, 0.4, 1], color: "#dfe8ff", i: 0.4 },
    ],
  },
  sky: {},
  dof: { cInfMax: 9, nearScale: 0.45 },
};
const LABEL = (_f) => "";
const DPR = 1;
const INK = { fadeNear: 7, fadeFar: 13, farOpacity: 0.6 };
const FOG = {};
const NO_NIGHT_SKY = [];
export { CITY_LOOK, DPR, FOG, INK, INTERIOR, LABEL, MOOD, NO_NIGHT_SKY, NO_STREET_FX, TOD };
