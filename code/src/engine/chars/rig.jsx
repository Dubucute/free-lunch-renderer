import * as THREE from "three";
import { faceMaterial } from "./faceLight";
import {
  CART_K,
  SHAPES,
  SK,
  LOOKS,
  FACE,
  EXPR,
  limbTex,
  handTex,
  footTex,
  bodyTex,
  headTex,
  hatTex,
  eyesTex,
  browsTex,
  mouthTex,
  accTex,
  basketTex,
  sweatTex,
  itemTex,
  setInkFlip,
} from "./charparts";
function seq(lf, list, fade = 6) {
  let i = 0;
  while (i + 1 < list.length && list[i + 1][0] <= lf) i++;
  const [a, act, expr] = list[i],
    prev = i > 0 ? list[i - 1] : null;
  return { act, expr, lf: lf - a, from: prev ? { act: prev[1], expr: prev[2] } : void 0, k: prev ? cl((lf - a) / fade) : 1 };
}
var TAU = Math.PI * 2;
var cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
var sm = (t) => {
  t = cl(t);
  return t * t * (3 - 2 * t);
};
var backOut = (t) => {
  t = cl(t);
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
var hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
var lerp = (a, b, t) => a + (b - a) * t;
var pos = (x) => Math.max(0, x);
function ik(tx, ty, sx, sy, L1, L2, bend) {
  const dx = tx - sx,
    dy = ty - sy,
    d = cl(Math.hypot(dx, dy), Math.abs(L1 - L2) + 0.001, L1 + L2 - 0.001);
  const base2 = Math.atan2(dx, -dy);
  const A = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const B = Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [base2 + bend * A, -bend * (Math.PI - B)];
}
var NUM = ["x", "y", "sq", "lean", "tilt", "tsy", "sh", "hd", "hy", "turn", "look", "lookY", "brow", "hat", "stL", "stR", "sweat", "swing", "hsq", "rz", "fr"];
var base = () => ({
  x: 0,
  y: 0,
  sq: 1,
  lean: 0,
  tilt: 0,
  tsy: 1,
  sh: 0,
  hd: 0,
  hy: 0,
  turn: 0,
  look: 0,
  lookY: 0,
  brow: 0,
  hat: 0,
  aL: [0.08, 0.06, 0],
  aR: [0.08, 0.06, 0],
  lL: [0.03, 0, 0, 0],
  lR: [0.03, 0, 0, 0],
  stL: 1,
  stR: 1,
  hL: "fist",
  hR: "fist",
  expr: "neutral",
  vis: "M",
  blink: false,
  sweat: 0,
  swing: 0,
  hsq: 1,
  rz: 0,
  fr: 0,
});
function blend(a, b, k) {
  const o = { ...(k < 0.5 ? a : b) };
  for (const n of NUM) o[n] = lerp(a[n], b[n], k);
  const la = (x, y) => x.map((v, i) => lerp(v, y[i], k));
  o.aL = la(a.aL, b.aL);
  o.aR = la(a.aR, b.aR);
  o.lL = la(a.lL, b.lL);
  o.lR = la(a.lR, b.lR);
  return o;
}
var blinkAt = (f, s) => {
  const per = 45 + Math.floor(hash(s * 3.1) * 40),
    q = f + Math.floor(hash(s + 9) * per),
    cyc = Math.floor(q / per),
    ph = q % per;
  const off = Math.floor(hash(cyc * 2.3 + s) * 0.45 * per);
  const u = ph - off;
  return (u >= 0 && u < 2) || (hash(cyc * 1.7 + s) > 0.7 && u >= 5 && u < 7);
};
var antic = (lf, n0, n1, a = 0.25) => (lf < n0 ? -a * sm(lf / n0) : -a + (1 + a) * backOut((lf - n0) / n1));
var wob = (lf, n) => {
  const t = cl(lf / n);
  return t >= 1 ? 0 : Math.cos(t * Math.PI * 2.2) * (1 - t) * (1 - t);
};
var armIK = (tx, ty, bend, side = "front") => {
  const sx = side === "side" ? 0.02 : SK.SX;
  const [a, b] = ik(tx, ty, sx, SK.SY, SK.UA, SK.FA, bend);
  return [a, b, 0];
};
var HIP_HAND = armIK(0.2, 0.03, 1);
function legSide(ph, amp, knee = 0.9) {
  const th = amp * Math.sin(ph),
    sw = pos(Math.cos(ph));
  return [th, -(0.05 + knee * sw * sw), -0.45 * pos(-Math.sin(ph)) * pos(Math.cos(ph) + 0.2), 0];
}
var legFront = (ph, lift = 0.3) => [0.035, 0, 0, lift * Math.pow(pos(Math.cos(ph)), 2)];
function idle(c) {
  const p = base(),
    t = c.t,
    s = c.s;
  const br = Math.sin((TAU * t) / 3.3 + s),
    ws = Math.sin((TAU * t) / 6.4 + s * 2.3);
  p.tsy = 1 + 0.014 * br;
  p.sh = 0.005 * br;
  p.hy = 0.004 * br;
  p.x = 0.01 * ws;
  p.tilt = -0.02 * ws;
  p.hd = 0.03 * Math.sin((TAU * t) / 4.7 + s * 1.7) + 0.02 * ws;
  const la = Math.sin((TAU * t) / 3.3 + s - 0.7);
  p.aL = [0.09 + 0.02 * la, 0.08 + 0.02 * la, 0];
  p.aR = [0.09 + 0.02 * la, 0.08 + 0.02 * la, 0];
  p.lL = [0.035, 0, 0, 0.035 * pos(ws)];
  p.lR = [0.035, 0, 0, 0.035 * pos(-ws)];
  if (c.view === "side") {
    p.lL = [0.06, -0.06, 0, 0];
    p.lR = [-0.05 + 0.02 * ws, -0.04, 0, 0];
    p.aL = [-0.08, 0.15, 0];
    p.aR = [0.06 + 0.02 * la, 0.18, 0];
  }
  const g = Math.floor((c.f + s * 40) / 70);
  p.look = (hash(g + s) - 0.5) * 0.8 * (hash(g * 3 + s) > 0.5 ? 1 : 0);
  p.blink = blinkAt(c.f, s);
  return p;
}
function walk(c, amp = 1, pace = c.pace) {
  const p = idle(c),
    ph = TAU * pace * c.t + c.s * 2;
  p.look = 0;
  if (c.view === "side") {
    p.lR = legSide(ph, 0.44 * amp);
    p.lL = legSide(ph + Math.PI, 0.44 * amp);
    p.aR = [-0.55 * amp * Math.sin(ph - 0.3), 0.18 + 0.45 * pos(-Math.sin(ph - 0.7)), 0];
    p.aL = [0.55 * amp * Math.sin(ph - 0.3), 0.18 + 0.45 * pos(Math.sin(ph - 0.7)), 0];
    p.lean = 0.06 * amp;
    p.hd = -0.035 * Math.sin(2 * ph - 0.9);
  } else {
    const dip = 0.16 * amp * pos(-Math.cos(2 * ph));
    p.lR = legFront(ph, 0.34 * amp);
    p.lL = legFront(ph + Math.PI, 0.34 * amp);
    p.lR[3] += dip;
    p.lL[3] += dip;
    p.x = 0.03 * Math.sin(ph);
    p.tilt = -0.045 * Math.sin(ph);
    p.aR = [0.12 + 0.07 * Math.sin(ph - 0.3), 0.22 + 0.18 * Math.sin(ph + 0.2), 0];
    p.aL = [0.12 - 0.07 * Math.sin(ph - 0.3), 0.22 - 0.18 * Math.sin(ph + 0.2), 0];
    p.hd = 0.045 * Math.sin(ph - 0.6);
  }
  p.y = 0.016 * amp * pos(Math.cos(2 * ph));
  p.hat = 0.016 * Math.sin(2 * ph - 1.5);
  p.hy = -0.008 * Math.cos(2 * ph - 0.8);
  p.tsy = 1 + 0.022 * Math.cos(2 * ph + 0.4);
  p.hsq = 1 - 0.045 * amp * Math.pow(pos(-Math.cos(2 * ph - 0.5)), 3);
  return p;
}
var ACTS = {
  idle,
  walk: (c) => walk(c),
  pull: (c) => {
    const p = walk(c);
    if (c.view !== "side") {
      p.aR = [0.42, -0.08, 0];
      p.hR = "fist";
    } else p.aL = [-0.7, 0.1, 0];
    return p;
  },
  talk: (c) => {
    const p = idle(c),
      B = 16,
      q = c.f + c.s * 7,
      bi = Math.floor(q / B),
      bt = (q % B) / B;
    const G = [
      [0.35, 1.3],
      [0.65, 1.75],
      [0.25, 0.8],
      [0.5, 1.05],
      [0.8, 2],
      [0.4, 1.55],
    ];
    const g0 = G[Math.floor(hash(bi - 1 + c.s) * G.length)],
      g1 = G[Math.floor(hash(bi + c.s) * G.length)],
      e = backOut(bt * 2.4);
    p.aR = [lerp(g0[0], g1[0], e), lerp(g0[1], g1[1], e), 0.25];
    p.hR = "open";
    const h2 = Math.sin(q * 0.11);
    p.aL = h2 > 0.3 ? HIP_HAND : [0.2 + 0.15 * pos(Math.sin(q * 0.17)), 0.6 + 0.6 * pos(Math.sin(q * 0.17)), 0];
    p.hL = h2 > 0.3 ? "fist" : "open";
    p.lean = 0;
    p.tilt += 0.02 * Math.sin(q * 0.09);
    const nod = bt * B < 6 && hash(bi * 5.3 + c.s) > 0.35 ? Math.sin((Math.PI * (bt * B)) / 6) : 0;
    p.hy -= 0.018 * nod;
    p.hd += 0.04 * nod * (hash(bi + c.s * 2) > 0.5 ? 1 : -1);
    return p;
  },
  push: (c) => {
    const p = walk(c, 0.9),
      hy = 1.05 / c.scale - (SK.T + SK.S + SK.FH);
    if (c.view === "side") {
      p.aR = armIK(0.36, hy, -1, "side");
      p.aL = armIK(0.34, hy + 0.01, -1, "side");
      p.lean = 0.13;
    } else if (c.view === "front") {
      p.aR = armIK(0.13, 0.27, 1);
      p.aL = armIK(0.13, 0.27, 1);
      p.tilt *= 0.5;
    } else {
      p.aR = armIK(0.16, 0.3, 1);
      p.aL = armIK(0.16, 0.3, 1);
    }
    p.hd *= 0.6;
    p.hR = p.hL = "fist";
    return p;
  },
  point: (c) => {
    const p = idle(c),
      e = antic(c.lf, 2, 5, 0.15),
      jab = 0.07 * Math.pow(pos(Math.sin(c.f * 0.26 + c.s)), 6);
    p.aR = c.pointUp ? [2.75 * e + jab, 0.05, 0] : [1.52 * e + jab, 0.04 + 0.1 * (1 - e), 0];
    p.hR = "point";
    p.aL = HIP_HAND;
    p.turn = 0.25 * e;
    p.look = 0.8 * e;
    p.tilt -= 0.03 * e;
    p.brow = 0.008;
    return p;
  },
  cross: (c) => {
    const p = idle(c),
      e = sm(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(-0.11, 0.24, 1), e);
    p.aL = blendArm(p.aL, armIK(-0.08, 0.21, 1), e);
    p.hd = 0.07 + 0.02 * Math.sin(c.t * 2);
    p.tilt = 0.025;
    p.lR = [0.06, 0, 0, 0.07 * Math.pow(pos(Math.sin(c.f * 0.55)), 2)];
    return p;
  },
  flex: (c) => {
    const p = idle(c),
      e = backOut(c.lf / 8),
      pumpL = Math.pow(pos(Math.sin(c.f * 0.2)), 2),
      pumpR = Math.pow(pos(Math.sin(c.f * 0.2 + Math.PI)), 2);
    p.aL = blendArm(p.aL, [1.4 + 0.08 * pumpL, 1.9 - 0.25 * pumpL, 0], e);
    p.aR = blendArm(p.aR, [1.4 + 0.08 * pumpR, 1.9 - 0.25 * pumpR, 0], e);
    p.tilt = 0.04 * (pumpL - pumpR);
    p.tsy = 1.03 + 0.015 * (pumpL + pumpR);
    p.hd = -0.05 * (pumpL - pumpR);
    p.lL = [0.12, 0, 0, 0];
    p.lR = [0.12, 0, 0, 0];
    p.y = 0.008 * (pumpL + pumpR);
    return p;
  },
  shrug: (c) => {
    const P = 48,
      l = c.lf % P,
      k = l < 2 ? -0.2 * sm(l / 2) : l < 34 ? -0.2 + 1.2 * backOut((l - 2) / 5) : 1 - sm((l - 34) / 9);
    const p = idle(c);
    p.sh = 0.045 * k;
    p.hy = -0.03 * k;
    p.hd = 0.13 * k;
    p.brow = 0.02 * k;
    p.aL = [0.35 + 0.3 * k, 0.4 + 1 * k, 0.3];
    p.aR = [0.35 + 0.3 * k, 0.4 + 1 * k, 0.3];
    p.hL = p.hR = "open";
    p.hsq = 1 - 0.03 * k;
    p.y = 0.006 * pos(k);
    return p;
  },
  slump: (c) => {
    const p = idle(c),
      sigh = Math.pow(pos(Math.sin((TAU * c.t) / 2.8 + c.s)), 4);
    p.tsy = 0.96 + 0.025 * sigh;
    p.sh = -0.025 + 0.02 * sigh;
    p.hy = -0.03;
    p.lookY = -0.025;
    p.hd = 0.05;
    p.aL = [0.02, 0.03, 0];
    p.aR = [0.02, 0.03, 0];
    p.stL = p.stR = 1.05;
    p.lL = [0.04, 0, 0, 0.05];
    p.lR = [0.04, 0, 0, 0.05];
    p.tilt = 0.02 * Math.sin(c.t);
    return p;
  },
  bounce: (c) => {
    const p = idle(c),
      P = 17,
      u = ((c.f + c.s * 5) % P) / P,
      air = u < 0.72 ? Math.sin((Math.PI * u) / 0.72) : 0,
      land = u >= 0.72 ? Math.sin((Math.PI * (u - 0.72)) / 0.28) : 0;
    p.y = 0.13 * air;
    p.sq = 1 + 0.07 * air - 0.12 * land;
    const arm = 2.35 + 0.25 * Math.sin(TAU * u - 0.8);
    p.aL = [arm, 0.25 + 0.2 * land, 0];
    p.aR = [arm, 0.25 + 0.2 * land, 0];
    p.hL = p.hR = "open";
    p.lL = [0.06, 0, 0, 0.18 * air];
    p.lR = [0.06, 0, 0, 0.18 * air];
    p.hat = 0.025 * land;
    p.brow = 0.012;
    return p;
  },
  cheer: (c) => {
    const p = idle(c),
      w = Math.sin(c.f * 0.4 + c.s),
      e = backOut(c.lf / 6);
    p.aL = blendArm(p.aL, [2.5 + 0.12 * w, 0.3, 0], e);
    p.aR = blendArm(p.aR, [2.5 - 0.12 * w, 0.3, 0], e);
    p.hL = p.hR = "open";
    p.y = 0.02 * pos(Math.sin(c.f * 0.4));
    p.hd = 0.05 * w;
    return p;
  },
  tired: (c) => {
    const p = idle(c),
      pant = Math.sin((TAU * c.t) / 1.05 + c.s);
    p.tsy = 0.98 + 0.026 * pant;
    p.sh = 0.012 * pant - 0.02;
    p.hy = -0.02 + 0.008 * pant;
    p.aR = [0, 0, 0];
    p.stR = 1.16;
    p.aL = [0.05, 0.04, 0];
    p.stL = 1.04;
    p.tilt = -0.1 + 0.01 * Math.sin(c.t * 1.7);
    p.hd = 0.13;
    p.lookY = -0.012;
    p.x = -0.02 + 0.008 * Math.sin((TAU * c.t) / 1.6);
    p.lL = [0.06, 0, 0, 0.06];
    p.lR = [0.02, 0, 0, 0.02];
    p.sweat = 1;
    p.swing = 0.04 * Math.sin((TAU * c.t) / 1.6 + 1);
    if (c.view === "side") {
      p.lean = 0.12;
      p.tilt = 0;
      p.hd = -0.1;
      p.aR = [-0.04, 0, 0];
      p.lL = [0.05, -0.12, 0, 0];
      p.lR = [-0.05, -0.12, 0, 0];
    }
    return p;
  },
  tiredWalk: (c) => {
    const pace = c.pace * 0.62,
      p = walk(c, 0.72, pace),
      ph = TAU * pace * c.t + c.s * 2;
    p.tsy = 0.98 + 0.02 * Math.cos(2 * ph);
    p.sweat = 1;
    p.stR = 1.16;
    p.lookY = -0.015;
    if (c.view === "side") {
      p.lean = 0.17;
      p.hd = -0.12 - 0.03 * Math.sin(2 * ph);
      p.aR = [-0.12 + 0.05 * Math.sin(ph), 0.02, 0];
      p.aL = [0.3 * Math.sin(ph - 0.3), 0.15, 0];
    } else {
      p.tilt = -0.09 + 0.03 * Math.sin(ph);
      p.hd = 0.12;
      p.aR = [0, 0, 0];
    }
    p.swing = 0.12 * Math.sin(ph - 0.8);
    p.y *= 0.4;
    return p;
  },
  wink: (c) => {
    const p = idle(c),
      e = backOut(c.lf / 7);
    p.aR = blendArm(p.aR, [0.8, 1.55, 0], e);
    p.hR = e > 0.4 ? "thumb" : "fist";
    p.aL = HIP_HAND;
    p.hd = 0.11 * sm(c.lf / 6) + 0.02 * Math.sin(c.t * 2);
    p.turn = 0.12;
    p.look = 0.25;
    p.tilt = 0.03;
    p.y = 0.03 * Math.sin(Math.PI * cl(c.lf / 7)) * (c.lf < 7 ? 1 : 0);
    return p;
  },
  lookSide: (c) => {
    const p = idle(c),
      d = c.dir,
      e = backOut(c.lf / 4);
    p.turn = 0.4 * d * e;
    p.look = 0.9 * d * cl(c.lf / 2);
    p.hd = -0.05 * d * e + 0.02 * Math.sin(c.t * 1.3);
    return p;
  },
  think: (c) => {
    const p = idle(c),
      e = sm(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(0.04, SK.NECK + SK.HC - SK.RY * 0.92, 1), e);
    p.aL = blendArm(p.aL, armIK(-0.13, 0.17, 1), e);
    p.hd = 0.09 + 0.025 * Math.sin(c.f * 0.15);
    p.look = 0.7;
    p.lookY = 0.012;
    p.turn = 0.12;
    return p;
  },
  present: (c) => {
    const p = idle(c),
      e = backOut(c.lf / 6),
      w = Math.sin(c.f * 0.18 + c.s);
    p.aL = blendArm(p.aL, [1.05 + 0.08 * w, 0.5, 0.2], e);
    p.aR = blendArm(p.aR, [1.05 - 0.08 * w, 0.5, 0.2], e);
    p.hL = p.hR = "open";
    p.tsy = 1.02;
    p.hd = 0.06 * w;
    p.y = 0.04 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0);
    return p;
  },
  proud: (c) => {
    const p = idle(c),
      b = pos(Math.sin((TAU * c.t) / 1.3 + c.s));
    p.aL = HIP_HAND;
    p.aR = HIP_HAND;
    p.tsy = 1.03 + 0.01 * b;
    p.y = 0.012 * b;
    p.hd = 0.06;
    p.lL = [0.09, 0, 0, 0];
    p.lR = [0.09, 0, 0, 0];
    return p;
  },
  eureka: (c) => {
    const p = idle(c),
      e = backOut(c.lf / 7);
    p.aR = blendArm(p.aR, [2.95, 0.05, 0], e);
    p.hR = "point";
    p.aL = HIP_HAND;
    p.y = 0.09 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0);
    p.sq = 1 + 0.06 * Math.sin(Math.PI * cl(c.lf / 9));
    p.lookY = 0.015;
    p.look = 0.4;
    p.brow = 0.015;
    p.hat = 0.03 * Math.sin(Math.PI * cl((c.lf - 4) / 8));
    return p;
  },
  wave: (c) => {
    const p = idle(c),
      e = antic(c.lf, 2, 5, 0.12);
    p.aR = blendArm(p.aR, [2.3, 0.35 + 0.4 * Math.sin(c.f * 0.55), 0], e);
    p.hR = "open";
    p.hd = 0.05;
    return p;
  },
  eat: (c) => {
    const p = idle(c),
      P = 27,
      u = ((c.lf + c.s * 3) % P) / P,
      bite = u < 0.25 ? Math.sin((Math.PI * u) / 0.25) : 0,
      chew = u > 0.25 ? 0.5 + 0.5 * Math.sin(TAU * (u - 0.25) * 3) : 0;
    const k = backOut(cl(c.lf / 6)),
      hand = armIK(0.19, SK.NECK + SK.HC - 0.36 + 0.03 * bite, 1);
    p.aR = blendArm(p.aR, hand, k);
    p.hR = "fist";
    p.fr = k > 0.6 ? 1 : 0;
    p.hy -= 0.008 * bite;
    p.lookY -= 0.006 * bite;
    p.hsq = 1 - 0.03 * bite + 0.02 * chew;
    p.hd = 0.04 + 0.015 * Math.sin(c.t * 1.7);
    p.tilt *= 0.4;
    p.x *= 0.4;
    p.aL = HIP_HAND;
    p.hL = "fist";
    p.vis = chew > 0.5 ? "A" : "M";
    return p;
  },
  drink: (c) => {
    const p = idle(c),
      P = 40,
      l = (c.lf + c.s * 2) % P,
      first = c.lf < P,
      up = first && l < 7 ? backOut(l / 7) : l < 33 ? 1 : 1 - 0.35 * sm((l - 33) / 7);
    const mouth = armIK(0, SK.NECK + SK.HC - 0.23, 1),
      low = armIK(0.18, 0.12, 1);
    p.aR = blendArm(low, mouth, cl(up));
    p.fr = up > 0.5 ? 1 : 0;
    p.hR = "fist";
    p.swing = -1.1 * cl(up);
    const gulp = l >= 7 && l < 33 ? pos(Math.sin((TAU * (l - 7)) / 9)) : 0;
    p.lookY = 0.055 * cl(up);
    p.hd = 0.24 * cl(up);
    p.turn = 0.08 * cl(up);
    p.hy = 0.018 * cl(up) - 0.006 * gulp;
    p.lean = -0.04 * cl(up);
    p.hsq = 1 + 0.015 * gulp;
    p.tilt *= 0.4;
    p.aL = HIP_HAND;
    p.hL = "fist";
    return p;
  },
  salt: (c) => {
    const p = idle(c),
      e = backOut(cl(c.lf / 6)),
      sh = Math.sin(c.f * 1.9);
    p.aR = blendArm(p.aR, armIK(0.5, 0.38 + 0.02 * sh, 1), e);
    p.hR = "fist";
    p.swing = 5.6 + 0.25 * sh;
    p.aL = HIP_HAND;
    p.lookY = -0.02;
    p.hd = -0.04;
    p.tilt = 0.03;
    return p;
  },
  serve: (c) => {
    const p = idle(c),
      e = backOut(cl(c.lf / 7));
    p.aR = blendArm(p.aR, armIK(0.4, 0.3, 1), e);
    p.hR = "fist";
    p.aL = HIP_HAND;
    p.tilt = 0.05 * e;
    p.lean = 0.03 * e;
    return p;
  },
  shakeOut: (c) => {
    const p = idle(c),
      e = backOut(cl(c.lf / 6)),
      sh = Math.sin(c.f * 1.6);
    p.aR = blendArm(p.aR, armIK(0.42, 0.33 + 0.03 * sh, 1), e);
    p.hR = "fist";
    p.swing = 0.2 * sh;
    p.aL = HIP_HAND;
    p.hd = 0.06;
    return p;
  },
  knock: (c) => {
    const p = idle(c),
      e = backOut(c.lf / 5),
      k = Math.pow(pos(Math.sin(c.f * 0.95)), 4);
    p.aR = blendArm(p.aR, [1.5 + 0.22 * k, 0.75 - 0.35 * k, 0], e);
    p.hR = "fist";
    p.lean = 0.03 * k;
    p.hd = 0.03 * k;
    return p;
  },
  jump: (c) => {
    const p = idle(c),
      l = c.lf,
      side = c.view === "side";
    const crouch = l < 3 ? sm(l / 3) : l < 10 ? 0 : l < 13 ? Math.sin((Math.PI * (l - 10)) / 6) : 0.5 * wob(l - 13, 8);
    const air = l >= 3 && l < 10 ? Math.sin((Math.PI * (l - 3)) / 7) : 0;
    p.y = 0.2 * air;
    p.sq = 1 - 0.13 * crouch + (l >= 3 && l < 10 ? 0.12 * (1 - (l - 3) / 7) : 0);
    const bend = (k) => (side ? [0.5 * k, -1 * k, 0.3 * k, 0] : [0.06, 0, 0, 0.42 * k]);
    p.lL = bend(cl(crouch + 0.6 * air));
    p.lR = bend(cl(crouch + 0.5 * air));
    const up = l < 3 ? -0.3 * sm(l / 3) : l < 10 ? backOut((l - 3) / 4) : 1;
    const hold = [1.25 + 0.04 * Math.sin(c.f * 0.9), 0.65, 0.2];
    p.aL = l < 10 ? [lerp(0.15, 2.5, up), 0.3, 0] : blendArm([2.5, 0.3, 0], hold, sm((l - 10) / 6));
    p.aR = [...p.aL];
    p.hL = p.hR = "open";
    p.hat = 0.16 * (l >= 4 ? Math.sin(Math.PI * cl((l - 4) / 12)) : 0);
    p.hsq = l >= 10 && l < 18 ? 1 - 0.12 * wob(l - 10, 8) : 1 + 0.06 * air;
    p.brow = 0.02;
    p.lookY = 0.01 * air;
    p.tsy = 1 + 0.01 * Math.sin(c.f * 1.7) * (l > 18 ? 1 : 0);
    return p;
  },
  fall: (c) => {
    const p = idle(c),
      l = c.lf,
      T0 = 6,
      T1 = 13,
      R = 1.48;
    const tp = cl((l - T0) / T1),
      imp = l - T0 - T1;
    p.rz = l < T0 ? -0.04 * sm(l / T0) : imp < 0 ? R * tp * tp : R - 0.09 * Math.max(0, wob(imp, 8));
    const flail = l < T0 ? 0 : sm((l - T0) / 8);
    p.aL = [lerp(0.1, 2.6, flail), 0.2, 0];
    p.aR = [lerp(0.1, 2.75, flail), 0.15, 0];
    p.hL = p.hR = "open";
    p.lL = [0.02, 0, 0, 0];
    p.lR = [0.02, 0, 0, 0];
    p.x = 0;
    p.tilt = 0;
    p.hd = l < T0 ? 0 : -0.1 * flail;
    p.hat = l < T0 ? 0 : imp < 0 ? 0.28 * sm((l - T0) / 6) : 0.28 * (1 - sm(imp / 10));
    p.hsq = imp >= 0 ? 1 - 0.2 * wob(imp, 9) : 1;
    p.y = imp >= 0 ? 0.02 * pos(wob(imp, 8)) : 0;
    p.tsy = 1;
    p.sh = 0;
    p.blink = false;
    p.look = 0;
    return p;
  },
  stomp: (c) => {
    const p = idle(c),
      P = 14,
      n = Math.floor((c.lf + P - 2) / P),
      u = (c.lf + P - 2) % P,
      side = c.view === "side";
    const lift = u < 6 ? backOut(u / 6) * 0.95 : u < 8 ? 1 - sm((u - 6) / 2) : 0,
      imp = u >= 8 ? wob(u - 8, 6) : 0;
    const Lg = (k) => (side ? [0.95 * k, -1.35 * k, 0.2 * k, 0] : [0.04 + 0.16 * k, 0, 0, 0.6 * k]);
    if (n % 2) {
      p.lL = Lg(lift);
      p.lR = Lg(0);
    } else {
      p.lR = Lg(lift);
      p.lL = Lg(0);
    }
    p.sq = 1 - 0.06 * pos(imp);
    p.hsq = 1 - 0.08 * pos(imp);
    p.y = 0.012 * lift;
    p.aL = [0.32 + 0.05 * lift, 0.12, 0];
    p.aR = [0.32 + 0.05 * lift, 0.12, 0];
    p.hL = p.hR = "fist";
    p.sh = 0.02 + 0.008 * imp;
    p.hd = 0.06 * imp * (n % 2 ? 1 : -1);
    p.tilt = 0.04 * lift * (n % 2 ? -1 : 1);
    p.brow = -0.006;
    p.look = 0;
    return p;
  },
  laugh: (c) => {
    const p = idle(c),
      l = c.lf,
      e = backOut(l / 5),
      ch = Math.pow(pos(Math.sin((TAU * l) / 6)), 1.5) * cl((l - 4) / 4);
    p.lookY = 0.032 * e;
    p.hd = 0.2 * e + 0.03 * Math.sin(c.f * 0.35);
    p.hy = 0.02 * e + 0.01 * ch;
    p.look = 0.3 * e;
    p.tsy = 1.01 + 0.02 * ch;
    p.sh = 0.012 * ch;
    p.hsq = 1 + 0.03 * ch - 0.04 * pos(wob(l, 6));
    p.hat = l >= 4 ? 0.22 * Math.sin(Math.PI * cl((l - 4) / 16)) : 0;
    const belly = c.view === "side" ? armIK(0.12, 0.12, -1, "side") : armIK(0.07, 0.11, 1);
    p.aR = blendArm(p.aR, belly, sm(l / 5));
    p.aL = blendArm(p.aL, c.view === "side" ? [-0.1, 0.3, 0] : armIK(0.06, 0.08, 1), sm((l - 1) / 5));
    p.hR = p.hL = "open";
    return p;
  },
  facepalm: (c) => {
    const p = idle(c),
      l = c.lf,
      e = antic(l, 3, 6, 0.1),
      hit = l >= 8 ? wob(l - 8, 8) : 0;
    const face = armIK(0.02, SK.NECK + SK.HC - 0.035, 1);
    p.aR = blendArm(p.aR, face, cl(e));
    p.hR = "open";
    p.fr = l >= 5 ? 1 : 0;
    p.hy = (l < 3 ? 0.008 * sm(l / 3) : -0.022 * sm((l - 3) / 6)) - 0.01 * pos(hit);
    p.hsq = 1 - 0.07 * pos(hit);
    p.hd = (l > 14 ? 0.05 * Math.sin((TAU * (l - 14)) / 22) : 0) + 0.04;
    p.tilt = 0.02;
    p.sh = -0.012 * sm(l / 8);
    p.aL = HIP_HAND;
    p.look = 0;
    return p;
  },
  shout: (c) => {
    const p = idle(c),
      l = c.lf,
      e = antic(l, 3, 4, 0.3),
      u = (l - 7) % 12,
      jab = l > 7 && u < 5 ? Math.sin((Math.PI * u) / 5) : 0;
    if (c.view === "side") {
      p.aR = [lerp(0.08, 1.5, e) + 0.12 * jab, 0.05, 0];
      p.lean = -0.05 + 0.17 * cl(e) + 0.05 * jab;
      p.hd = -0.08 * cl(e);
    } else {
      p.aR = [lerp(0.08, 1.55, e) + 0.1 * jab, 0.04 + 0.2 * jab, 0];
      p.turn = 0.3 * cl(e);
      p.look = 0.85 * cl(e);
      p.tilt = -0.06 * cl(e) - 0.03 * jab;
      p.hd = -0.07 * cl(e) - 0.05 * jab;
    }
    p.hR = "point";
    p.aL = [0.3 + 0.1 * jab, 0.15, 0];
    p.hL = "fist";
    p.sh = 0.015 * cl(e);
    p.hsq = 1 + 0.04 * jab;
    p.y = 0.01 * jab;
    p.brow = -0.008;
    return p;
  },
  run: (c) => {
    const p = idle(c),
      pace = c.pace * 1.8,
      ph = TAU * pace * c.t + c.s * 2;
    p.look = 0;
    if (c.view === "side") {
      p.lR = legSide(ph, 0.72, 1.5);
      p.lL = legSide(ph + Math.PI, 0.72, 1.5);
      p.aR = [-0.95 * Math.sin(ph - 0.2), 1.45 + 0.25 * Math.sin(ph), 0];
      p.aL = [0.95 * Math.sin(ph - 0.2), 1.45 - 0.25 * Math.sin(ph), 0];
      p.lean = 0.24;
      p.hd = -0.06 - 0.03 * Math.sin(2 * ph);
    } else {
      p.lR = legFront(ph, 0.55);
      p.lL = legFront(ph + Math.PI, 0.55);
      p.aR = [0.3 + 0.22 * Math.sin(ph), 1.4 + 0.3 * Math.sin(ph), 0];
      p.aL = [0.3 - 0.22 * Math.sin(ph), 1.4 - 0.3 * Math.sin(ph), 0];
      p.x = 0.03 * Math.sin(ph);
      p.tilt = -0.06 * Math.sin(ph);
      p.hd = 0.05 * Math.sin(ph - 0.6);
    }
    p.hL = p.hR = "fist";
    p.y = 0.05 * pos(Math.cos(2 * ph));
    p.hat = 0.03 * Math.sin(2 * ph - 1.6);
    p.tsy = 1 + 0.03 * Math.cos(2 * ph + 0.4);
    p.hsq = 1 - 0.06 * Math.pow(pos(-Math.cos(2 * ph - 0.4)), 3);
    p.sweat = 0;
    return p;
  },
  sitDown: (c) => {
    const p = idle(c),
      l = c.lf;
    p.hd = -0.05 * Math.sin(Math.PI * cl(l / 9));
    p.lookY = -0.01 * Math.sin(Math.PI * cl(l / 9));
    if (c.view === "side") {
      p.lean = 0.3 * Math.sin(Math.PI * cl(l / 9));
      p.aR = [0.5 * Math.sin(Math.PI * cl(l / 9)), 0.3, 0];
      p.aL = [...p.aR];
    } else {
      p.aL = [0.3 * Math.sin(Math.PI * cl(l / 9)) + 0.09, 0.2, 0];
      p.aR = [...p.aL];
    }
    return p;
  },
  standUp: (c) => {
    const p = idle(c),
      l = c.lf,
      k = Math.sin(Math.PI * cl(l / 10));
    p.hd = -0.06 * k;
    p.lookY = -0.012 * k;
    if (c.view === "side") {
      p.lean = 0.35 * k;
      p.aR = [0.6 * k, 0.3, 0];
      p.aL = [...p.aR];
    } else {
      p.aL = [0.09 + 0.25 * k, 0.15, 0];
      p.aR = [...p.aL];
      p.sq = 1 + 0.03 * k;
    }
    return p;
  },
  pickUp: (c) => {
    const p = idle(c),
      l = c.lf,
      dn = l < 7 ? sm(l / 7) : l < 13 ? 1 : 1 - backOut((l - 13) / 6),
      up = l >= 13 ? backOut((l - 13) / 6) : 0;
    if (c.view === "side") {
      p.lean = 1.05 * dn;
      p.lL = [0.25 * dn, -0.45 * dn, 0.2 * dn, 0];
      p.lR = [0.1 * dn, -0.35 * dn, 0.25 * dn, 0];
      p.aR = blendArm([lerp(0.05, -0.25, dn), 0.1, 0], [1, 1.4, 0], up);
      p.aL = [-0.15 * dn, 0.1, 0];
      p.hd = -0.15 * dn;
    } else {
      p.lL = [0.12 * dn + 0.035, 0, 0, 0.5 * dn];
      p.lR = [0.12 * dn + 0.035, 0, 0, 0.5 * dn];
      p.lookY = -0.02 * dn;
      p.hy = -0.015 * dn;
      p.aR = blendArm([0.12 + 0.1 * dn, 0.05, 0], [0.75, 1.8, 0.2], up);
      p.aL = [0.15 + 0.15 * dn, 0.1, 0];
      p.tilt = -0.05 * dn;
      p.hd = 0.08 * dn;
    }
    p.hR = l > 7 ? "fist" : "open";
    p.hsq = 1 - 0.04 * pos(wob(l - 7, 6)) * (l >= 7 ? 1 : 0);
    p.look = 0;
    return p;
  },
  throw: (c) => {
    const p = idle(c),
      l = c.lf,
      side = c.view === "side";
    const wind = l < 7 ? sm(l / 7) : 0,
      rel = l >= 7 && l < 10 ? (l - 7) / 3 : l >= 10 ? 1 : 0,
      fol = l >= 10 ? backOut((l - 10) / 8) : 0;
    if (side) {
      const back = [-1.2, 1, 0.3],
        out = [1.7, 0.05, 0],
        fin = [0.5, 0.15, 0];
      p.aR = l < 7 ? blendArm([0.05, 0.1, 0], back, wind) : l < 10 ? blendArm(back, out, rel) : blendArm(out, fin, cl(fol));
      p.lean = l < 7 ? -0.12 * wind : l < 10 ? lerp(-0.12, 0.2, rel) : lerp(0.2, 0.06, cl(fol));
      p.lL = [0.25 * (l >= 7 ? 1 : wind), -0.1, 0, 0];
      p.lR = [-0.2 * (l >= 7 ? 1 : wind), -0.05, 0, 0];
    } else {
      const back = [2.7, 1.2, 0.3],
        out = [1.9, 0.1, 0],
        fin = [0.2, 0.3, 0];
      p.aR = l < 7 ? blendArm([0.1, 0.1, 0], back, wind) : l < 10 ? blendArm(back, out, rel) : blendArm(out, fin, cl(fol));
      p.tilt = l < 7 ? 0.08 * wind : l < 10 ? lerp(0.08, -0.1, rel) : lerp(-0.1, -0.02, cl(fol));
      p.turn = 0.2 * (l >= 7 ? 1 : 0);
    }
    p.hR = l >= 8 ? "open" : "fist";
    p.aL = side ? [0.4 * wind - 0.2 * rel, 0.3, 0] : [0.35 + 0.2 * wind, 0.3, 0];
    p.hd = l < 7 ? 0.05 * wind : -0.05 * (1 - cl(fol));
    p.hsq = 1 + 0.04 * Math.sin(Math.PI * rel);
    return p;
  },
  nod: (c) => {
    const p = idle(c),
      l = c.lf,
      k = l < 12 ? Math.sin((Math.PI * (l % 6)) / 6) * (l < 6 ? 1 : 0.7) : 0;
    p.hy -= 0.03 * k;
    p.lookY -= 0.012 * k;
    p.hsq = 1 - 0.03 * k;
    return p;
  },
};
function blendArm(a, b, k) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}
function applyGrip(p, c, view, dir, cam, S) {
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]),
    h = c.hold,
    sc = (h.sc ?? 1) * CART_K,
    k = h.k ?? 1;
  if (k <= 0) return;
  const side = view === "side",
    sq = Math.sqrt(p.sq),
    sx = (dir * S) / sq,
    sy = S * p.sq;
  const drop = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y,
    tr = -p.lean + p.tilt;
  const right = [Math.cos(yaw), -Math.sin(yaw)],
    r = h.ry;
  const hx = h.p[0] - 0.3 * sc * Math.cos(r),
    hz = h.p[2] + 0.3 * sc * Math.sin(r),
    bz = [Math.sin(r), Math.cos(r)];
  const local = (t) => {
    let wx = hx + bz[0] * t * sc,
      wz = hz + bz[1] * t * sc,
      wy = 1 * sc;
    const nx = Math.sin(yaw),
      nz = Math.cos(yaw),
      den = (wx - cam.x) * nx + (wz - cam.z) * nz;
    if (Math.abs(den) > 1e-4) {
      const k2 = Math.min(3, Math.max(0.3, ((c.p[0] - cam.x) * nx + (c.p[2] - cam.z) * nz) / den));
      wx = cam.x + (wx - cam.x) * k2;
      wz = cam.z + (wz - cam.z) * k2;
      wy = cam.y + (wy - cam.y) * k2;
    }
    wx -= c.p[0];
    wz -= c.p[2];
    const x = (wx * right[0] + wz * right[1]) / sx - p.x,
      y = (wy + 0.03) / sy - hipY;
    return [x * Math.cos(-tr) - y * Math.sin(-tr), x * Math.sin(-tr) + y * Math.cos(-tr)];
  };
  let a = local(-0.12),
    b = local(0.12);
  if (a[0] > b[0]) [a, b] = [b, a];
  if (side) {
    a = b = local(0);
  }
  const solve = (t, s, shx, st) => {
    const [u, e] = ik(s * t[0], t[1], s * shx, SK.SY * p.tsy + p.sh, SK.UA * st, SK.FA * st, side ? -1 : 1);
    return [u, e, 0];
  };
  const hL = solve(a, side ? 1 : -1, side ? -0.025 : -SK.SX, p.stL),
    hR = solve(b, 1, side ? 0.02 : SK.SX, p.stR);
  p.aL = blendArm(p.aL, hL, k);
  p.aR = blendArm(p.aR, hR, k);
  p.hL = p.hR = "fist";
}
function applyCarry(p, c, view, S) {
  const side = view === "side",
    sy = S * p.sq,
    tr = -p.lean + p.tilt;
  const drop = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const rot = (x, y, a2) => [x * Math.cos(a2) - y * Math.sin(a2), x * Math.sin(a2) + y * Math.cos(a2)];
  const shx = side ? 0.02 : SK.SX,
    shY = SK.SY * p.tsy + p.sh,
    a = p.aR,
    st = p.stR;
  const sh = rot(shx, shY, tr);
  let ang = tr + a[0];
  const el = rot(0, -SK.UA * st, ang);
  ang += a[1];
  const wr = rot(0, -SK.FA * st, ang);
  ang += a[2];
  const hd = rot(0, -0.035, ang);
  const hx = sh[0] + el[0] + wr[0] + hd[0],
    hy = hipY + sh[1] + el[1] + wr[1] + hd[1];
  const need = 0.34 + (0.02 - c.p[1]) / sy;
  if (hy >= need) return;
  const ty = need + 0.035 - hipY,
    t = rot(hx, ty, -tr);
  const [u, e] = ik(t[0], t[1], shx, shY, SK.UA * st, SK.FA * st, side ? -1 : 1);
  p.aR = [u, e, 0];
}
function viseme(f, s) {
  const k = Math.floor((f + s * 5) / 3),
    h = hash(k * 7.13 + s);
  if (Math.floor((f + s * 11) / 3) % 6 === 5) return "M";
  return h < 0.12 ? "M" : h < 0.55 ? "A" : h < 0.8 ? "E" : "O";
}
function computePose(c, f, view, dir, cam) {
  const L = LOOKS[c.who],
    s = c.seed ?? c.who.length * 1.37 + c.p[0] * 3.1 + c.p[2] * 1.7;
  const ctx = { f, t: f / 30, lf: c.lf ?? f, s, view, pace: c.pace ?? 1.45, dir, pointUp: !!c.pointUp, scale: L.scale ?? 1 };
  let p = ACTS[c.act ?? "idle"](ctx);
  p.expr = c.expr ?? "neutral";
  if (c.from && (c.k ?? 1) < 1) {
    const q = ACTS[c.from.act]({ ...ctx, lf: 999 });
    q.expr = c.from.expr ?? p.expr;
    p = blend(q, p, sm(c.k ?? 1));
  }
  if (c.talk) {
    p.vis = viseme(f, s);
    p.hd += 0.03 * Math.sin(f * 0.37 + s);
    p.hy += 0.005 * Math.abs(Math.sin(f * 0.5 + s));
    p.brow += 0.012 * Math.pow(pos(Math.sin(f * 0.21 + s)), 3);
  }
  if (c.hold && cam) applyGrip(p, c, view, dir, cam, L.scale ?? 1);
  if (c.basket && !c.hold) applyCarry(p, c, view, L.scale ?? 1);
  const lfa = c.lf ?? f,
    act = c.act ?? "idle";
  const sitK = act === "sitDown" ? (lfa < 2 ? 0 : backOut((lfa - 2) / 7)) : act === "standUp" ? 1 - sm((lfa - 3) / 6) : c.sit ? 1 : 0;
  if (sitK > 0) {
    const dr = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
    const stand = Math.max(dr(p.lL), dr(p.lR)) + p.y,
      k = cl(sitK);
    const sL = view === "side" ? [1.45, -1.4, 0, 0] : [0.16, 0, 0, 0.82],
      sR = view === "side" ? [1.4, -1.35, 0, 0] : [0.16, 0, 0, 0.82];
    p.lL = p.lL.map((v, i) => lerp(v, sL[i], k));
    p.lR = p.lR.map((v, i) => lerp(v, sR[i], k));
    p.y += lerp(stand, SEAT_HIP, sitK) - Math.max(dr(p.lL), dr(p.lR));
  }
  if (c.lf !== void 0 && c.lf >= 1 && c.lf < 3 && BLINK_ON.has(act)) p.blink = true;
  if (view !== "side") {
    let g = null;
    if (c.gaze === "cam") g = 0;
    else if (c.gaze && cam) {
      const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]),
        dx = (c.gaze[0] - c.p[0]) * Math.cos(yaw) - (c.gaze[2] - c.p[2]) * Math.sin(yaw);
      g = cl(dx / 0.9, -1, 1) * dir * (view === "back" ? -1 : 1);
    }
    const a = c.from && (c.k ?? 1) < 1 ? sm(c.k ?? 1) : 1;
    if (g !== null) {
      p.look = lerp(p.look, g, a);
      p.turn = lerp(p.turn, 0.55 * g, a);
      p.hd += -0.13 * g + (c.gaze === "cam" ? 0.05 * (hash(s) - 0.5) : 0);
    } else {
      const d0 = hash(s * 1.9) > 0.5 ? 1 : -1;
      p.turn += 0.22 * d0;
      p.look += 0.35 * d0;
      p.hd += -0.05 * d0;
    }
  }
  if (c.look !== void 0) p.look = c.look;
  if (c.turn !== void 0) p.turn = c.turn;
  if (c.sweat) p.sweat = 1;
  return p;
}
var SEAT_HIP = 0.5;
var BLINK_ON = new Set(["point", "lookSide", "shout", "think", "wave", "present", "shrug", "nod", "throw", "pickUp", "standUp", "sitDown"]);
var NOINK = 3;
var unit = new THREE.PlaneGeometry(1, 1);
var blobGeo = new THREE.CircleGeometry(1, 28);
var blobMat = new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.26, depthWrite: false });
var mats = new Map();
var TINT = new THREE.Color("#ffffff");
var FAR = 0.74;
var FACE_LIT = 0.2;
var WHITE = new THREE.Color("#ffffff");
var isFace = (k) => /^(head|eyes|brows|mouth|acc)/.test(k);
var tintOf = (m, k) => {
  const far = k.endsWith("#far");
  if (isFace(k))
    m.color
      .copy(WHITE)
      .lerp(TINT, FACE_LIT)
      .multiplyScalar(far ? 0.93 : 1);
  else m.color.copy(TINT).multiplyScalar(far ? FAR : 1);
};
function setCharTint(c) {
  TINT.copy(c);
  mats.forEach((m, k) => tintOf(m, k));
}
var BRIM = { fedora: { y: 0.58, R: 1.42 }, boater: { y: 0.58, R: 1.34 }, cap: { y: 0.36, R: 1.28 }, cloche: { y: 0.32, R: 1.15 } };
function faceDims(p) {
  const m = /^(head|hat):([a-z0-9]+):(front|side|back)(\|inkM)?$/.exec(p.key);
  if (!m) return null;
  const who = m[2],
    L = LOOKS[who],
    k = L.headK ?? 1,
    S = SHAPES[who];
  const brim = m[1] === "head" && L.hat && m[3] !== "back" ? BRIM[L.hat] : void 0;
  return { w: p.w, h: p.h, ax: p.ax, ay: p.ay, rx: SK.RX * k * S.w, ry: SK.RY * k * S.h, kind: m[1], brim };
}
function mat(p, far = false) {
  const k = p.key + (far ? "#far" : "");
  let m = mats.get(k);
  if (!m) {
    const fd = faceDims(p);
    m = fd
      ? faceMaterial(p.tex, fd, !isFace(k))
      : new THREE.MeshBasicMaterial({ map: p.tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: !isFace(k) });
    tintOf(m, k);
    mats.set(k, m);
  }
  return m;
}
var Part = ({ p, x = 0, y = 0, z = 0, sx = 1, sy = 1, far }) => (
  <mesh
    geometry={unit}
    material={mat(p, far)}
    position={[(p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z]}
    scale={[p.w * sx, p.h * sy, 1]}
    layers={NOINK}
  />
);
var IF = ({ t, sy = 1, far, z = 0 }) => (
  <>
    <Part p={t.ink} sy={sy} far={far} z={z} />
    <Part p={t.fill} sy={sy} far={far} z={z + 0.0015} />
  </>
);
var ZT = {
  front: { lL: 0, lR: 4e-4, body: 0.012, aL: 0.02, aR: 0.026, head: 0.036 },
  side: { lL: -0.009, lR: 0.004, body: 0.012, aL: -0.004, aR: 0.026, head: 0.036 },
  back: { lL: 0, lR: 4e-4, body: 0.012, aL: 0.003, aR: 0.006, head: 0.036 },
};
var Character = ({ c, f, cam, vel }) => {
  const L = LOOKS[c.who],
    S = L.scale ?? 1,
    hk = L.headK ?? 1,
    big = !!L.bigArms;
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  let view = c.view && c.view !== "auto" ? c.view : "front",
    dir = c.dir ?? 1;
  const sp = vel ? Math.hypot(vel.x, vel.z) : 0;
  if (vel && sp > 0.0015) {
    const vx = (vel.x * Math.cos(yaw) - vel.z * Math.sin(yaw)) / sp,
      vz = (vel.x * Math.sin(yaw) + vel.z * Math.cos(yaw)) / sp;
    if (!c.view || c.view === "auto") view = Math.abs(vx) > 0.6 ? "side" : vz >= 0 ? "front" : "back";
    if (c.dir === void 0) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== "side" && c.dir === void 0) dir = 1;
  const p = computePose(c, f, view, dir, cam);
  const side = view === "side",
    back = view === "back",
    sg = side ? 1 : -1,
    Z = ZT[view];
  setInkFlip(dir);
  const thigh = limbTex("leg", SK.T),
    shin = limbTex("shin", SK.S),
    foot = footTex(side ? "side" : "front", L.shoe ?? "#2a1d1a", L.outfit === "dress");
  const ua = limbTex(big ? "bigU" : "arm", SK.UA, FACE),
    fa = limbTex(big ? "bigF" : "fore", SK.FA, FACE);
  const ex = EXPR[p.expr],
    eyeK = p.blink && ex.e !== "closed" && ex.e !== "happy" ? (ex.e === "wink" ? "wink" : "blink") : ex.e;
  const drop = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const torsoRot = -p.lean + p.tilt;
  const leg = (l, s, x, z, far) => (
    <group position={[x, 0, z]} rotation={[0, 0, s * l[0]]}>
      <IF t={thigh} sy={1 - l[3]} far={far} />
      <group position={[0, -SK.T * (1 - l[3]), 0]} rotation={[0, 0, s * l[1]]}>
        <IF t={shin} far={far} />
        <group position={[0, -SK.S, 0]} rotation={[0, 0, -s * (l[0] + l[1]) + s * l[2]]}>
          <IF t={foot} far={far} z={2e-4} />
        </group>
      </group>
    </group>
  );
  const arm = (a, s, x, z, far, st, hand, basket, item) => {
    const ht = handTex(item ? "fist" : hand, big, FACE),
      comp = -(torsoRot + s * (a[0] + a[1] + a[2]));
    return (
      <group position={[x, SK.SY * p.tsy + p.sh, z]} rotation={[0, 0, s * a[0]]}>
        <IF t={ua} sy={st} far={far} />
        <group position={[0, -SK.UA * st, 0]} rotation={[0, 0, s * a[1]]}>
          <IF t={fa} sy={st} far={far} />
          <group position={[0, -SK.FA * st, 0]} rotation={[0, 0, s * a[2]]}>
            <IF t={ht} far={far} z={4e-4} />
            {basket && (
              <group rotation={[0, 0, comp + p.swing]}>
                <Part p={basketTex()} z={-0.0012} far={far} />
              </group>
            )}
            {item && (
              <group rotation={[0, 0, comp + p.swing * 0.5]}>
                <Part p={itemTex(item)} z={-6e-4} far={far} />
              </group>
            )}
          </group>
        </group>
      </group>
    );
  };
  const shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX],
    hipx = side ? [-0.012, 0.012] : [-SK.HX, SK.HX];
  const turn = side ? 1.15 : p.turn,
    rx = SK.RX * hk,
    ry = SK.RY * hk;
  const hat = hatTex(c.who, view);
  const drip = (f * 0.004) % 0.09;
  const el = (
    <group position={c.p} rotation={[0, yaw, 0]}>
      <mesh geometry={blobGeo} material={blobMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} scale={[0.27 * S, 0.15 * S, 1]} />
      <group scale={[(dir * S) / Math.sqrt(p.sq), S * p.sq, S]}>
        {}
        <group position={[0, 0.13 * Math.abs(Math.sin(p.rz)), 0]} rotation={[0, 0, -p.rz]}>
          <group position={[0, hipY, 0]}>
            {leg(p.lL, sg, hipx[0], Z.lL, side)}
            {leg(p.lR, 1, hipx[1], Z.lR, false)}
            <group position={[p.x, 0, 0]} rotation={[0, 0, torsoRot]}>
              <Part p={bodyTex(c.who, view)} z={Z.body} sy={p.tsy} />
              {arm(p.aL, sg, shx[0], Z.aL, side, p.stL, p.hL, false, c.itemL)}
              {arm(p.aR, 1, shx[1], p.fr > 0.5 ? Z.head + 0.014 : Z.aR, false, p.stR, p.hR, !!c.basket, c.item)}
              <group position={[0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, Z.head]} rotation={[0, 0, p.hd]}>
                <group position={[0, SK.HC * hk, 0]} scale={[1 + 0.9 * (1 - p.hsq), p.hsq, 1]}>
                  <Part p={headTex(c.who, view)} />
                  {}
                  {!back && (
                    <group position={[(side ? 0.12 : 0.16) * turn * hk, p.lookY * hk, 0.002]} scale={[hk * (1 - 0.22 * Math.min(1, Math.abs(turn))), hk, 1]}>
                      <Part p={eyesTex(eyeK, p.look * 2.2)} x={p.look * 0.024} y={-0.004} z={0.001} />
                      <Part p={browsTex(ex.b)} x={p.look * 0.014} y={0.066 + p.brow} z={0.0015} />
                      <Part p={mouthTex(ex.m, p.vis)} x={p.look * 0.016 + (side ? 0.012 : 0)} y={-0.112} z={0.001} />
                      <Part p={accTex(c.who)} z={0.002} />
                    </group>
                  )}
                  {hat && <Part p={hat} y={p.hat} x={side ? 0.01 : 0} z={0.006} />}
                  {p.sweat > 0.5 && !back && <Part p={sweatTex()} x={rx * 0.92} y={ry * 0.45 - drip} z={0.008} />}
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
  setInkFlip(1);
  return el;
};
export { Character, computePose, seq, setCharTint };
