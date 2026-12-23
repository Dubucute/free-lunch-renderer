import * as THREE from "three";
import { shotAt, cl, TOTAL, oldF, realOf, span, shotEndReal, T, SHOT_REAL, END_REAL } from "../core/clock";
import { stage, velocities } from "../core/staging";
import { computePose } from "../chars/rig";
import { SK, LOOKS, CART_K } from "../chars/charparts";
import { TAKES, PROPS, KICKS, WHIPS, FLASHES } from "@story/takes";
var ASPECT = 9 / 16;
var D2R = Math.PI / 180;
var V = (x, y, z) => new THREE.Vector3(x, y, z);
var UPW = V(0, 1, 0);
var HAT_TOP = { fedora: 0.34, boater: 0.3, cloche: 0.33, cap: 0.29 };
var HAT_W = { fedora: 1.4, boater: 1.32, cloche: 1.2, cap: 1.15 };
function viewOf(c, cam, vel) {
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
  return { yaw, view, dir };
}
function charPts(c, f, cam, vel) {
  const L = LOOKS[c.who],
    S = L.scale ?? 1,
    hk = L.headK ?? 1;
  const { yaw, view, dir } = viewOf(c, cam, vel);
  const p = computePose(c, f, view, dir, cam),
    side = view === "side",
    sg = side ? 1 : -1;
  const drop = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y,
    tr = -p.lean + p.tilt;
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const to = [p.x, hipY];
  const neck = add(to, rot(0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, tr)),
    ha = tr + p.hd;
  const head = add(neck, rot(0, SK.HC * hk, ha)),
    rx = SK.RX * hk,
    ry = SK.RY * hk;
  const hp = (x, y) => add(head, rot(x, y, ha));
  const hat = L.hat,
    hairTop = L.hairStyle === "bun" ? ry + 0.09 * hk : ry + 0.02;
  const topL = hat ? Math.max(hairTop, HAT_TOP[hat] * hk + p.hat) : hairTop,
    wHalf = rx * Math.max(1.08, hat ? HAT_W[hat] : 1);
  const turn = side ? 1.15 : p.turn;
  const shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX];
  const arm = (a, s, x, st) => {
    const sh = add(to, rot(x, SK.SY * p.tsy + p.sh, tr));
    let ang = tr + s * a[0];
    const el = add(sh, rot(0, -SK.UA * st, ang));
    ang += s * a[1];
    const wr = add(el, rot(0, -SK.FA * st, ang));
    ang += s * a[2];
    return add(wr, rot(0, -0.035, ang));
  };
  const hR = arm(p.aR, 1, shx[1], p.stR),
    hL = arm(p.aL, sg, shx[0], p.stL);
  const right = V(Math.cos(yaw), 0, -Math.sin(yaw)),
    sx = (dir * S) / Math.sqrt(p.sq),
    sy = S * p.sq;
  const W = (q0) => {
    const q = rot(q0[0], q0[1], -(p.rz ?? 0));
    q[1] += 0.13 * Math.abs(Math.sin(p.rz ?? 0));
    return V(c.p[0], c.p[1], c.p[2])
      .addScaledVector(right, q[0] * sx)
      .add(V(0, q[1] * sy, 0));
  };
  return {
    head: W(head),
    top: W(hp(0, topL)),
    chin: W(hp(0, -ry - 0.01)),
    cheekL: W(hp(-wHalf, 0)),
    cheekR: W(hp(wHalf, 0)),
    eyes: W(hp(turn * 0.12 * hk, 0.01)),
    mouth: W(hp(turn * 0.12 * hk, -0.105 * hk)),
    shoulders: W(add(to, rot(0, SK.SY, tr))),
    hips: W(to),
    feet: V(c.p[0], 0, c.p[2]),
    footL: W([-0.1, 0]),
    footR: W([0.1, 0]),
    handL: W(hL),
    handR: W(hR),
    basket: c.basket ? W([hR[0], hR[1] - 0.34]) : void 0,
    rx: wHalf * S,
  };
}
var propBox = (k, arg) => {
  const [p, r] = k === "prop" ? PROPS[arg] : [arg.split(",").slice(0, 3).map(Number), +arg.split(",")[3]];
  return [p, typeof r === "number" ? [r, r, r] : r];
};
var cartBox = (c) => {
  const r = c.ry ?? 0,
    o = [],
    k = (c.sc ?? 1) * CART_K;
  for (const x of [-0.33 * k, 0.33 * k])
    for (const z of [-0.24 * k, 0.24 * k])
      for (const y of [0, 1.05 * k]) o.push(V(c.p[0] + x * Math.cos(r) + z * Math.sin(r), y, c.p[2] - x * Math.sin(r) + z * Math.cos(r)));
  return o;
};
function findPerson(st, who) {
  return st.people.findIndex((p) => p.who === who);
}
function sampleAt(sub, size, f, cam) {
  const st = stage(f),
    vel = velocities(f, st),
    pts = [];
  let anchor = V(0, 0, 0),
    na = 0,
    head,
    nChar = 0;
  const big = size === "FS" || size === "WS" || size === "EWS",
    mid = size === "MS";
  for (const s of sub) {
    const [k, arg] = s.includes(":") ? s.split(":") : ["char", s];
    if (k === "char" || k === "hand" || k === "arms") {
      const i = findPerson(st, arg);
      if (i < 0) continue;
      const q = charPts(st.people[i], f, cam, vel[i]);
      {
        const rc = q.head.clone().sub(cam).cross(UPW);
        if (q.cheekR.clone().sub(q.cheekL).dot(rc) < 0) {
          const t = q.cheekL;
          q.cheekL = q.cheekR;
          q.cheekR = t;
        }
      }
      if (k === "hand") {
        pts.push(q.handR.clone().add(V(0, 0.08, 0)), q.handR.clone().add(V(0, -0.06, 0)));
        if (q.basket) pts.push(q.basket.clone().add(V(0.17, 0, 0)), q.basket.clone().add(V(-0.17, -0.02, 0)));
        const c = q.basket ? q.handR.clone().lerp(q.basket, 0.5) : q.handR;
        anchor.add(c);
        na++;
        continue;
      }
      nChar++;
      if (!head) head = q;
      pts.push(q.top, q.chin, q.cheekL, q.cheekR);
      if (k === "arms") {
        const S = LOOKS[st.people[i].who].scale ?? 1,
          r = q.cheekR.clone().sub(q.cheekL).setY(0).normalize();
        pts.push(
          q.top
            .clone()
            .addScaledVector(r, 0.55 * S)
            .add(V(0, 0.2 * S, 0)),
          q.top
            .clone()
            .addScaledVector(r, -0.55 * S)
            .add(V(0, 0.2 * S, 0)),
          q.hips.clone().addScaledVector(r, 0.46 * S),
          q.hips.clone().addScaledVector(r, -0.46 * S),
        );
      }
      if (mid && sub.length > 1) pts.push(q.hips);
      if (big) {
        const S = LOOKS[st.people[i].who].scale ?? 1,
          r = V(q.cheekR.x - q.cheekL.x, 0, q.cheekR.z - q.cheekL.z)
            .normalize()
            .multiplyScalar(0.3 * S);
        pts.push(q.feet.clone().add(r), q.feet.clone().sub(r), q.hips.clone().add(r), q.hips.clone().sub(r));
      }
      anchor.add(q.head);
      na++;
    } else if (k === "car") {
      const c = st.cars[+arg];
      if (!c) continue;
      const r = c.ry ?? 0;
      for (const x of [-2.1, 2.1])
        for (const z of [-0.9, 0.9])
          for (const y of [0, 1.66]) pts.push(V(c.p[0] + x * Math.cos(r) + z * Math.sin(r), y, c.p[2] - x * Math.sin(r) + z * Math.cos(r)));
      anchor.add(V(c.p[0], 0.9, c.p[2]));
      na++;
    } else if (k === "meter") {
      const c = st.meters[+arg];
      if (!c) continue;
      for (const y of [0, 1.45]) for (const d of [-0.14, 0.14]) pts.push(V(c.p[0] + d, y, c.p[2]), V(c.p[0], y, c.p[2] + d));
      anchor.add(V(c.p[0], 1, c.p[2]));
      na++;
    } else if (k === "cart") {
      const c = st.carts[+arg];
      if (!c) continue;
      const b = cartBox(c);
      pts.push(...b);
      anchor.add(V(c.p[0], 0.55 * (c.sc ?? 1) * CART_K, c.p[2]));
      na++;
    } else {
      const [p, h] = propBox(k, arg);
      for (const d of [
        [h[0], 0, 0],
        [-h[0], 0, 0],
        [0, h[1], 0],
        [0, -h[1], 0],
        [0, 0, h[2]],
        [0, 0, -h[2]],
      ])
        pts.push(V(p[0] + d[0], p[1] + d[1], p[2] + d[2]));
      anchor.add(V(...p));
      na++;
    }
  }
  if (na) anchor.multiplyScalar(1 / na);
  return { pts, anchor, head, nChar };
}
var SINGLE = { ECU: [1, 0.95], CU: [0.8, 0.85], MCU: [0.6, 0.8], MS: [0.46, 0.76] };
var RECT_SINGLE_BIG = { FS: [-0.8, 0.8, -0.8, 0.7], WS: [-0.5, 0.5, -0.62, 0.1], EWS: [-0.3, 0.3, -0.5, -0.1] };
var RECT_GROUP = {
  ECU: [-0.95, 0.95, -0.45, 0.85],
  CU: [-0.86, 0.86, -0.5, 0.8],
  MCU: [-0.76, 0.76, -0.45, 0.78],
  MS: [-0.66, 0.66, -0.6, 0.74],
  FS: [-0.8, 0.8, -0.82, 0.72],
  WS: [-0.48, 0.48, -0.6, 0.3],
  EWS: [-0.3, 0.3, -0.45, 0.15],
};
function rectFor(size, single, k, sx = 0, sy = 0) {
  let r;
  if (single && SINGLE[size]) {
    const [hw, top] = SINGLE[size];
    r = [-hw, hw, top - 6, top];
  } else r = (single && RECT_SINGLE_BIG[size]) || RECT_GROUP[size];
  if (single && SINGLE[size]) return [r[0] * k + sx, r[1] * k + sx, r[2] + sy, r[3] + sy];
  const cx = (r[0] + r[1]) / 2 + sx,
    cy = (r[2] + r[3]) / 2 + sy,
    hx = ((r[1] - r[0]) / 2) * k,
    hy = ((r[3] - r[2]) / 2) * k;
  return [cx - hx, cx + hx, cy - hy, cy + hy];
}
var ARMS = { CU: [-0.97, 0.97, -1.2, 0.9], MCU: [-0.96, 0.96, -1, 0.86], MS: [-0.9, 0.9, -0.66, 0.84], FS: [-0.7, 0.7, -0.35, 0.82] };
function rectArms(size, k, sx = 0, sy = 0) {
  const r = ARMS[size] ?? RECT_GROUP[size],
    cx = (r[0] + r[1]) / 2 + sx,
    cy = (r[2] + r[3]) / 2 + sy,
    hx = ((r[1] - r[0]) / 2) * k,
    hy = ((r[3] - r[2]) / 2) * k;
  return [cx - hx, cx + hx, cy - hy, cy + hy];
}
var basis = (az, el) => {
  const u = V(Math.sin(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R), Math.cos(az * D2R) * Math.cos(el * D2R));
  const fwd = u.clone().negate(),
    right = fwd.clone().cross(UPW).normalize(),
    up = right.clone().cross(fwd);
  return { fwd, right, up };
};
function solveFit(pts, anchor, B, fov, r, alignTop = false) {
  const Tt = Math.tan((fov * D2R) / 2),
    a = pts.map((p) => {
      const d2 = p.clone().sub(anchor);
      return [d2.dot(B.right), d2.dot(B.up), d2.dot(B.fwd)];
    });
  const zmin = Math.min(...a.map((q) => q[2])),
    zmean = a.reduce((s, q) => s + q[2], 0) / a.length;
  let d = 3,
    ox = 0,
    oy = 0;
  for (let it = 0; it < 14; it++) {
    d = Math.max(d, 0.25 - zmin);
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const q of a) {
      const z = q[2] + d,
        nx = (q[0] - ox) / (z * Tt * ASPECT),
        ny = (q[1] - oy) / (z * Tt);
      x0 = Math.min(x0, nx);
      x1 = Math.max(x1, nx);
      y0 = Math.min(y0, ny);
      y1 = Math.max(y1, ny);
    }
    const s = Math.max((x1 - x0) / (r[1] - r[0]), (y1 - y0) / (r[3] - r[2]));
    const zc = zmean + d;
    ox += ((x0 + x1) / 2 - (r[0] + r[1]) / 2) * zc * Tt * ASPECT;
    oy += (alignTop ? y1 - r[3] : (y0 + y1) / 2 - (r[2] + r[3]) / 2) * zc * Tt;
    d = zc * s - zmean;
  }
  d = Math.max(d, 0.25 - zmin);
  const C = anchor.clone().addScaledVector(B.fwd, -d).addScaledVector(B.right, ox).addScaledVector(B.up, oy);
  return { C, d };
}
var CREEP = 2.5;
var ARC_DRIFT = 5;
var WH = 3 / 30;
var whipAmt = (rt) => {
  for (const w of WHIPS) {
    const d = rt - w.t;
    if (d >= -WH && d < 0) {
      const u = (d + WH + 1 / 30) / WH;
      return { ang: w.s * 0.6 * u * u, blur: 10 * u * u };
    }
    if (d >= 0 && d < WH) {
      const u = 1 - (d + 1 / 30) / WH;
      return { ang: -w.s * 0.6 * u * u, blur: 10 * u * u };
    }
  }
  return { ang: 0, blur: 0 };
};
var flashAt = (rt) => {
  for (const x of FLASHES) {
    const d = Math.floor((rt - x.t) * 30 + 1e-6);
    if (d >= 0 && d < 4) return x.a * [1, 0.55, 0.25, 0.08][d];
  }
  return 0;
};
var DOF = { ECU: 30, CU: 28, MCU: 22, MS: 17, FS: 12, WS: 7, EWS: 3 };
var easeF = (k, u) => {
  u = cl(u);
  if (k === "ref") u = Math.pow(u, 0.8);
  return k === "lin" ? u : k === "out" ? 1 - (1 - u) * (1 - u) : k === "in" ? u * u : u * u * (3 - 2 * u);
};
var DUR0 = { whip: 0.3, fly: 1.4, swoop: 1.6, snapzoom: 0.27 };
var rampE = (u, r = {}) => {
  u = cl(u);
  const p = cl(r.peak ?? 0.4, 0.05, 0.95),
    k = Math.max(1, r.k ?? 2.2);
  return u < p ? p * Math.pow(u / p, k) : 1 - (1 - p) * Math.pow((1 - u) / (1 - p), k);
};
var bell = (u) => {
  u = cl(u);
  return Math.sin(Math.PI * u) ** 2;
};
var t0Of = (t) => (SHOT_REAL[t.name] !== void 0 && Math.abs(SHOT_REAL[t.name] - t.keys[0].at) < 1e-6 ? span(t.name)[0] : t.keys[0].at);
var TK = TAKES.map((t, i) => ({
  ...t,
  t0: t0Of(t),
  t1: i + 1 < TAKES.length ? t0Of(TAKES[i + 1]) : END_REAL + 1 / 30,
  ks: t.keys.map((k, j) => {
    const ts = j === 0 ? t0Of(t) : k.at - (k.lead ?? 0.15);
    return { s: j === 0 ? k : { settle: [0, 0.01], ...k }, ts, te: j === 0 ? ts : ts + (k.dur ?? DUR0[k.move ?? "arc"] ?? 0.8) };
  }),
}));
var takeAt = (rt) => {
  let i = 0;
  while (i + 1 < TK.length && TK[i + 1].t0 <= rt + 1e-6) i++;
  return TK[i];
};
function takeState(rt) {
  const tk = takeAt(rt);
  let j = 0;
  while (j + 1 < tk.ks.length && tk.ks[j + 1].ts <= rt + 1e-6) j++;
  const moving = j > 0 && rt < tk.ks[j].te,
    u = moving ? (rt - tk.ks[j].ts) / Math.max(0.001, tk.ks[j].te - tk.ks[j].ts) : 1;
  return { tk, j, moving, u };
}
var CUTS = TK.slice(1).map((t) => t.t0);
var WHIP_EDITS = TK.flatMap((t) => t.ks.filter((k) => k.s.move === "whip").map((k) => (k.ts + k.te) / 2));
function smoothed(s, rt, shot, cam) {
  const [a, b] = span(shot),
    h = Math.max(0, Math.round((s.track ?? 10) / 2)),
    W = Array.from({ length: 2 * h + 1 }, (_, j) => h + 1 - Math.abs(j - h)),
    need = s.sub.length;
  const ok = (q) => q.pts.length > 0 && q.nChar + countNon(q, s) >= 1;
  let out = null,
    ws = 0,
    n0 = -1;
  W.forEach((w, j) => {
    const t = cl(rt + (j - h) * (2 / 30), a, b),
      q = sampleAt(s.sub, s.size, oldF(t), cam);
    if (!ok(q)) return;
    if (!out) {
      out = { pts: q.pts.map((p) => p.clone().multiplyScalar(w)), anchor: q.anchor.clone().multiplyScalar(w), head: q.head, nChar: q.nChar };
      n0 = q.pts.length;
      ws = w;
      return;
    }
    if (q.pts.length !== n0) return;
    q.pts.forEach((p, i) => out.pts[i].addScaledVector(p, w));
    out.anchor.addScaledVector(q.anchor, w);
    ws += w;
  });
  if (!out) {
    for (let d = 1 / 30; d < 2; d += 1 / 30)
      for (const t of [rt + d, rt - d]) {
        if (t < 0 || t > END_REAL) continue;
        const q = sampleAt(s.sub, s.size, oldF(t), cam);
        if (ok(q)) return q;
      }
    return sampleAt(s.sub, s.size, oldF(rt), cam);
  }
  const o = out;
  o.pts.forEach((p) => p.multiplyScalar(1 / ws));
  o.anchor.multiplyScalar(1 / ws);
  void need;
  return o;
}
var countNon = (q, s) => (s.sub.some((x) => x.includes(":")) ? 1 : 0);
function frameAt(s, rt, u, lt, shot) {
  const e = easeF(s.ease, u);
  const az = s.az + (s.arc ?? (s.pan ? 0 : ARC_DRIFT * (Math.round(s.at * 7) % 2 ? 1 : -1))) * e,
    el = s.el + (s.crane ?? 0) * e,
    fov = s.fov + ((s.fov1 ?? s.fov) - s.fov) * e;
  const st = s.settle ?? [0.06, 0.45],
    ks = 1 - st[0] * (1 - easeF("out", lt / Math.max(0.01, st[1])));
  const k = (1 + Math.min(0.2, ((s.push ?? 1.05) - 1) * (s.sub[0].startsWith("arms:") ? 1 : CREEP)) * e) * ks;
  const B = basis(az, el);
  const smp0 = sampleAt(s.sub, s.size, oldF(rt), V(0, 0, 0)),
    guess0 = smp0.pts.length ? smp0.anchor : null;
  const smp = smoothed(s, rt, shot, guess0 ? guess0.clone().addScaledVector(B.fwd, -3) : V(0, 1, 12));
  const arms = s.sub.length === 1 && s.sub[0].startsWith("arms:");
  const single = smp.nChar === 1 && s.sub.length === 1 && !arms;
  const r = arms ? rectArms(s.size, k, s.sx ?? 0, s.sy ?? 0) : rectFor(s.size, single, k, s.sx ?? 0, s.sy ?? 0);
  const { C } = solveFit(smp.pts, smp.anchor, B, fov, r, single && !!SINGLE[s.size]);
  return { C, B, fov, anchor: smp.anchor, el, az };
}
var cache = new Map();
function heldAt(tk, j, rt) {
  const k = tk.ks[j],
    s = k.s,
    t1 = j + 1 < tk.ks.length ? tk.ks[j + 1].ts : tk.t1,
    shot = shotAt(oldF(rt)).name;
  const u = (rt - k.ts) / Math.max(1 / 30, t1 - k.ts),
    lt = rt - k.ts;
  let F = frameAt(s, rt, u, lt, shot);
  let p = F.C.clone(),
    fwd = F.B.fwd.clone();
  if (s.pan) {
    const key = tk.name + j;
    let F0 = cache.get(key);
    if (!F0) {
      F0 = frameAt(s, k.ts, 0, 0, shotAt(oldF(k.ts)).name);
      cache.set(key, F0);
    }
    const look0 = F0.C.clone().addScaledVector(F0.B.fwd, F0.anchor.clone().sub(F0.C).dot(F0.B.fwd));
    p = F0.C.clone();
    fwd = F.anchor.clone().add(look0.sub(F0.anchor)).sub(p).normalize();
    const dS = F.C.distanceTo(F.anchor),
      dP = p.distanceTo(F.anchor);
    F = { ...F, fov: (2 * Math.atan((Math.tan((F.fov * D2R) / 2) * dS) / dP)) / D2R };
  }
  const aim = p.clone().addScaledVector(fwd, Math.max(0.3, F.anchor.clone().sub(p).dot(fwd)));
  return { p, fwd, fov: F.fov, anchor: aim, az: F.az, el: F.el };
}
var angLerp = (a, b, e) => {
  let d = ((((b - a) % 360) + 540) % 360) - 180;
  return a + d * e;
};
var dirOf = (az, el) => basis(az, el).fwd;
function zoomFrom(tk, j, rt, B) {
  const key = "zoom" + tk.name + j;
  let A0 = zcache.get(key);
  if (!A0) {
    A0 = heldAt(tk, j - 1, tk.ks[j].ts);
    zcache.set(key, A0);
  }
  const dS = B.p.distanceTo(B.anchor),
    dP = A0.p.distanceTo(B.anchor),
    fwd = B.anchor.clone().sub(A0.p).normalize();
  return {
    p: A0.p.clone(),
    fwd,
    fov: (2 * Math.atan((Math.tan((B.fov * D2R) / 2) * dS) / Math.max(0.3, dP))) / D2R,
    anchor: B.anchor.clone(),
    az: B.az,
    el: B.el,
  };
}
var zcache = new Map();
function solvedAt(rt) {
  const { tk, j, moving, u } = takeState(rt);
  let B = heldAt(tk, j, rt);
  const s = tk.ks[j].s,
    mv = s.move ?? "arc";
  if (j > 0 && mv === "snapzoom") {
    const Z = zoomFrom(tk, j, rt, B);
    if (!moving) {
      if (s.over) {
        const v = cl((rt - tk.ks[j].te) / 0.35);
        Z.fov *= 1 - s.over * bell(v) * (1 - v);
      }
      return { ...Z, u: 1, moving, j };
    }
    const A2 = heldAt(tk, j - 1, rt),
      e2 = rampE(u, s.ramp ?? { peak: 0.5, k: 2.4 });
    const aim2 = A2.anchor.clone().lerp(Z.anchor, e2),
      fwd2 = aim2.clone().sub(Z.p).normalize();
    const fA = A2.fov;
    return {
      p: A2.p.clone().lerp(Z.p, e2),
      fwd: fwd2,
      fov: Math.exp(Math.log(fA) + (Math.log(Z.fov) - Math.log(fA)) * e2),
      anchor: aim2,
      az: Z.az,
      el: Z.el,
      u,
      moving,
      move: mv,
      j,
    };
  }
  if (!moving) return { ...B, u: 1, moving, j };
  const A = heldAt(tk, j - 1, rt),
    e = s.ramp ? rampE(u, s.ramp) : easeF("ref", u);
  const lerpV = (a, b, t) => a.clone().lerp(b, t);
  const dA = A.p.distanceTo(A.anchor),
    dB = B.p.distanceTo(B.anchor);
  if (mv === "arc" || mv === "pullpush") {
    const az = angLerp(A.az, B.az, e),
      el = A.el + (B.el - A.el) * e,
      fwd0 = dirOf(az, el);
    const fA = A.fwd.clone().sub(dirOf(A.az, A.el)),
      fB = B.fwd.clone().sub(dirOf(B.az, B.el));
    const fwd2 = fwd0
      .add(fA.multiplyScalar(1 - e))
      .add(fB.multiplyScalar(e))
      .normalize();
    let d = Math.exp(Math.log(dA) + (Math.log(dB) - Math.log(dA)) * e);
    if (mv === "pullpush") d *= 1 + (s.bump ?? 0.5) * Math.sin(Math.PI * e);
    const aim2 = lerpV(A.anchor, B.anchor, e);
    return { p: aim2.clone().addScaledVector(fwd2, -d), fwd: fwd2, fov: A.fov + (B.fov - A.fov) * e, anchor: aim2, az, el, u, moving, move: mv, j };
  }
  if (mv === "fly") {
    const r = s.ramp ?? { peak: 0.45, k: 2.4 },
      ep2 = rampE(u, r),
      ea2 = rampE(u / 0.55, { peak: 0.4, k: 2.2 });
    const len = A.p.distanceTo(B.p),
      dir = B.p.clone().sub(A.p).normalize(),
      sideV = dir.clone().cross(UPW).normalize();
    const ctrl = A.p
      .clone()
      .lerp(B.p, 0.5)
      .add(V(0, s.lift ?? 0.18 * len, 0))
      .addScaledVector(sideV, s.side ?? 0);
    const q = 1 - ep2,
      p2 = A.p
        .clone()
        .multiplyScalar(q * q)
        .addScaledVector(ctrl, 2 * q * ep2)
        .addScaledVector(B.p, ep2 * ep2);
    const an = s.antic ?? 0.06,
      ov = s.over ?? 0.05;
    p2.addScaledVector(A.anchor.clone().sub(A.p), -an * bell(u / 0.22));
    p2.addScaledVector(B.anchor.clone().sub(B.p), ov * bell((u - 0.62) / 0.38));
    const aim2 = lerpV(A.anchor, B.anchor, ea2),
      fwd2 = aim2.clone().sub(p2).normalize();
    const turn = Math.sign(A.fwd.clone().cross(B.fwd).y || 1);
    return {
      p: p2,
      fwd: fwd2,
      fov: A.fov + (B.fov - A.fov) * ep2,
      anchor: aim2,
      az: angLerp(A.az, B.az, ea2),
      el: A.el + (B.el - A.el) * ea2,
      u,
      moving,
      move: mv,
      j,
      roll: (s.bank ?? 0) * D2R * Math.sin(Math.PI * ep2) * -turn,
    };
  }
  if (mv === "swoop") {
    const r = s.ramp ?? { peak: 0.4, k: 2.4 },
      e1 = rampE(u, r),
      eD = rampE(cl((u - 0.15) / 0.85), { peak: 0.45, k: 2.4 });
    const az = angLerp(A.az, B.az, e1),
      el = A.el + (B.el - A.el) * e1 + (s.lift ?? 12) * Math.sin(Math.PI * e1) * (1 - 0.35 * e1),
      fwd0 = dirOf(az, el);
    const fA = A.fwd.clone().sub(dirOf(A.az, A.el)),
      fB = B.fwd.clone().sub(dirOf(B.az, B.el));
    const fwd2 = fwd0
      .add(fA.multiplyScalar(1 - e1))
      .add(fB.multiplyScalar(e1))
      .normalize();
    let d = Math.exp(Math.log(dA) + (Math.log(dB) - Math.log(dA)) * eD);
    d *= 1 + (s.antic ?? 0) * bell(u / 0.22) - (s.over ?? 0.04) * bell((u - 0.62) / 0.38);
    const aim2 = lerpV(A.anchor, B.anchor, e1);
    return {
      p: aim2.clone().addScaledVector(fwd2, -d),
      fwd: fwd2,
      fov: A.fov + (B.fov - A.fov) * e1,
      anchor: aim2,
      az,
      el,
      u,
      moving,
      move: mv,
      j,
      roll: (s.bank ?? 0) * D2R * Math.sin(Math.PI * e1) * Math.sign(((((B.az - A.az) % 360) + 540) % 360) - 180 || 1),
    };
  }
  const ea = mv === "dolly" ? e : s.ramp ? rampE(u / 0.7, s.ramp) : easeF("ref", u / 0.7),
    ep = mv === "dolly" ? e : easeF("io", (u - 0.35) / 0.65);
  const p = lerpV(A.p, B.p, ep),
    aim = lerpV(A.anchor, B.anchor, ea),
    fwd = aim.clone().sub(p).normalize();
  return { p, fwd, fov: A.fov + (B.fov - A.fov) * ep, anchor: aim, az: angLerp(A.az, B.az, ea), el: A.el + (B.el - A.el) * ea, u, moving, move: mv, j };
}
function camAt(rt) {
  const { tk, j, moving, u } = takeState(rt),
    s = tk.ks[j].s;
  const nx = j + 1 < tk.ks.length ? tk.ks[j + 1].s.move : void 0;
  const n = moving ? (s.smooth ?? SMOOTH0[s.move ?? "arc"] ?? 5) : Math.min(s.smooth ?? 5, nx === "whip" ? 2 : nx === "snapzoom" ? 1 : 5);
  let p = V(0, 0, 0),
    fwd = V(0, 0, 0),
    fovS = 0,
    anchor = V(0, 0, 0),
    ws = 0,
    rollS = 0;
  for (let q = -n; q <= n; q++) {
    const t = cl(rt + q / 30, tk.t0, tk.t1 - 1 / 30),
      w2 = n + 1 - Math.abs(q),
      z = solvedAt(t);
    p.addScaledVector(z.p, w2);
    fwd.addScaledVector(z.fwd, w2);
    fovS += z.fov * w2;
    anchor.addScaledVector(z.anchor, w2);
    ws += w2;
    if (z.roll) rollS += z.roll * w2;
  }
  p.multiplyScalar(1 / ws);
  fwd.normalize();
  anchor.multiplyScalar(1 / ws);
  const F = { fov: fovS / ws, anchor };
  const l = p.clone().addScaledVector(fwd, 10);
  let roll = ((s.roll ?? 0) + ((s.roll1 ?? s.roll ?? 0) - (s.roll ?? 0)) * easeF(s.ease, moving ? 0 : 1)) * D2R;
  if (rollS) roll += rollS / ws;
  let yaw = 9e-4 * Math.sin((rt * 2 * Math.PI) / 5.3),
    pitch = 7e-4 * Math.sin((rt * 2 * Math.PI) / 6.1 + 1),
    fz = 1;
  const Tt = Math.tan((F.fov * D2R) / 2);
  for (const q of KICKS) {
    const d = (rt - q.t) * 30;
    if (d < 0 || d > 9) continue;
    const dec = Math.exp(-d / 2.6);
    pitch += Math.sin(d * 2.3) * q.a * (8 / 960) * Tt * dec;
    yaw += Math.sin(d * 1.9 + 1) * q.a * (4 / 960) * Tt * dec;
    fz *= 1 - q.z * dec;
  }
  const w = whipAmt(rt);
  yaw += w.ang;
  {
    const v2 = shakeAt(rt, tk, Tt);
    if (v2) {
      yaw += v2.yaw;
      pitch += v2.pitch;
      roll += v2.roll;
      fz *= v2.fz;
    }
  }
  const mb = moving && s.move === "whip" ? (s.blur ?? 9) * Math.sin(Math.PI * u) ** 2 : 0;
  const mb2 = moving && (s.move === "fly" || s.move === "swoop") ? (s.blur ?? 3) * Math.sin(Math.PI * u) ** 2 : 0;
  const focus = Math.max(0.3, F.anchor.clone().sub(p).dot(fwd));
  const prev = tk.ks[Math.max(0, j - 1)].s,
    cInf = moving ? (prev.dof ?? DOF[prev.size]) + ((s.dof ?? DOF[s.size]) - (prev.dof ?? DOF[prev.size])) * easeF("ref", u) : (s.dof ?? DOF[s.size]);
  return {
    p,
    l,
    fov: F.fov * fz,
    roll,
    yaw,
    pitch,
    blur: Math.max(w.blur, mb, mb2),
    key: tk.name + j + (moving ? "~" : ""),
    focus,
    cInf,
    setup: s,
    shot: tk.name,
    anchor: F.anchor,
  };
}
var SMOOTH0 = { snapzoom: 1, fly: 3, swoop: 4 };
var asJ = (j) => (j === void 0 ? [] : typeof j === "number" ? [{ a: j }] : Array.isArray(j) ? j : [j]);
var JOLTS = TK.flatMap((tk) =>
  tk.ks.flatMap((k, i) => asJ(k.s.jolt).map((J) => ({ ...J, t: typeof J.at === "number" ? J.at : J.at === "start" ? k.ts : i === 0 ? k.ts : k.te }))),
);
function shakeAt(rt, tk, Tt) {
  let hand = 0;
  {
    const { j } = takeState(rt);
    hand = tk.ks[j].s.hand ?? tk.ks[0].s.hand ?? 0;
  }
  if (!hand && !JOLTS.length) return null;
  let yaw = 0,
    pitch = 0,
    roll = 0,
    fz = 1;
  const px = (a) => Math.atan((a / 960) * Tt);
  for (const J of JOLTS) {
    const d = rt - J.t;
    if (d < 0 || d > 1.5) continue;
    const att = J.att ?? 0.1,
      hz = J.hz ?? 1.2,
      dec = J.decay ?? 0.14;
    const env = d < att ? Math.sin(((Math.PI / 2) * d) / att) : Math.exp(-(d - att) / dec) * Math.cos(2 * Math.PI * hz * (d - att));
    pitch += px(J.a * env);
    yaw += px((J.x ?? 0.3) * J.a * env);
    roll += (J.roll ?? 0.02 * J.a) * D2R * env;
    fz *= 1 - (J.z ?? 0.03) * (d < att ? d / att : Math.exp(-(d - att) / (dec * 1.5)));
  }
  if (hand) {
    const t = rt;
    pitch += px(hand * (0.55 * Math.sin(t * 2.07 + 0.3) + 0.3 * Math.sin(t * 4.3 + 1.7) + 0.15 * Math.sin(t * 6.9 + 4)));
    yaw += px(hand * (0.55 * Math.sin(t * 1.61 + 2.2) + 0.3 * Math.sin(t * 3.7 + 0.5) + 0.15 * Math.sin(t * 6.1 + 3)));
    roll += hand * 0.012 * D2R * Math.sin(t * 1.3 + 0.9);
  }
  return { yaw, pitch, roll, fz };
}
function applyCam(camera, c) {
  camera.position.copy(c.p);
  camera.up.set(0, 1, 0);
  camera.lookAt(c.l);
  camera.rotateZ(c.roll);
  camera.rotateY(c.yaw);
  camera.rotateX(c.pitch);
  camera.fov = c.fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}
var SETUPS = Object.fromEntries(TAKES.map((t) => [t.name, t.keys]));
export { applyCam, camAt, flashAt };
