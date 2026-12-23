import * as THREE from "three";
var INK = "#2b2920";
var SK = {
  T: 0.18,
  S: 0.18,
  FH: 0.035,
  HX: 0.06,
  NECK: 0.49,
  HC: 0.205,
  SX: 0.135,
  SY: 0.375,
  UA: 0.215,
  FA: 0.2,
  RX: 0.258,
  RY: 0.252,
  TOP: 0.56,
  BOT: 0.075,
};
var LEG_DROP = 0.23;
var CART_K = 0.65;
var FACE = "#fdf9f6";
var OUT = 0.0135;
var INK_DX = 0.005;
var INK_DY = 0.007;
var LIMB = "#3a2a2c";
var LIMB_INK = 0.0105;
var LOOKS = {
  cowboy: {
    skin: "#e8c4a0",
    hair: "#fdf9f6",
    hairStyle: "part",
    hat: "stetson",
    hatCol: "#e8d4a0",
    hatBand: "#6a4a2a",
    outfit: "duster",
    main: "#8a5a32",
    second: "#3aa096",
    accent: "#d8dce4",
    pants: "#3a3c4a",
    mustache: true,
    bigStache: true,
    straw: true,
    wide: 1,
    shoe: "#5a3a22",
  },
  cowboy2: {
    skin: "#e8c4a0",
    hair: "#fdf9f6",
    hairStyle: "part",
    hat: "stetson",
    hatCol: "#e8d4a0",
    hatBand: "#6a4a2a",
    outfit: "duster",
    main: "#8a5a32",
    second: "#3aa096",
    accent: "#d8dce4",
    pants: "#3a3c4a",
    mustache: true,
    bigStache: true,
    wide: 1,
    shoe: "#5a3a22",
  },
  bartender: {
    skin: "#f2d6bd",
    hair: "#8a5a32",
    hairStyle: "slick",
    outfit: "vest",
    main: "#7a2a22",
    second: "#f8f4ea",
    accent: "#2a2430",
    pants: "#2a2430",
    apron: true,
    mustache: true,
    bigStache: true,
    wide: 1.12,
    shoe: "#16141a",
  },
};
var SHAPES = {
  cowboy: { w: 1.04, h: 0.97, jaw: 0.1, sq: 2.35, sk: 0.03, lean: 0.015, tilt: 0.14 },
  cowboy2: { w: 1.04, h: 0.97, jaw: 0.1, sq: 2.35, sk: 0.03, lean: 0.015, tilt: 0.14 },
  bartender: { w: 1.03, h: 0.98, jaw: 0.08, sq: 2.3, sk: -0.02, lean: -0.012, tilt: 0 },
};
function brush(g, p0, c, p1, w0, wm, w1, col = INK) {
  const N = 18,
    L = [],
    R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      a = (1 - t) * (1 - t),
      b = 2 * t * (1 - t),
      d = t * t;
    const x = a * p0[0] + b * c[0] + d * p1[0],
      y = a * p0[1] + b * c[1] + d * p1[1];
    const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]),
      ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]),
      n = Math.hypot(tx, ty) || 1;
    const tp = t < 0.42 ? (t / 0.42) * 0.5 : 0.5 + ((t - 0.42) / 0.58) * 0.5;
    const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
    L.push([x - (ty / n) * w, y + (tx / n) * w]);
    R.push([x + (ty / n) * w, y - (tx / n) * w]);
  }
  g.beginPath();
  g.moveTo(...L[0]);
  for (const p of L.slice(1)) g.lineTo(...p);
  for (const p of R.reverse()) g.lineTo(...p);
  g.closePath();
  g.fillStyle = col;
  g.fill();
  if (w0 > 0.004) {
    g.beginPath();
    g.arc(p0[0], p0[1], w0 / 2, 0, 7);
    g.fill();
  }
  if (w1 > 0.004) {
    g.beginPath();
    g.arc(p1[0], p1[1], w1 / 2, 0, 7);
    g.fill();
  }
}
function inkUnder(g, path, k = 1) {
  void INK_DX;
  void INK_DY;
  void k;
  g.save();
  rawInk++;
  g.beginPath();
  path();
  g.lineWidth = OUT * INK_W.under;
  g.strokeStyle = INK;
  g.stroke();
  rawInk--;
  g.fillStyle = INK;
  g.fill();
  g.restore();
}
function poly(g, pts) {
  g.moveTo(...pts[0]);
  for (const p of pts.slice(1)) g.lineTo(...p);
  g.closePath();
}
function headPts(who, view, rx, ry) {
  const S = SHAPES[who],
    out = [],
    n = S.sq,
    N = 72,
    sk = view === "back" ? -S.sk : S.sk;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2,
      c = Math.cos(a),
      s = Math.sin(a);
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n),
      y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    x *= rx * S.w * (1 + S.jaw * y);
    y *= ry * S.h;
    x += sk * rx * (y / ry);
    if (view === "side") x += 0.07 * rx * Math.max(0, y / ry) * Math.max(0, c) - 0.03 * rx * Math.max(0, -y / ry);
    out.push([x, y]);
  }
  return out;
}
function sackPts(top, bot, S) {
  const N = 48,
    h = bot - top,
    side = (sgn) => {
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        let w;
        if (u < S.my) {
          const k = u / S.my;
          w = S.t + (S.m - S.t) * Math.sin((k * Math.PI) / 2);
        } else {
          const k = (u - S.my) / (1 - S.my);
          w = S.m + (S.b - S.m) * (1 - Math.cos((k * Math.PI) / 2));
        }
        const rs = Math.min(S.us * h, w),
          rb = Math.min(S.ub * h, w);
        if (u < S.us) w -= rs * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / S.us, 2))));
        if (u > 1 - S.ub) w -= rb * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 1 + S.ub) / S.ub, 2))));
        w = Math.max(0, w);
        const bump = Math.sin(Math.PI * Math.min(1, u / 0.95)) ** 1.5;
        w *= sgn > 0 ? 1 + S.fr * bump : 1 - S.bk * bump;
        pts.push([sgn * w + S.lean * (1 - u), top + u * h]);
      }
      return pts;
    };
  const R = side(1),
    Lf = side(-1).reverse(),
    hem = [];
  for (let i = 1; i < 8; i++) {
    const x = R[N][0] + (Lf[0][0] - R[N][0]) * (i / 8);
    hem.push([x, bot + S.hem * Math.sin((Math.PI * i) / 8)]);
  }
  return [...R, ...hem, ...Lf];
}
var rawInk = 0;
var INK_W = { ang: 55, min: 0.66, max: 3, c0: -0.1, p: 0.8, inner: 0.35, under: 0.2, strLo: 0.006, strHi: 0.0135 };
var inkFlip = 1;
var inkSil = null;
function setInkFlip(d) {
  inkFlip = d < 0 ? -1 : 1;
}
var hash = (x, y) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function resample(pts, closed, step) {
  const out = [],
    n = pts.length,
    m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i],
      b = pts[(i + 1) % n],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function inkRibbon(g, sp, lw) {
  let pts = sp.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  const closed = sp.closed && pts.length > 2;
  if (pts.length < 2) return;
  pts = resample(pts, closed, 0.0022);
  const n = pts.length;
  if (n < 3) return;
  const s = [0];
  for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = s[n - 1] + (closed ? Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : 0);
  const idx = (i) => (closed ? (i + n * 4) % n : Math.min(n - 1, Math.max(0, i)));
  let area = 0;
  if (closed)
    for (let i = 0; i < n; i++) {
      const a = pts[i],
        b = pts[(i + 1) % n];
      area += a[0] * b[1] - b[0] * a[1];
    }
  const sgn = closed ? (area > 0 ? 1 : -1) : 1,
    ph = hash(pts[0][0], pts[0][1]) * 6.283;
  const str = Math.min(1, Math.max(0.3, (lw - 0.003) / 0.009));
  const Lh = [],
    Rh = [];
  for (let i = 0; i < n; i++) {
    const a = pts[idx(i - 2)],
      b = pts[idx(i + 2)];
    let tx = b[0] - a[0],
      ty = b[1] - a[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const nx = ty * sgn,
      ny = -tx * sgn;
    let w,
      off = 0;
    if (closed) {
      const W = INK_W,
        hx = inkFlip * Math.cos((W.ang * Math.PI) / 180),
        hy = Math.sin((W.ang * Math.PI) / 180);
      const cs = nx * hx + ny * hy,
        sh = Math.pow(Math.min(1, Math.max(0, (cs - W.c0) / (1 - W.c0))), W.p);
      const st = Math.min(1, Math.max(0, (lw - W.strLo) / (W.strHi - W.strLo)));
      const sil = inkSil ? inkSil(pts[i][0], pts[i][1]) : 1;
      let f = 1 + (W.min + (W.max - W.min) * sh * sil - 1) * st;
      const u = s[i];
      f *= 1 + 0.07 * Math.sin((6.283 * u) / 0.31 + ph) + 0.04 * Math.sin((6.283 * u) / 0.117 + 2 * ph);
      const a2 = pts[idx(i - 5)],
        b2 = pts[idx(i + 5)],
        c1x = pts[i][0] - a2[0],
        c1y = pts[i][1] - a2[1],
        c2x = b2[0] - pts[i][0],
        c2y = b2[1] - pts[i][1];
      const turn = Math.abs(Math.atan2(c1x * c2y - c1y * c2x, c1x * c2x + c1y * c2y));
      f *= 1 - 0.14 * Math.min(1, turn / 1.2);
      const wmin = lw * (1 + (W.min - 1) * st);
      w = lw * Math.max(0.45, f);
      off = w / 2 - W.inner * Math.min(w, wmin * 1.3);
    } else {
      const u = s[i] / (tot || 1),
        up = u < 0.4 ? (u / 0.4) * 0.5 : 0.5 + ((u - 0.4) / 0.6) * 0.5;
      w = lw * (0.22 + 1 * Math.pow(Math.sin(Math.PI * up), 0.75));
    }
    Lh.push([pts[i][0] + nx * (off + w / 2), pts[i][1] + ny * (off + w / 2)]);
    Rh.push([pts[i][0] + nx * (off - w / 2), pts[i][1] + ny * (off - w / 2)]);
  }
  g.beginPath();
  if (closed) {
    g.moveTo(...Lh[0]);
    for (const p of Lh) g.lineTo(...p);
    g.closePath();
    g.moveTo(...Rh[n - 1]);
    for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]);
    g.closePath();
  } else {
    g.moveTo(...Lh[0]);
    for (const p of Lh) g.lineTo(...p);
    for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]);
    g.closePath();
  }
  g.fillStyle = g.strokeStyle;
  g.fill("nonzero");
}
function installInk(g) {
  let subs = [],
    cur = null;
  const wrap = (name, fn) => {
    const o = g[name].bind(g);
    g[name] = (...a) => {
      if (!rawInk) fn(...a);
      return o(...a);
    };
  };
  const last = () => (cur && cur.pts.length ? cur.pts[cur.pts.length - 1] : [0, 0]);
  const add = (x, y) => {
    if (!cur) {
      cur = { pts: [], closed: false };
      subs.push(cur);
    }
    cur.pts.push([x, y]);
  };
  wrap("beginPath", () => {
    subs = [];
    cur = null;
  });
  wrap("moveTo", (x, y) => {
    cur = { pts: [[x, y]], closed: false };
    subs.push(cur);
  });
  wrap("lineTo", (x, y) => add(x, y));
  wrap("quadraticCurveTo", (cx, cy, x, y) => {
    const p = last();
    for (let i = 1; i <= 14; i++) {
      const t = i / 14,
        a = (1 - t) * (1 - t),
        b = 2 * t * (1 - t),
        d = t * t;
      add(a * p[0] + b * cx + d * x, a * p[1] + b * cy + d * y);
    }
  });
  wrap("bezierCurveTo", (c1x, c1y, c2x, c2y, x, y) => {
    const p = last();
    for (let i = 1; i <= 18; i++) {
      const t = i / 18,
        u = 1 - t;
      add(
        u * u * u * p[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x,
        u * u * u * p[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y,
      );
    }
  });
  const arcs = (x, y, rx, ry, rot, a0, a1, ccw) => {
    let d = a1 - a0;
    if (!ccw && d < 0) d = (d % (2 * Math.PI)) + 2 * Math.PI;
    if (ccw && d > 0) d = (d % (2 * Math.PI)) - 2 * Math.PI;
    if (Math.abs(d) > 2 * Math.PI) d = Math.sign(d) * 2 * Math.PI;
    const N = Math.max(8, Math.ceil(Math.abs(d) * 14)),
      cr = Math.cos(rot),
      sr = Math.sin(rot);
    const full = Math.abs(Math.abs(d) - 2 * Math.PI) < 0.001;
    for (let i = 0; i <= N - (full ? 1 : 0); i++) {
      const a = a0 + (d * i) / N,
        px = Math.cos(a) * rx,
        py = Math.sin(a) * ry;
      add(x + px * cr - py * sr, y + px * sr + py * cr);
    }
    if (full && cur) cur.closed = true;
  };
  wrap("arc", (x, y, r, a0, a1, ccw) => arcs(x, y, r, r, 0, a0, a1, !!ccw));
  wrap("ellipse", (x, y, rx, ry, rot, a0, a1, ccw) => arcs(x, y, rx, ry, rot, a0, a1, !!ccw));
  wrap("rect", (x, y, w, h) => {
    cur = {
      pts: [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      closed: true,
    };
    subs.push(cur);
    cur = null;
  });
  wrap("closePath", () => {
    if (cur) {
      cur.closed = true;
      cur = null;
    }
  });
  const orig = g.stroke.bind(g);
  g.stroke = () => {
    if (rawInk || !subs.length || g.getLineDash().length) return orig();
    const lw = g.lineWidth;
    const keep = g.fillStyle;
    const open = subs.filter((q) => !q.closed && q.pts.length > 1),
      thick = lw > 0.0095;
    if (open.length && thick && open.length === subs.length) return orig();
    const snap = subs.slice();
    rawInk++;
    for (const q of snap) {
      if (q.pts.length < 2) continue;
      if (!q.closed && thick) {
        g.beginPath();
        g.moveTo(...q.pts[0]);
        for (const p of q.pts.slice(1)) g.lineTo(...p);
        g.lineWidth = lw;
        orig();
      } else inkRibbon(g, q, lw);
    }
    rawInk--;
    g.fillStyle = keep;
    g.lineWidth = lw;
    subs = snap;
  };
}
var cache = new Map();
function mk(key, w, h, ax, ay, ppm, draw) {
  if (inkFlip < 0) key += "|inkM";
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * ppm);
  c.height = Math.ceil(h * ppm);
  const g = c.getContext("2d");
  g.lineJoin = "round";
  g.lineCap = "round";
  installInk(g);
  g.translate(ax * ppm, ay * ppm);
  g.scale(ppm, ppm);
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const p = { key, tex: t, w, h, ax, ay };
  cache.set(key, p);
  return p;
}
var inkS = (g, w = OUT, col = INK) => {
  g.lineWidth = w;
  g.strokeStyle = col;
  g.stroke();
};
var fillInk = (g, col, w = OUT) => {
  g.fillStyle = col;
  g.fill();
  inkS(g, w);
};
var SHADE = "#cfc3d6";
var FACE_SH = { dx: 0.1, dy: -0.045, col: "#d6cbdd", brim: 0.45 };
var FACE_DYN = true;
var dynBand = (g, path, dx, dy, col) => {
  if (!FACE_DYN) celBand(g, path, dx, dy, col);
};
function celBand(g, path, dx, dy, col = SHADE) {
  g.save();
  g.beginPath();
  path();
  g.clip();
  g.globalCompositeOperation = "multiply";
  g.beginPath();
  path();
  g.translate(dx, dy);
  path();
  g.translate(-dx, -dy);
  g.fillStyle = col;
  g.fill("evenodd");
  g.restore();
}
var ell = (g, x, y, rx, ry, rot = 0) => g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2);
function prims(g, ps, col, grow) {
  rawInk++;
  try {
    primsRaw(g, ps, col, grow);
  } finally {
    rawInk--;
  }
}
function primsRaw(g, ps, col, grow) {
  g.fillStyle = col;
  g.strokeStyle = col;
  for (const p of ps) {
    g.beginPath();
    if (p.c) {
      g.arc(p.c[0], p.c[1], p.c[2] + grow, 0, Math.PI * 2);
      g.fill();
    }
    if (p.k) {
      g.moveTo(p.k[0], p.k[1]);
      g.lineTo(p.k[2], p.k[3]);
      g.lineWidth = p.k[4] + 2 * grow;
      g.stroke();
    }
    if (p.e) {
      ell(g, p.e[0], p.e[1], p.e[2] + grow, p.e[3] + grow, p.e[4]);
      g.fill();
    }
    if (p.t) {
      const [x0, y0, x1, y1, w0, w1] = p.t,
        d = Math.hypot(x1 - x0, y1 - y0) || 1,
        nx = -(y1 - y0) / d,
        ny = (x1 - x0) / d,
        a = w0 / 2 + grow,
        b = w1 / 2 + grow;
      g.moveTo(x0 + nx * a, y0 + ny * a);
      g.lineTo(x1 + nx * b, y1 + ny * b);
      g.lineTo(x1 - nx * b, y1 - ny * b);
      g.lineTo(x0 - nx * a, y0 - ny * a);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(x0, y0, a, 0, 7);
      g.fill();
      g.beginPath();
      g.arc(x1, y1, b, 0, 7);
      g.fill();
    }
    if (p.p) {
      poly(g, p.p);
      g.fill();
      if (grow > 0) {
        g.lineWidth = 2 * grow;
        g.lineJoin = "round";
        g.stroke();
      }
    }
  }
}
function primTex(key, ps, col, inkW, box, ppm = 900, drop = true) {
  const [x0, y0, x1, y1] = box,
    pad = inkW * 1.7 + 0.012;
  const dx = inkFlip * Math.cos((INK_W.ang * Math.PI) / 180),
    dy = Math.sin((INK_W.ang * Math.PI) / 180);
  return {
    ink: mk(key + ":ink" + (drop ? "" : ":u"), x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => {
      if (!drop) {
        prims(g, ps, INK, inkW * 0.4);
        return;
      }
      prims(g, ps, INK, inkW * 0.4);
      g.save();
      g.translate(inkW * 0.75 * dx, inkW * 0.75 * dy);
      prims(g, ps, INK, inkW * 0.5);
      g.restore();
    }),
    fill: mk(key + ":fill", x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => prims(g, ps, col, 0)),
  };
}
var LIMB_W = { leg: [0.032, 0.028], shin: [0.028, 0.023], arm: [0.027, 0.023], fore: [0.023, 0.019], bigU: [0.095, 0.08], bigF: [0.082, 0.062] };
function limbTex(kind, len, skin = "#f2d6bd") {
  const [w, w1] = LIMB_W[kind];
  const col = kind === "bigU" || kind === "bigF" ? skin : LIMB;
  const ps = [{ t: [0, 0, 0, len, w, w1] }];
  if (kind === "bigU") ps.push({ e: [0.012, len * 0.45, 0.058, 0.08, 0] });
  const t = primTex(`limb:${kind}:${len.toFixed(3)}:${col}`, ps, col, LIMB_INK, [-w, -w / 2, w + 0.06, len + w / 2], 900, false);
  if (kind === "bigU") {
    const k2 = `limb:bigU:${len.toFixed(3)}:${col}:sleeve`;
    const f = t.fill;
    t.fill = mk(k2, f.w, f.h, f.ax, f.ay, 900, (g) => {
      prims(g, ps, col, 0);
      g.save();
      g.beginPath();
      g.rect(-0.08, -0.07, 0.17, 0.13);
      g.clip();
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, len);
      g.lineWidth = w + 0.004;
      g.strokeStyle = "#ece0c6";
      g.stroke();
      g.beginPath();
      g.moveTo(-w / 2 - 0.004, 0.055);
      g.quadraticCurveTo(0, 0.07, w / 2 + 0.004, 0.055);
      g.lineWidth = 0.008;
      g.strokeStyle = INK;
      g.stroke();
      g.restore();
    });
  }
  return t;
}
function handTex(kind, big = false, skin = "#f2d6bd") {
  const r = big ? 0.048 : 0.03,
    col = big ? skin : LIMB;
  const ps = [];
  if (kind === "fist") ps.push({ c: [0, 0.008, r] });
  if (kind === "open") ps.push({ e: [0, 0.018, r * 1.05, r * 1.3, 0] }, { e: [r * 0.95, 0, r * 0.38, r * 0.62, -0.7] });
  if (kind === "point") ps.push({ c: [0, 0.006, r] }, { k: [0, 0.01, 0, r + 0.05, r * 0.5] });
  if (kind === "thumb") ps.push({ c: [0, 0.008, r * 1.05] }, { k: [0, 0, 0, r + 0.035, r * 0.75] });
  return primTex(`hand:${kind}:${big}:${col}`, ps, col, big ? 0.011 : LIMB_INK, [-r * 1.6, -r * 1.4, r * 1.6, r * 1.6 + 0.06]);
}
function footTex(view, col, small = false) {
  const k = small ? 0.8 : 1;
  const ps =
    view === "side"
      ? [
          {
            p: [
              [-0.03 * k, -0.002],
              [0.025 * k, -0.006],
              [0.07 * k, 0.004],
              [0.098 * k, 0.012 * k],
              [0.09 * k, 0.03 * k],
              [-0.026 * k, 0.03 * k],
              [-0.034 * k, 0.02 * k],
            ],
          },
          { t: [0, -0.01, 0, 0.006, 0.025, 0.025] },
        ]
      : [
          {
            p: [
              [-0.024 * k, -0.002],
              [0.024 * k, -0.002],
              [0.044 * k, 0.026 * k],
              [0.03 * k, 0.034 * k],
              [-0.03 * k, 0.034 * k],
              [-0.044 * k, 0.026 * k],
            ],
          },
          { t: [0, -0.01, 0, 0.006, 0.025, 0.025] },
        ];
  return primTex(`foot2:${view}:${col}:${k}`, ps, col, LIMB_INK, [-0.08, -0.03, 0.11, 0.05]);
}
function bodyDims(L, view) {
  const wd = (L.wide ?? 1) * 0.84,
    dress = false;
  return view === "side" ? { wt: 0.27 * wd, wb: (dress ? 0.42 : 0.31) * wd } : { wt: 0.36 * wd, wb: (dress ? 0.52 : 0.41) * wd };
}
function sackFor(who, view) {
  const L = LOOKS[who],
    { wt, wb } = bodyDims(L, view),
    side = view === "side",
    ln = view === "front" ? SHAPES[who].lean : view === "back" ? -SHAPES[who].lean : 0.012;
  const fr = side ? 0.1 : 0,
    bk = side ? 0.07 : 0;
  switch (L.outfit) {
    case "vest":
      return { t: (wt / 2) * 0.98, m: (wb / 2) * 1.02, my: 0.58, b: (wb / 2) * 0.9, us: 0.26, ub: 0.16, hem: 0.004, lean: ln, fr, bk };
    default:
      return { t: wt / 2, m: (wb / 2) * 1.06, my: 0.55, b: (wb / 2) * 0.88, us: 0.32, ub: 0.2, hem: 0, lean: ln, fr, bk };
  }
}
function bodyTex(who, view) {
  const L = LOOKS[who],
    { wt, wb } = bodyDims(L, view),
    top = -SK.TOP,
    bot = SK.BOT,
    W = Math.max(wt, wb) * 1.3 + 0.1;
  const pts = sackPts(top, bot, sackFor(who, view));
  return mk(`body:${who}:${view}`, W, SK.TOP + SK.BOT + 0.1, W / 2, SK.TOP + 0.04, 900, (g) => {
    const P = () => poly(g, pts);
    inkUnder(g, P);
    const side = view === "side",
      back = view === "back",
      fx = side ? 1 : 0;
    g.beginPath();
    P();
    g.fillStyle = L.main;
    g.fill();
    g.save();
    g.beginPath();
    P();
    g.clip();
    const thin = 0.0075;
    const lineP = (pts2, w = thin, col = INK) => {
      g.beginPath();
      g.moveTo(...pts2[0]);
      for (const p of pts2.slice(1)) g.lineTo(...p);
      g.lineWidth = w;
      g.strokeStyle = col;
      g.stroke();
    };
    const band = (y0, y1, col) => {
      g.fillStyle = col;
      g.fillRect(-0.5, y0, 1, y1 - y0);
      lineP([
        [-0.5, y0],
        [0.5, y0],
      ]);
    };
    if (false) {
      band(bot - 0.085, bot + 0.1, L.pants);
      if (!side && !back)
        lineP(
          [
            [0, bot - 0.08],
            [0, bot],
          ],
          0.005,
          "rgba(36,23,38,.5)",
        );
      if (L.apron) {
        if (back) {
          lineP(
            [
              [-0.3, -0.2],
              [0.3, -0.2],
            ],
            0.02,
            "#efe4cc",
          );
          lineP(
            [
              [-0.04, -0.2],
              [-0.07, -0.12],
            ],
            0.014,
            "#efe4cc",
          );
          lineP(
            [
              [0.04, -0.2],
              [0.07, -0.12],
            ],
            0.014,
            "#efe4cc",
          );
        } else {
          g.beginPath();
          if (side) {
            g.moveTo(-0.02, -0.22);
            g.lineTo(0.3, -0.22);
            g.lineTo(0.3, bot + 0.02);
            g.lineTo(0, bot + 0.02);
            g.closePath();
          } else {
            g.moveTo(-0.15, -0.22);
            g.lineTo(0.15, -0.22);
            g.lineTo(0.17, bot - 0.005);
            g.quadraticCurveTo(0, bot + 0.01, -0.17, bot - 0.005);
            g.closePath();
          }
          g.fillStyle = "#efe4cc";
          g.fill();
          g.lineWidth = thin;
          g.strokeStyle = INK;
          g.stroke();
          lineP(
            [
              [-0.3, -0.225],
              [0.3, -0.225],
            ],
            0.014,
            "#efe4cc",
          );
          lineP(
            [
              [-0.3, -0.232],
              [0.3, -0.232],
            ],
            0.004,
          );
          lineP(
            [
              [-0.3, -0.216],
              [0.3, -0.216],
            ],
            0.004,
          );
          if (!side) {
            g.beginPath();
            g.rect(-0.07, -0.15, 0.14, 0.07);
            g.lineWidth = 0.005;
            g.strokeStyle = "rgba(36,23,38,.6)";
            g.stroke();
          }
        }
      }
      if (back) {
        lineP(
          [
            [0, top + 0.06],
            [0, bot - 0.09],
          ],
          0.005,
          "rgba(36,23,38,.45)",
        );
        g.beginPath();
        g.ellipse(0, top + 0.01, 0.07, 0.035, 0, 0, Math.PI);
        g.fillStyle = L.second;
        g.fill();
      } else {
        const cx = fx * 0.085,
          vw = side ? 0.04 : 0.078;
        g.beginPath();
        g.moveTo(cx - vw, top + 0.015);
        g.lineTo(cx + (side ? 0.01 : 0), top + 0.2);
        g.lineTo(cx + vw + (side ? 0.06 : 0), top + 0.015);
        g.closePath();
        fillInk(g, L.second, thin);
        const tx = cx + (side ? 0.035 : 0);
        g.beginPath();
        g.moveTo(tx - 0.02, top + 0.035);
        g.lineTo(tx + 0.02, top + 0.035);
        g.lineTo(tx + 0.013, top + 0.062);
        g.lineTo(tx - 0.013, top + 0.062);
        g.closePath();
        fillInk(g, L.accent, 0.006);
        g.beginPath();
        g.moveTo(tx - 0.013, top + 0.062);
        g.lineTo(tx - 0.027, top + 0.19);
        g.lineTo(tx, top + 0.225);
        g.lineTo(tx + 0.027, top + 0.19);
        g.lineTo(tx + 0.013, top + 0.062);
        g.closePath();
        fillInk(g, L.accent, 0.006);
        lineP(
          [
            [tx - 0.018, top + 0.12],
            [tx + 0.022, top + 0.1],
          ],
          0.006,
          "rgba(255,255,255,.35)",
        );
        lineP(
          [
            [cx - vw, top + 0.015],
            [cx - 0.02, top + 0.22],
          ],
          thin,
        );
        if (!side)
          lineP(
            [
              [cx + vw, top + 0.015],
              [cx + 0.02, top + 0.22],
            ],
            thin,
          );
        if (!side) {
          lineP(
            [
              [0, top + 0.21],
              [0, L.apron ? -0.22 : bot - 0.085],
            ],
            0.005,
            "rgba(36,23,38,.55)",
          );
          for (const y of [top + 0.27, top + 0.36]) {
            g.beginPath();
            g.arc(0.012, y, 0.011, 0, 7);
            fillInk(g, "#d9c9a8", 0.004);
          }
        } else
          for (const y of [top + 0.27, top + 0.36]) {
            g.beginPath();
            g.arc(0.115, y, 0.01, 0, 7);
            fillInk(g, "#d9c9a8", 0.004);
          }
        if (!side) {
          g.beginPath();
          g.moveTo(-0.13, top + 0.16);
          g.lineTo(-0.095, top + 0.13);
          g.lineTo(-0.08, top + 0.16);
          g.closePath();
          fillInk(g, "#f4ead6", 0.004);
          lineP(
            [
              [-0.14, top + 0.163],
              [-0.07, top + 0.163],
            ],
            0.005,
          );
        }
      }
    } else if (L.outfit === "vest") {
      g.fillStyle = L.second;
      g.fillRect(-0.5, top - 0.1, 1, 0.8);
      band(-0.075, bot + 0.1, L.pants);
      g.beginPath();
      if (back) {
        g.rect(-0.5, top + 0.06, 1, -0.075 - top - 0.06);
      } else if (side) {
        g.moveTo(-0.5, top + 0.06);
        g.lineTo(0.06, top + 0.05);
        g.lineTo(0.13, top + 0.2);
        g.lineTo(0.5, top + 0.2);
        g.lineTo(0.5, -0.075);
        g.lineTo(-0.5, -0.075);
        g.closePath();
      } else {
        g.moveTo(-0.5, top + 0.06);
        g.lineTo(-0.07, top + 0.04);
        g.lineTo(0, top + 0.21);
        g.lineTo(0.07, top + 0.04);
        g.lineTo(0.5, top + 0.06);
        g.lineTo(0.5, -0.07);
        g.lineTo(0.05, -0.07);
        g.lineTo(0, -0.04);
        g.lineTo(-0.05, -0.07);
        g.lineTo(-0.5, -0.07);
        g.closePath();
      }
      g.fillStyle = L.main;
      g.fill();
      g.lineWidth = thin;
      g.strokeStyle = INK;
      g.stroke();
      g.save();
      g.clip();
      for (let x = -0.3; x < 0.3; x += 0.022)
        lineP(
          [
            [x, top],
            [x, 0],
          ],
          0.003,
          "rgba(36,23,38,.12)",
        );
      g.restore();
      if (!back) {
        const bx = side ? 0.115 : 0;
        if (!side)
          for (const y of [top + 0.26, top + 0.33, top + 0.4]) {
            g.beginPath();
            g.arc(0, y, 0.009, 0, 7);
            fillInk(g, "#f4ead6", 0.004);
          }
        g.beginPath();
        g.moveTo(bx, top + 0.045);
        g.lineTo(bx - 0.05, top + 0.02);
        g.lineTo(bx - 0.05, top + 0.075);
        g.closePath();
        fillInk(g, L.accent, 0.006);
        g.beginPath();
        g.moveTo(bx, top + 0.045);
        g.lineTo(bx + 0.05, top + 0.02);
        g.lineTo(bx + 0.05, top + 0.075);
        g.closePath();
        fillInk(g, L.accent, 0.006);
        g.beginPath();
        g.arc(bx, top + 0.047, 0.013, 0, 7);
        fillInk(g, L.accent, 0.005);
      }
      lineP(
        [
          [-0.5, -0.06],
          [0.5, -0.06],
        ],
        0.016,
        "#5a3a24",
      );
      g.fillStyle = "#e8c060";
      if (!back) g.fillRect((side ? 0.1 : 0) - 0.014, -0.069, 0.028, 0.018);
    } else if (L.outfit === "duster") {
      g.fillStyle = L.second;
      g.fillRect(-0.5, top - 0.1, 1, 0.8);
      band(-0.075, bot + 0.1, L.pants);
      if (!back && !side) {
        for (const y of [top + 0.12, top + 0.19, top + 0.26]) {
          g.beginPath();
          g.arc(0, y, 0.008, 0, 7);
          fillInk(g, "#f4ead6", 0.003);
        }
        lineP(
          [
            [0, top + 0.06],
            [0, -0.08],
          ],
          0.004,
          "rgba(36,23,38,.35)",
        );
        for (const s2 of [-1, 1]) {
          g.beginPath();
          g.moveTo(0, top + 0.06);
          g.lineTo(s2 * 0.075, top + 0.01);
          g.lineTo(s2 * 0.06, top + 0.09);
          g.closePath();
          fillInk(g, L.second, 0.005);
        }
      }
      g.fillStyle = "#3a2416";
      g.fillRect(-0.5, -0.095, 1, 0.042);
      lineP(
        [
          [-0.5, -0.095],
          [0.5, -0.095],
        ],
        0.005,
      );
      lineP(
        [
          [-0.5, -0.053],
          [0.5, -0.053],
        ],
        0.005,
      );
      for (let x = -0.3; x < 0.3; x += 0.035) {
        g.beginPath();
        g.arc(x, -0.074, 0.007, 0, 7);
        g.fillStyle = "#d9b25a";
        g.fill();
      }
      const J = (pts2) => {
        g.beginPath();
        poly(g, pts2);
        g.fillStyle = L.main;
        g.fill();
        g.lineWidth = thin;
        g.strokeStyle = INK;
        g.stroke();
        g.save();
        g.clip();
        g.fillStyle = "rgba(255,230,190,.16)";
        g.fillRect(-0.5, top, 0.13, 0.6);
        g.restore();
      };
      if (back)
        J([
          [-0.5, top - 0.1],
          [0.5, top - 0.1],
          [0.5, bot + 0.05],
          [-0.5, bot + 0.05],
        ]);
      else if (side) {
        J([
          [-0.5, top - 0.1],
          [0.06, top - 0.1],
          [0.1, top + 0.24],
          [0.07, bot + 0.05],
          [-0.5, bot + 0.05],
        ]);
        lineP(
          [
            [-0.04, top + 0.3],
            [0.05, top + 0.3],
          ],
          0.005,
        );
      } else {
        J([
          [-0.5, top - 0.1],
          [-0.055, top - 0.1],
          [-0.11, top + 0.22],
          [-0.12, bot + 0.05],
          [-0.5, bot + 0.05],
        ]);
        J([
          [0.5, top - 0.1],
          [0.055, top - 0.1],
          [0.11, top + 0.22],
          [0.12, bot + 0.05],
          [0.5, bot + 0.05],
        ]);
        for (const s2 of [-1, 1]) {
          g.beginPath();
          g.moveTo(s2 * 0.055, top - 0.1);
          g.lineTo(s2 * 0.15, top + 0.04);
          g.lineTo(s2 * 0.11, top + 0.22);
          g.closePath();
          g.fillStyle = "rgba(36,23,38,.22)";
          g.fill();
          g.lineWidth = 0.005;
          g.strokeStyle = INK;
          g.stroke();
        }
        for (const s2 of [-1, 1])
          for (let k = 0; k < 5; k++)
            lineP(
              [
                [s2 * (0.2 + k * 0.035), top + 0.13],
                [s2 * (0.2 + k * 0.035), top + 0.17],
              ],
              0.004,
              "#f2e2c0",
            );
        g.beginPath();
        ell(g, 0, -0.074, 0.05, 0.034);
        fillInk(g, L.accent, 0.006);
        g.beginPath();
        ell(g, 0, -0.074, 0.026, 0.016);
        fillInk(g, "#d9b25a", 0.004);
      }
      if (!back) {
        const hx = side ? 0.02 : 0.22;
        g.save();
        g.translate(hx, -0.06);
        g.rotate(-0.12);
        g.beginPath();
        g.moveTo(-0.045, 0);
        g.lineTo(0.045, 0);
        g.lineTo(0.03, 0.17);
        g.lineTo(-0.03, 0.17);
        g.closePath();
        fillInk(g, "#6a3a1e", 0.006);
        g.beginPath();
        g.moveTo(-0.03, 0);
        g.quadraticCurveTo(-0.045, -0.06, -0.01, -0.08);
        g.lineTo(0.025, -0.065);
        g.lineTo(0.02, 0);
        g.closePath();
        fillInk(g, "#b8864a", 0.006);
        g.restore();
      }
    } else if (false) {
      if (!back) {
        g.beginPath();
        const cx = side ? 0.09 : 0;
        g.moveTo(cx - 0.08, top + 0.01);
        g.lineTo(cx - 0.01, top + 0.07);
        g.lineTo(cx - 0.05, top + 0.09);
        g.closePath();
        fillInk(g, "#f6eedc", 0.006);
        g.beginPath();
        g.moveTo(cx + 0.08, top + 0.01);
        g.lineTo(cx + 0.01, top + 0.07);
        g.lineTo(cx + 0.05, top + 0.09);
        g.closePath();
        fillInk(g, "#f6eedc", 0.006);
        for (const y of [top + 0.1, top + 0.15]) {
          g.beginPath();
          g.arc(cx, y, 0.008, 0, 7);
          fillInk(g, "#fff", 0.004);
        }
      }
      for (let x = -0.3; x < 0.3; x += 0.06)
        lineP(
          [
            [x, top],
            [x, 0],
          ],
          0.006,
          "rgba(208,83,47,.22)",
        );
      for (let y = top; y < 0; y += 0.06)
        lineP(
          [
            [-0.3, y],
            [0.3, y],
          ],
          0.006,
          "rgba(208,83,47,.22)",
        );
      band(-0.17, bot + 0.1, L.second);
      const strap = (x0, y0, x1, y1) => {
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.lineWidth = 0.05;
        g.strokeStyle = INK;
        g.stroke();
        g.lineWidth = 0.035;
        g.strokeStyle = L.second;
        g.stroke();
      };
      if (back) {
        strap(-0.13, top + 0.02, 0.08, -0.17);
        strap(0.13, top + 0.02, -0.08, -0.17);
      } else {
        const bx = side ? 0.06 : 0,
          bw = side ? 0.1 : 0.12;
        strap(bx - bw + 0.02, top + 0.19, side ? -0.06 : -0.14, top + 0);
        if (!side) strap(bx + bw - 0.02, top + 0.19, 0.14, top + 0);
        g.beginPath();
        g.rect(bx - bw, top + 0.17, bw * 2 + (side ? 0.2 : 0), -0.16 - top - 0.17);
        fillInk(g, L.second, thin);
        g.beginPath();
        g.rect(bx - 0.055, top + 0.23, 0.11, 0.08);
        g.setLineDash([0.008, 0.007]);
        g.lineWidth = 0.004;
        g.strokeStyle = "#e8c060";
        g.stroke();
        g.setLineDash([]);
        for (const x of side ? [bx - bw + 0.02] : [bx - bw + 0.02, bx + bw - 0.02]) {
          g.beginPath();
          g.arc(x, top + 0.19, 0.014, 0, 7);
          fillInk(g, L.accent, 0.005);
        }
        if (!side)
          lineP(
            [
              [0, -0.1],
              [0, bot],
            ],
            0.005,
            "rgba(36,23,38,.45)",
          );
      }
    } else if (false) {
      if (false) {
        g.fillStyle = L.dots;
        let r = 0;
        for (let y = top + 0.03; y < bot; y += 0.055, r++)
          for (let x = -0.33 + (r % 2) * 0.0325; x < 0.34; x += 0.065) {
            g.beginPath();
            g.arc(x, y, 0.0085, 0, 7);
            g.fill();
          }
      }
      g.fillStyle = L.accent;
      g.fillRect(-0.5, -0.215, 1, 0.032);
      lineP(
        [
          [-0.5, -0.215],
          [0.5, -0.215],
        ],
        0.006,
      );
      lineP(
        [
          [-0.5, -0.183],
          [0.5, -0.183],
        ],
        0.006,
      );
      if (!back) {
        g.beginPath();
        g.rect((side ? 0.1 : 0) - 0.022, -0.222, 0.044, 0.046);
        fillInk(g, "#f2e3c0", 0.005);
      } else {
        g.beginPath();
        g.ellipse(-0.035, -0.2, 0.035, 0.02, 0.3, 0, 7);
        fillInk(g, L.accent, 0.005);
        g.beginPath();
        g.ellipse(0.035, -0.2, 0.035, 0.02, -0.3, 0, 7);
        fillInk(g, L.accent, 0.005);
      }
      for (const x of [-0.12, -0.04, 0.04, 0.12])
        lineP(
          [
            [x * 0.8, -0.16],
            [x * 1.25, bot - 0.02],
          ],
          0.004,
          "rgba(36,23,38,.28)",
        );
      g.beginPath();
      for (let x = -0.3; x <= 0.3; x += 0.03) g.lineTo(x, bot - 0.04 + Math.sin(x * 100) * 0.006);
      g.lineWidth = 0.005;
      g.strokeStyle = "rgba(36,23,38,.4)";
      g.stroke();
      if (!back) {
        const cx = side ? 0.08 : 0;
        const petal = (s) => {
          g.beginPath();
          g.moveTo(cx, top + 0.03);
          g.quadraticCurveTo(cx + s * 0.1, top + 0, cx + s * 0.11, top + 0.055);
          g.quadraticCurveTo(cx + s * 0.07, top + 0.11, cx, top + 0.06);
          g.closePath();
          fillInk(g, L.second, 0.0065);
          if (false) {
            for (let k = 0; k < 4; k++) {
              g.beginPath();
              g.arc(cx + s * (0.02 + k * 0.026), top + 0.085 - k * 0.006, 0.011, 0, Math.PI);
              g.lineWidth = 0.004;
              g.strokeStyle = INK;
              g.stroke();
            }
          }
        };
        if (!side) petal(-1);
        petal(1);
        if (false) {
          g.beginPath();
          g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.022, 0.028, 0, 0, 7);
          fillInk(g, L.accent, 0.005);
          g.beginPath();
          g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.011, 0.015, 0, 0, 7);
          g.fillStyle = "#fff6e0";
          g.fill();
        } else
          for (const y of [top + 0.13, top + 0.19, top + 0.25]) {
            g.beginPath();
            g.arc(cx + (side ? 0.04 : 0), y, 0.009, 0, 7);
            fillInk(g, L.second, 0.004);
          }
      } else {
        g.beginPath();
        g.ellipse(0, top + 0.02, 0.09, 0.04, 0, 0, Math.PI);
        fillInk(g, L.second, 0.006);
      }
    } else if (false) {
      for (let y = top + 0.04; y < -0.1; y += 0.07) {
        g.fillStyle = "rgba(255,255,255,.35)";
        g.fillRect(-0.5, y, 1, 0.025);
      }
      band(-0.12, bot + 0.1, L.second);
      const sus = (x0, x1) => {
        g.beginPath();
        g.moveTo(x0, top);
        g.lineTo(x1, -0.12);
        g.lineWidth = 0.032;
        g.strokeStyle = INK;
        g.stroke();
        g.lineWidth = 0.02;
        g.strokeStyle = L.accent;
        g.stroke();
      };
      if (back) {
        sus(-0.12, 0.08);
        sus(0.12, -0.08);
      } else if (side) sus(0, 0.07);
      else {
        sus(-0.1, -0.085);
        sus(0.1, 0.085);
        for (const x of [-0.085, 0.085]) {
          g.beginPath();
          g.arc(x, -0.12, 0.012, 0, 7);
          fillInk(g, "#f2e3c0", 0.004);
        }
      }
    }
    g.restore();
    celBand(g, P, 0.035, -0.02);
    g.beginPath();
    P();
    inkS(g);
  });
}
function hairFront(g, L, rx, ry) {
  const st = L.hairStyle,
    col = L.hair;
  g.beginPath();
  hairFront2(g, L, rx, ry);
  g.fillStyle = col;
  g.fill();
  const P = () => hairFront2(g, L, rx, ry);
  dynBand(g, P, 0.03, 0.02, "#c9bccc");
  g.beginPath();
  P();
  inkS(g);
  g.lineWidth = 0.0055;
  g.strokeStyle = "rgba(36,23,38,.55)";
  const SC = "rgba(36,23,38,.55)";
  if (st === "part" || st === "slick" || false) {
    brush(g, [-rx * 0.26, -ry * 0.86], [rx * 0.25, -ry * 0.82], [rx * 0.62, -ry * 0.48], 0.002, 0.009, 0.001, SC);
    brush(g, [-rx * 0.05, -ry * 1], [rx * 0.5, -ry * 0.92], [rx * 0.86, -ry * 0.55], 0.002, 0.007, 0.001, SC);
  }
  if (st === "slick") {
    g.beginPath();
    g.moveTo(-rx * 0.5, -ry * 0.85);
    g.quadraticCurveTo(0, -ry * 1.05, rx * 0.5, -ry * 0.88);
    g.lineWidth = 0.012;
    g.strokeStyle = "rgba(255,255,255,.35)";
    g.stroke();
  }
  if (false) {
    brush(g, [rx * 0.22, -ry * 0.82], [-rx * 0.35, -ry * 0.75], [-rx * 0.85, -ry * 0.2], 0.002, 0.008, 0.001, SC);
    brush(g, [rx * 0.32, -ry * 0.8], [rx * 0.8, -ry * 0.7], [rx * 0.98, -ry * 0.15], 0.002, 0.007, 0.001, SC);
  }
  if (false) {
    g.lineWidth = 0.007;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(s * rx * 1.05, -ry * 0.1);
      g.quadraticCurveTo(s * rx * 0.92, ry * 0.05, s * rx * 1.08, ry * 0.2);
      g.quadraticCurveTo(s * rx * 1.2, ry * 0.32, s * rx * 1, ry * 0.45);
      g.stroke();
    }
  }
  if (false) {
    for (const [x, a] of [
      [-0.3, -0.5],
      [0, 0],
      [0.32, 0.5],
    ]) {
      g.save();
      g.translate(rx * x, -ry * 1.04);
      g.rotate(a);
      g.beginPath();
      g.moveTo(-0.025, 0.02);
      g.lineTo(0, -0.05);
      g.lineTo(0.025, 0.02);
      g.closePath();
      fillInk(g, col, 0.009);
      g.restore();
    }
  }
}
function hairFront2(g, L, rx, ry) {
  const st = L.hairStyle;
  if (false) {
    g.moveTo(-rx * 1.14, ry * 0.5);
    g.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 1.06, -ry * 0.25);
    g.ellipse(0, -ry * 0.1, rx * 1.08, ry * 1.02, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(rx * 1.24, -ry * 0.2, rx * 1.14, ry * 0.5);
    g.lineTo(rx * 1.24, ry * 0.66);
    g.quadraticCurveTo(rx * 0.98, ry * 0.6, rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(rx * 0.84, -ry * 0.05, rx * 0.6, -ry * 0.48);
    g.lineTo(rx * 0.28, -ry * 0.74);
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.36, -rx * 0.68, -ry * 0.28);
    g.quadraticCurveTo(-rx * 0.86, -ry * 0.05, -rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(-rx * 0.98, ry * 0.6, -rx * 1.24, ry * 0.66);
    g.lineTo(-rx * 1.14, ry * 0.5);
  } else if (false) {
    g.moveTo(-rx * 1, -ry * 0.02);
    g.ellipse(0, -ry * 0.06, rx * 1.04, ry * 1, 0, Math.PI * 1, Math.PI * 2);
    g.quadraticCurveTo(rx * 0.95, -ry * 0.5, rx * 0.45, -ry * 0.55);
    g.quadraticCurveTo(rx * 0.12, -ry * 0.6, 0, -ry * 0.78);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.6, -rx * 0.45, -ry * 0.55);
    g.quadraticCurveTo(-rx * 0.95, -ry * 0.5, -rx * 1, -ry * 0.02);
  } else {
    const hi = st === "slick" ? 0.08 : L.hat ? 0.24 : 0,
      k = false ? 1.06 : 1.03;
    g.moveTo(-rx * 1, ry * (0.06 - hi));
    g.lineTo(-rx * k, -ry * 0.08);
    g.ellipse(0, -ry * 0.08, rx * k, ry * k, 0, Math.PI * 1, Math.PI * 2);
    g.lineTo(rx * 0.99, ry * (0.04 - hi));
    g.quadraticCurveTo(rx * 0.9, -ry * (0.2 + hi), rx * 0.8, -ry * (0.36 + hi));
    g.quadraticCurveTo(rx * 0.35, -ry * (0.34 + hi), -rx * 0.14, -ry * (0.6 + hi));
    g.lineTo(-rx * 0.3, -ry * (0.76 + hi));
    g.quadraticCurveTo(-rx * 0.4, -ry * (0.6 + hi), -rx * 0.52, -ry * (0.47 + hi));
    g.quadraticCurveTo(-rx * 0.66, -ry * (0.62 + hi), -rx * 0.84, -ry * (0.5 + hi));
    g.quadraticCurveTo(-rx * 0.92, -ry * (0.25 + hi), -rx * 1, ry * (0.06 - hi));
  }
  g.closePath();
}
function hairSideBack(g, L, rx, ry, view) {
  const P = () => {
    if (view === "back") {
      if (false) {
        g.moveTo(-rx * 1.14, ry * 0.5);
        g.ellipse(0, -ry * 0.08, rx * 1.12, ry * 1.04, 0, Math.PI * 0.85, Math.PI * 2.15);
        g.lineTo(rx * 0.5, ry * 0.42);
        g.lineTo(0, ry * 0.56);
        g.lineTo(-rx * 0.5, ry * 0.42);
        g.closePath();
      } else {
        const lo = L.hat ? 0.36 : 0.4;
        g.moveTo(-rx * 1, ry * lo);
        g.ellipse(0, -ry * 0.04, rx * 1.04, ry * 1, 0, Math.PI * 0.97, Math.PI * 2.03);
        g.quadraticCurveTo(rx * 0.6, ry * (lo + 0.24), rx * 0.12, ry * (lo + 0.3));
        g.lineTo(0, ry * (lo + 0.38));
        g.lineTo(-rx * 0.12, ry * (lo + 0.3));
        g.quadraticCurveTo(-rx * 0.6, ry * (lo + 0.24), -rx * 1, ry * lo);
      }
    } else {
      const long = false;
      g.moveTo(rx * 0.55, -ry * 0.82);
      g.quadraticCurveTo(rx * 0.1, -ry * 0.45, -rx * 0.12, -ry * 0.2);
      g.quadraticCurveTo(-rx * 0.3, long ? ry * 0.3 : ry * 0.05, long ? -rx * 0.3 : -rx * 0.45, long ? ry * 0.7 : ry * 0.6);
      if (long) g.quadraticCurveTo(-rx * 1.1, ry * 0.75, -rx * 1.07, 0);
      else {
        g.lineTo(-rx * 0.86, ry * 0.56);
        g.quadraticCurveTo(-rx * 1.02, ry * 0.3, -rx * 1.07, 0);
      }
      g.ellipse(0, -ry * 0.04, rx * 1.07, ry * 1.04, 0, Math.PI, Math.PI * 1.72);
      g.lineTo(rx * 0.9, -ry * 0.6);
      g.quadraticCurveTo(rx * 0.7, -ry * 0.72, rx * 0.55, -ry * 0.82);
    }
    g.closePath();
  };
  g.beginPath();
  P();
  g.fillStyle = L.hair;
  g.fill();
  dynBand(g, P, 0.03, 0.02, "#c9bccc");
  g.beginPath();
  P();
  inkS(g);
  g.lineWidth = 0.0055;
  g.strokeStyle = "rgba(36,23,38,.5)";
  if (view === "back") {
    brush(g, [rx * 0.05, -ry * 0.75], [-rx * 0.2, -ry * 0.55], [-rx * 0.1, -ry * 0.3], 0.002, 0.008, 0.001, "rgba(255,255,255,.22)");
    return;
  }
  g.beginPath();
  g.moveTo(-rx * 0.2, -ry * 0.8);
  g.quadraticCurveTo(-rx * 0.7, -ry * 0.6, -rx * 0.8, -ry * 0.1);
  g.stroke();
}
function headTex(who, view) {
  const L = LOOKS[who],
    k = L.headK ?? 1,
    rx = SK.RX * k,
    ry = SK.RY * k;
  return mk(`head:${who}:${view}`, rx * 2.8, ry * 3, rx * 1.4, ry * 1.6, 1150, (g) => {
    if (false) {
      const bx = view === "side" ? -rx * 0.75 : 0,
        by = view === "side" ? -ry * 0.75 : -ry * 1.02;
      g.beginPath();
      g.arc(bx, by, 0.075 * k, 0, 7);
      fillInk(g, L.hair);
      g.beginPath();
      g.arc(bx, by, 0.045 * k, 0.5, 2.6);
      g.lineWidth = 0.005;
      g.strokeStyle = "rgba(36,23,38,.5)";
      g.stroke();
    }
    const hp = headPts(who, view, rx, ry),
      P = () => poly(g, hp);
    inkUnder(g, P);
    g.beginPath();
    P();
    g.fillStyle = FACE;
    g.fill();
    dynBand(g, P, FACE_SH.dx * k, FACE_SH.dy * k, FACE_SH.col);
    if (!FACE_DYN && L.hat && view !== "back" && FACE_SH.brim > 0) {
      g.save();
      g.beginPath();
      P();
      g.clip();
      g.globalCompositeOperation = "multiply";
      g.beginPath();
      g.moveTo(-rx * 1.2, -ry * 1.2);
      g.lineTo(rx * 1.2, -ry * 1.2);
      g.lineTo(rx * 1.2, -ry * FACE_SH.brim + ry * 0.06);
      g.quadraticCurveTo(0, -ry * FACE_SH.brim - ry * 0.05, -rx * 1.2, -ry * FACE_SH.brim + ry * 0.1);
      g.closePath();
      g.fillStyle = FACE_SH.col;
      g.fill();
      g.restore();
    }
    g.beginPath();
    P();
    inkS(g);
    {
      const sw = SHAPES[who].w,
        sh2 = SHAPES[who].h;
      inkSil = (x, y) => {
        const r = Math.hypot(x / (rx * sw), y / (ry * sh2));
        return Math.min(L.hat ? 0.3 : 1, Math.max(0, (r - 0.9) / 0.1));
      };
      try {
        if (view === "front") hairFront(g, L, rx, ry);
        else hairSideBack(g, L, rx, ry, view);
      } finally {
        inkSil = null;
      }
    }
    if (view === "side") {
      g.beginPath();
      ell(g, -rx * 0.18, ry * 0.12, 0.03 * k, 0.042 * k);
      fillInk(g, L.skin, 0.009);
      g.beginPath();
      g.arc(-rx * 0.18, ry * 0.12, 0.016 * k, -1.2, 1.2);
      g.lineWidth = 0.005;
      g.stroke();
    }
    if (view === "back" && true && true)
      for (const sx of [-1, 1]) {
        g.beginPath();
        ell(g, sx * rx * 1, ry * 0.12, 0.028 * k, 0.04 * k);
        fillInk(g, FACE, 0.009);
      }
    if (view === "back") {
      g.beginPath();
      g.moveTo(-0.05, ry * 0.86);
      g.quadraticCurveTo(0, ry * 0.68, 0.05, ry * 0.75);
      g.lineWidth = 0.005;
      g.strokeStyle = "rgba(36,23,38,.4)";
      g.stroke();
    }
  });
}
function hatTex(who, view) {
  const L = LOOKS[who];
  if (!L.hat && !L.mask) return null;
  const k = L.headK ?? 1,
    rx = SK.RX * k,
    ry = SK.RY * k,
    col = L.hatCol,
    band = L.hatBand ?? INK,
    by0 = -ry * 0.58;
  const sd = view === "side" ? 1 : 0;
  const tilt = view === "side" ? (false ? 0.04 : 0.07) : view === "back" ? -SHAPES[who].tilt : SHAPES[who].tilt;
  const bg = TL_BIG(L);
  return mk(`hat:${who}:${view}`, rx * (bg ? 3.8 : 3.2), ry * (bg ? 3.6 : 2.6), rx * (bg ? 1.9 : 1.6), ry * (bg ? 1.95 : 1.85), 1100, (g) => {
    if (false) maskTL(g, L, who, view, rx, ry);
    const by = false ? by0 - 0.025 : false ? by0 + 0.01 : by0;
    g.translate(0, by);
    g.rotate(tilt);
    g.translate(0, -by);
    const lens = (cx, hw, th, up, half) => {
      g.beginPath();
      g.moveTo(cx - hw, by - up);
      if (!half) g.quadraticCurveTo(cx, by - th * 1.9, cx + hw, by - up);
      else g.quadraticCurveTo(cx, by + th * 0.1, cx + hw, by - up);
      g.quadraticCurveTo(cx, by + th * 2.1, cx - hw, by - up);
      g.closePath();
      fillInk(g, col);
    };
    if (false) {
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, false);
      const C = () => {
        g.moveTo(-rx * 0.78, by);
        g.lineTo(-rx * 0.68, by - 0.15);
        g.quadraticCurveTo(-rx * 0.56, by - 0.205, -rx * 0.22, by - 0.19);
        g.lineTo(-rx * 0.02, by - 0.155);
        g.lineTo(rx * 0.2, by - 0.195);
        g.quadraticCurveTo(rx * 0.58, by - 0.205, rx * 0.7, by - 0.15);
        g.lineTo(rx * 0.8, by);
        g.closePath();
      };
      inkUnder(g, C, 0.6);
      g.beginPath();
      C();
      g.fillStyle = col;
      g.fill();
      dynBand(g, C, 0.04, 0, "#c8bccf");
      g.save();
      g.beginPath();
      C();
      g.clip();
      g.fillStyle = band;
      g.beginPath();
      g.moveTo(-rx, by - 0.05);
      g.lineTo(rx, by - 0.058);
      g.lineTo(rx, by - 0.008);
      g.lineTo(-rx, by - 0.008);
      g.closePath();
      g.fill();
      g.restore();
      g.beginPath();
      C();
      inkS(g);
      brush(g, [-rx * 0.12, by - 0.17], [-rx * 0.06, by - 0.13], [-rx * 0.02, by - 0.11], 0.002, 0.007, 0.001);
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, true);
    } else if (false) {
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, false);
      const C = () => {
        g.moveTo(-rx * 0.74, by);
        g.lineTo(-rx * 0.66, by - 0.125);
        g.lineTo(rx * 0.66, by - 0.125);
        g.lineTo(rx * 0.74, by);
        g.closePath();
      };
      inkUnder(g, C, 0.6);
      g.beginPath();
      C();
      g.fillStyle = col;
      g.fill();
      g.save();
      g.beginPath();
      C();
      g.clip();
      g.fillStyle = band;
      g.fillRect(-rx, by - 0.062, rx * 2, 0.042);
      g.lineWidth = 0.004;
      g.strokeStyle = "rgba(122,59,34,.45)";
      for (let x = -rx * 0.7; x < rx * 0.7; x += 0.02) {
        g.beginPath();
        g.moveTo(x, by - 0.125);
        g.lineTo(x + 0.01, by - 0.062);
        g.stroke();
      }
      g.restore();
      g.beginPath();
      C();
      inkS(g);
      g.beginPath();
      ell(g, 0, by - 0.125, rx * 0.66, 0.026);
      fillInk(g, col);
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, true);
    } else if (false) {
      const C = () => {
        g.moveTo(-rx * 1.12, by + 0.05);
        g.bezierCurveTo(-rx * 1.2, by - 0.24, rx * 1.14, by - 0.22, rx * 1.14, by + 0.09);
        g.lineTo(rx * 1.22, by + 0.13);
        g.quadraticCurveTo(rx * 0.3, by + 0.02, -rx * 1, by + 0.09);
        g.lineTo(-rx * 1.12, by + 0.05);
        g.closePath();
      };
      inkUnder(g, C, 0.6);
      g.beginPath();
      C();
      g.fillStyle = col;
      g.fill();
      dynBand(g, C, 0.04, 0.02, "#c8bccf");
      g.save();
      g.beginPath();
      C();
      g.clip();
      g.beginPath();
      g.moveTo(-rx * 1.2, by + 0.01);
      g.quadraticCurveTo(0, by - 0.06, rx * 1.2, by + 0.05);
      g.lineWidth = 0.035;
      g.strokeStyle = band;
      g.stroke();
      g.restore();
      g.beginPath();
      C();
      inkS(g);
      const fx = sd ? -rx * 0.45 : rx * 0.62;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566;
        g.beginPath();
        g.arc(fx + Math.cos(a) * 0.022, by - 0.04 + Math.sin(a) * 0.022, 0.019, 0, 7);
        fillInk(g, "#f2e3c0", 0.005);
      }
      g.beginPath();
      g.arc(fx, by - 0.04, 0.014, 0, 7);
      fillInk(g, "#f2b234", 0.005);
    } else if (false) {
      const C = sd
        ? () => {
            g.moveTo(-rx * 1.06, by + 0.02);
            g.bezierCurveTo(-rx * 1.2, by - 0.2, rx * 1, by - 0.23, rx * 1.22, by - 0.01);
            g.quadraticCurveTo(0, by + 0.05, -rx * 1.06, by + 0.02);
            g.closePath();
          }
        : () => {
            g.moveTo(-rx * 1.08, by + 0.02);
            g.bezierCurveTo(-rx * 1.24, by - 0.17, rx * 1.1, by - 0.21, rx * 1.14, by - 0);
            g.quadraticCurveTo(0, by + 0.05, -rx * 1.08, by + 0.02);
            g.closePath();
          };
      inkUnder(g, C, 0.6);
      g.beginPath();
      C();
      g.fillStyle = col;
      g.fill();
      dynBand(g, C, 0.04, 0.02, "#c8bccf");
      g.save();
      g.beginPath();
      C();
      g.clip();
      g.lineWidth = 0.004;
      g.strokeStyle = "rgba(36,23,38,.35)";
      for (const a of [-0.6, -0.2, 0.2, 0.6]) {
        g.beginPath();
        g.moveTo(sd * rx * 0.1, by - 0.13);
        g.lineTo(a * rx * 1.4, by + 0.03);
        g.stroke();
      }
      g.restore();
      g.beginPath();
      C();
      inkS(g);
      g.beginPath();
      g.arc(sd * rx * 0.1, by - 0.13, 0.016, 0, 7);
      fillInk(g, col, 0.006);
      g.beginPath();
      if (sd) {
        g.moveTo(rx * 0.2, by + 0.015);
        g.lineTo(rx * 1.5, by + 0.07);
        g.quadraticCurveTo(rx * 1, by + 0.075, rx * 0.25, by + 0.05);
        g.closePath();
      } else {
        g.moveTo(-rx * 0.8, by + 0.02);
        g.quadraticCurveTo(0, by - 0.005, rx * 0.8, by + 0.02);
        g.lineTo(rx * 0.66, by + 0.06);
        g.quadraticCurveTo(0, by + 0.09, -rx * 0.66, by + 0.06);
        g.closePath();
      }
      fillInk(g, col);
    } else if (L.hat) extraHat(g, L, rx, ry, by, col, band, sd, view, lens);
  });
}
var TL_BIG = (L) => !!L.mask || false || false || false || L.hat === "stetson";
function extraHat(g, L, rx, ry, by, col, band, sd, view, lens) {
  const crown = (C, hi = "#c8bccf") => {
    inkUnder(g, C, 0.6);
    g.beginPath();
    C();
    g.fillStyle = col;
    g.fill();
    dynBand(g, C, 0.04, 0, hi);
  };
  const bandIn = (C, y0, y1) => {
    g.save();
    g.beginPath();
    C();
    g.clip();
    g.fillStyle = band;
    g.fillRect(-rx * 2, by - y1, rx * 4, y1 - y0);
    g.restore();
  };
  if (false) {
    lens(sd * 0.02, rx * 1.22, 0.03, 0.035, false);
    const C = () => {
      g.moveTo(-rx * 0.64, by);
      g.lineTo(-rx * 0.7, by - 0.31);
      g.quadraticCurveTo(0, by - 0.335, rx * 0.7, by - 0.31);
      g.lineTo(rx * 0.64, by);
      g.closePath();
    };
    crown(C);
    bandIn(C, 0.012, 0.07);
    g.beginPath();
    C();
    inkS(g);
    g.beginPath();
    ell(g, 0, by - 0.31, rx * 0.7, 0.026);
    fillInk(g, col, 0.008);
    brush(g, [-rx * 0.38, by - 0.27], [-rx * 0.42, by - 0.17], [-rx * 0.4, by - 0.09], 0.002, 0.012, 0.001, "rgba(255,255,255,.28)");
    lens(sd * 0.02, rx * 1.22, 0.03, 0.035, true);
  } else if (false) {
    lens(sd * 0.03, rx * 1.78, 0.04, 0.085, false);
    const C = () => {
      g.moveTo(-rx * 0.74, by);
      g.lineTo(-rx * 0.66, by - 0.16);
      g.quadraticCurveTo(-rx * 0.5, by - 0.225, -rx * 0.22, by - 0.215);
      g.quadraticCurveTo(0, by - 0.17, rx * 0.22, by - 0.215);
      g.quadraticCurveTo(rx * 0.5, by - 0.225, rx * 0.66, by - 0.16);
      g.lineTo(rx * 0.74, by);
      g.closePath();
    };
    crown(C);
    bandIn(C, 0.008, 0.05);
    g.beginPath();
    C();
    inkS(g);
    brush(g, [0, by - 0.185], [0, by - 0.14], [0.01, by - 0.1], 0.002, 0.007, 0.001);
    g.beginPath();
    g.arc(rx * 0.55, by - 0.03, 0.016, 0, 7);
    fillInk(g, "#d9c9a0", 0.005);
    lens(sd * 0.03, rx * 1.78, 0.04, 0.085, true);
  } else if (L.hat === "stetson") {
    lens(sd * 0.03, rx * 2.15, 0.045, 0.11, false);
    const C = () => {
      g.moveTo(-rx * 0.7, by);
      g.lineTo(-rx * 0.64, by - 0.2);
      g.quadraticCurveTo(-rx * 0.5, by - 0.275, -rx * 0.2, by - 0.26);
      g.quadraticCurveTo(0, by - 0.205, rx * 0.2, by - 0.26);
      g.quadraticCurveTo(rx * 0.5, by - 0.275, rx * 0.64, by - 0.2);
      g.lineTo(rx * 0.7, by);
      g.closePath();
    };
    crown(C, "#fff4d8");
    bandIn(C, 0.008, 0.055);
    g.beginPath();
    C();
    inkS(g);
    brush(g, [0, by - 0.225], [0.004, by - 0.17], [0.012, by - 0.12], 0.002, 0.008, 0.001);
    for (const s2 of [-1, 1])
      brush(g, [s2 * rx * 0.36, by - 0.2], [s2 * rx * 0.33, by - 0.15], [s2 * rx * 0.36, by - 0.1], 0.001, 0.005, 0.001, "rgba(36,23,38,.45)");
    lens(sd * 0.03, rx * 2.15, 0.045, 0.11, true);
  } else if (false) {
    const C = () => {
      g.moveTo(-rx * 0.8, by);
      g.bezierCurveTo(-rx * 0.84, by - 0.21, rx * 0.84, by - 0.21, rx * 0.8, by);
      g.closePath();
    };
    crown(C);
    bandIn(C, 0.008, 0.045);
    g.beginPath();
    C();
    inkS(g);
    brush(g, [-rx * 0.42, by - 0.12], [-rx * 0.2, by - 0.165], [rx * 0.05, by - 0.16], 0.002, 0.01, 0.001, "rgba(255,255,255,.3)");
    lens(sd * 0.02, rx * 1.08, 0.026, 0.04, true);
  } else if (false) {
    g.beginPath();
    g.moveTo(-rx * 1.02, by + 0.03);
    g.quadraticCurveTo(0, by - 0.02, rx * 1.02, by + 0.03);
    g.lineWidth = 0.03;
    g.strokeStyle = INK;
    g.stroke();
    g.lineWidth = 0.018;
    g.strokeStyle = band;
    g.stroke();
    if (view === "back") return;
    const V =
      view === "side"
        ? () => {
            g.moveTo(rx * 0.25, by + 0.02);
            g.lineTo(rx * 1.42, by + 0.07);
            g.quadraticCurveTo(rx * 0.9, by + 0.1, rx * 0.25, by + 0.07);
            g.closePath();
          }
        : () => {
            g.moveTo(-rx * 0.95, by + 0.03);
            g.quadraticCurveTo(0, by - 0.01, rx * 0.95, by + 0.03);
            g.lineTo(rx * 0.78, by + 0.1);
            g.quadraticCurveTo(0, by + 0.13, -rx * 0.78, by + 0.1);
            g.closePath();
          };
    g.beginPath();
    V();
    g.fillStyle = col;
    g.globalAlpha = 0.82;
    g.fill();
    g.globalAlpha = 1;
    inkS(g, 0.009);
    g.beginPath();
    V();
    g.save();
    g.clip();
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.fillRect(-rx * 2, by + 0, rx * 4, 0.035);
    g.restore();
  } else if (false) {
    const m = sd ? -1 : 1;
    const C = () => {
      g.moveTo(-rx * 1, by + 0.05);
      g.bezierCurveTo(-rx * 1.1, by - 0.26, rx * 0.4 * m, by - 0.36, rx * 1.3 * m, by - 0.02);
      g.quadraticCurveTo(rx * 1.42 * m, by + 0.14, rx * 1.46 * m, by + 0.22);
      g.quadraticCurveTo(rx * 1.12 * m, by + 0.02, rx * 0.9 * m, by - 0.06);
      g.quadraticCurveTo(rx * 0.6, by - 0, rx * 1, by + 0.05);
      g.closePath();
    };
    crown(C, "#d8d0e0");
    g.save();
    g.beginPath();
    C();
    g.clip();
    g.strokeStyle = band;
    g.lineWidth = 0.034;
    for (let k = -6; k < 8; k++) {
      g.beginPath();
      g.moveTo(-rx * 2 + k * 0.09, by + 0.2);
      g.lineTo(-rx * 2 + k * 0.09 + 0.3, by - 0.4);
      g.stroke();
    }
    g.restore();
    g.beginPath();
    C();
    inkS(g);
    const Bd = () => {
      g.moveTo(-rx * 1.04, by + 0.02);
      g.quadraticCurveTo(0, by - 0.04, rx * 1.04, by + 0.02);
      g.lineTo(rx * 1.04, by + 0.07);
      g.quadraticCurveTo(0, by + 0.02, -rx * 1.04, by + 0.07);
      g.closePath();
    };
    g.beginPath();
    Bd();
    fillInk(g, "#fbf6ea", 0.008);
    g.beginPath();
    g.arc(rx * 1.47 * m, by + 0.24, 0.045, 0, 7);
    fillInk(g, "#fbf6ea", 0.008);
  }
}
function lineP0(g, pts) {
  g.beginPath();
  g.moveTo(...pts[0]);
  for (const p of pts.slice(1)) g.lineTo(...p);
  g.lineWidth = 0.006;
  g.strokeStyle = INK;
  g.stroke();
}
function itemTex(kind) {
  const B = {
    mug: [-0.1, -0.23, 0.12, 0.05],
    ham: [-0.12, -0.34, 0.12, 0.06],
    salt: [-0.07, -0.25, 0.07, 0.05],
    purse: [-0.16, -0.1, 0.26, 0.42],
    fork: [-0.08, -0.3, 0.1, 0.05],
  };
  const [x0, y0, x1, y1] = B[kind],
    W = 0.008;
  return mk(`item:${kind}`, x1 - x0, y1 - y0, -x0, -y0, 1e3, (g) => {
    const P = (pts, col, w = W) => {
      g.beginPath();
      poly(g, pts);
      fillInk(g, col, w);
    };
    if (false) {
      P(
        [
          [-0.022, 0],
          [0.02, -0.01],
          [0.034, 0.075],
          [-0.004, 0.085],
        ],
        "#8a5030",
      );
      g.beginPath();
      g.moveTo(-0.005, 0.02);
      g.lineTo(0.012, 0.06);
      inkS(g, 0.004, "rgba(36,23,38,.5)");
      P(
        [
          [-0.026, -0.02],
          [0.03, -0.02],
          [0.03, -0.1],
          [-0.026, -0.1],
        ],
        "#4a4c56",
      );
      g.beginPath();
      ell(g, 0, -0.065, 0.03, 0.04);
      fillInk(g, "#5a5c68", W);
      P(
        [
          [-0.012, -0.1],
          [0.012, -0.1],
          [0.011, -0.29],
          [-0.011, -0.29],
        ],
        "#4a4c56",
      );
      P(
        [
          [-0.004, -0.29],
          [0.004, -0.29],
          [0.003, -0.305],
          [-0.003, -0.305],
        ],
        "#4a4c56",
        0.004,
      );
      g.beginPath();
      g.moveTo(-0.004, -0.11);
      g.lineTo(-0.004, -0.28);
      inkS(g, 0.005, "rgba(255,255,255,.35)");
      g.beginPath();
      g.arc(0.018, -0.008, 0.016, 0.2, 2.6);
      inkS(g, 0.006);
    } else if (false) {
      for (const x of [-0.05, -0.02, 0.01, 0.04]) {
        P(
          [
            [x, -0.15],
            [x + 0.03, -0.15],
            [x + 0.03, 0.13],
            [x, 0.13],
          ],
          "#c8302a",
          0.006,
        );
        g.fillStyle = "rgba(255,255,255,.25)";
        g.fillRect(x + 0.004, -0.14, 0.006, 0.26);
      }
      for (const y of [-0.08, 0.06])
        P(
          [
            [-0.056, y - 0.012],
            [0.076, y - 0.012],
            [0.076, y + 0.012],
            [-0.056, y + 0.012],
          ],
          "#c8a060",
          0.005,
        );
      g.fillStyle = "#2a1d18";
      g.font = "bold 0.03px Georgia";
      g.save();
      g.translate(0.012, 0);
      g.rotate(-Math.PI / 2);
      g.textAlign = "center";
      g.fillText("TNT", 0, 0.008);
      g.restore();
      g.beginPath();
      g.moveTo(0, -0.15);
      g.quadraticCurveTo(0, -0.22, 0.06, -0.24);
      inkS(g, 0.009);
      g.beginPath();
      g.moveTo(0, -0.15);
      g.quadraticCurveTo(0, -0.22, 0.06, -0.24);
      inkS(g, 0.005, "#e8e0c8");
      g.fillStyle = "#ffd44a";
      g.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2,
          r = k % 2 ? 0.014 : 0.04;
        g.lineTo(0.064 + Math.cos(a) * r, -0.245 + Math.sin(a) * r);
      }
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(0.064, -0.245, 0.012, 0, 7);
      g.fillStyle = "#fff6d0";
      g.fill();
    } else if (false) {
      g.beginPath();
      g.moveTo(0, -0.02);
      g.lineTo(0, 0.06);
      g.lineTo(0.09, 0.1);
      g.lineTo(0.09, 0.2);
      g.lineTo(0, 0.24);
      g.lineTo(0, 0.34);
      inkS(g, 0.024);
      g.beginPath();
      g.moveTo(0, -0.02);
      g.lineTo(0, 0.06);
      g.lineTo(0.09, 0.1);
      g.lineTo(0.09, 0.2);
      g.lineTo(0, 0.24);
      g.lineTo(0, 0.34);
      inkS(g, 0.012, "#8a8c96");
      g.beginPath();
      ell(g, 0, -0.035, 0.045, 0.028);
      fillInk(g, "#8a5030", W);
      g.beginPath();
      ell(g, 0.09, 0.15, 0.022, 0.045);
      fillInk(g, "#8a5030", W);
      P(
        [
          [-0.006, 0.34],
          [0.006, 0.34],
          [0, 0.375],
        ],
        "#c8ccd4",
        0.004,
      );
    } else if (false) {
      g.beginPath();
      g.moveTo(-0.06, 0.09);
      g.quadraticCurveTo(0, -0.05, 0.06, 0.09);
      inkS(g, 0.008);
      P(
        [
          [-0.05, 0.1],
          [0.05, 0.1],
          [0.035, 0.08],
          [-0.035, 0.08],
        ],
        "#3a3a44",
      );
      g.beginPath();
      ell(g, 0, 0.19, 0.058, 0.08);
      g.fillStyle = "#ffd76a";
      g.fill();
      inkS(g, W);
      g.beginPath();
      ell(g, 0, 0.2, 0.028, 0.045);
      g.fillStyle = "#fff6c8";
      g.fill();
      g.beginPath();
      g.moveTo(0, 0.11);
      g.lineTo(0, 0.27);
      inkS(g, 0.005, "#3a3a44");
      g.beginPath();
      g.moveTo(-0.055, 0.19);
      g.lineTo(0.055, 0.19);
      inkS(g, 0.004, "#3a3a44");
      P(
        [
          [-0.065, 0.27],
          [0.065, 0.27],
          [0.06, 0.31],
          [-0.06, 0.31],
        ],
        "#8a2a22",
      );
    } else if (false) {
      const C = () => {
        g.moveTo(-0.11, 0.02);
        g.lineTo(-0.11, -0.17);
        g.quadraticCurveTo(-0.11, -0.29, 0, -0.29);
        g.quadraticCurveTo(0.11, -0.29, 0.11, -0.17);
        g.lineTo(0.11, 0.02);
        g.closePath();
      };
      g.beginPath();
      C();
      fillInk(g, "#8a5028", W);
      P(
        [
          [-0.125, 0.02],
          [0.125, 0.02],
          [0.125, 0.045],
          [-0.125, 0.045],
        ],
        "#6a3a1e",
      );
      g.beginPath();
      g.arc(0, -0.15, 0.075, 0, 7);
      fillInk(g, "#fbf6e8", 0.007);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        g.beginPath();
        g.moveTo(Math.sin(a) * 0.062, -0.15 - Math.cos(a) * 0.062);
        g.lineTo(Math.sin(a) * 0.07, -0.15 - Math.cos(a) * 0.07);
        inkS(g, 0.004);
      }
      g.beginPath();
      g.moveTo(0, -0.15);
      g.lineTo(-0.034, -0.17);
      inkS(g, 0.007);
      g.beginPath();
      g.moveTo(0, -0.15);
      g.lineTo(0.03, -0.2);
      inkS(g, 0.005);
      g.beginPath();
      g.arc(0, -0.15, 0.008, 0, 7);
      g.fillStyle = INK;
      g.fill();
      g.beginPath();
      g.arc(0, -0.05, 0.022, 0, 7);
      fillInk(g, "#d9b25a", 0.005);
    } else if (false) {
      g.beginPath();
      g.arc(0, 0, 0.036, 0, 7);
      g.arc(0, 0, 0.017, 0, 7, true);
      fillInk(g, "#d9b25a", 0.007);
      P(
        [
          [-0.009, -0.03],
          [0.009, -0.03],
          [0.009, -0.24],
          [-0.009, -0.24],
        ],
        "#d9b25a",
        0.007,
      );
      P(
        [
          [0.009, -0.24],
          [0.05, -0.24],
          [0.05, -0.2],
          [0.03, -0.2],
          [0.03, -0.18],
          [0.009, -0.18],
        ],
        "#d9b25a",
        0.007,
      );
    } else if (false) {
      P(
        [
          [-0.17, 0.02],
          [0.17, 0.02],
          [0.17, -0.24],
          [-0.17, -0.24],
        ],
        "#c9a24a",
      );
      P(
        [
          [-0.15, -0.02],
          [0.15, -0.02],
          [0.15, -0.22],
          [-0.15, -0.22],
        ],
        "#2a2c34",
        0.006,
      );
      for (const x of [-0.075, 0.075]) {
        g.beginPath();
        g.arc(x, -0.12, 0.058, 0, 7);
        fillInk(g, "#fbf6e8", 0.006);
        g.beginPath();
        g.moveTo(x, -0.12);
        g.lineTo(x + 0.02, -0.16);
        inkS(g, 0.005);
        g.beginPath();
        g.moveTo(x, -0.12);
        g.lineTo(x - 0.03, -0.1);
        inkS(g, 0.006);
      }
      g.fillStyle = "rgba(200,230,255,0.25)";
      g.beginPath();
      g.moveTo(-0.15, -0.22);
      g.lineTo(-0.05, -0.22);
      g.lineTo(-0.15, -0.1);
      g.closePath();
      g.fill();
      for (const x of [-0.15, 0.15]) {
        g.beginPath();
        g.arc(x, -0.23, 0.01, 0, 7);
        g.fillStyle = INK;
        g.fill();
      }
    } else if (false) {
      P(
        [
          [-0.06, 0.02],
          [0.06, 0.02],
          [0.05, 0.04],
          [-0.05, 0.04],
        ],
        "#c9a24a",
        0.006,
      );
      P(
        [
          [-0.016, 0.02],
          [0.016, 0.02],
          [0.016, -0.13],
          [-0.016, -0.13],
        ],
        "#fbf6ea",
        0.006,
      );
      g.beginPath();
      g.moveTo(0, -0.2);
      g.quadraticCurveTo(0.022, -0.155, 0, -0.135);
      g.quadraticCurveTo(-0.022, -0.155, 0, -0.2);
      g.fillStyle = "#ffb040";
      g.fill();
      g.beginPath();
      ell(g, 0, -0.152, 0.007, 0.014);
      g.fillStyle = "#fff6c8";
      g.fill();
    } else if (kind === "mug") {
      g.beginPath();
      g.arc(0.07, -0.09, 0.038, -1.4, 1.4);
      inkS(g, 0.02);
      g.beginPath();
      g.arc(0.07, -0.09, 0.038, -1.4, 1.4);
      inkS(g, 0.01, "#e8eef0");
      P(
        [
          [-0.07, 0.03],
          [0.07, 0.03],
          [0.07, -0.16],
          [-0.07, -0.16],
        ],
        "#e8a830",
      );
      g.fillStyle = "rgba(255,255,255,.35)";
      g.fillRect(-0.055, -0.15, 0.018, 0.17);
      for (const [x, r] of [
        [-0.05, 0.035],
        [-0.01, 0.042],
        [0.035, 0.038],
        [0.06, 0.03],
      ]) {
        g.beginPath();
        g.arc(x, -0.165, r, 0, 7);
        fillInk(g, "#fbf8f0", 0.006);
      }
      g.beginPath();
      g.moveTo(-0.07, -0.16);
      g.lineTo(0.07, -0.16);
      g.strokeStyle = "#fbf8f0";
      g.lineWidth = 0.02;
      g.stroke();
    } else if (kind === "ham") {
      P(
        [
          [-0.014, 0.045],
          [0.014, 0.045],
          [0.016, -0.08],
          [-0.016, -0.08],
        ],
        "#f6eedc",
        0.006,
      );
      for (const x of [-0.02, 0.02]) {
        g.beginPath();
        g.arc(x, 0.05, 0.02, 0, 7);
        fillInk(g, "#f6eedc", 0.006);
      }
      const H = () => {
        g.moveTo(-0.02, -0.07);
        g.bezierCurveTo(-0.11, -0.1, -0.12, -0.24, -0.06, -0.29);
        g.quadraticCurveTo(0, -0.32, 0.06, -0.29);
        g.bezierCurveTo(0.12, -0.24, 0.11, -0.1, 0.02, -0.07);
        g.closePath();
      };
      g.beginPath();
      H();
      fillInk(g, "#b8541e", W);
      g.save();
      g.beginPath();
      H();
      g.clip();
      g.fillStyle = "rgba(122,40,12,.55)";
      g.beginPath();
      g.ellipse(0.05, -0.17, 0.06, 0.13, 0, 0, 7);
      g.fill();
      g.strokeStyle = "rgba(255,214,140,.7)";
      g.lineWidth = 0.005;
      for (let k = -6; k < 6; k++) {
        g.beginPath();
        g.moveTo(-0.15 + k * 0.04, -0.06);
        g.lineTo(0 + k * 0.04, -0.32);
        g.stroke();
        g.beginPath();
        g.moveTo(0.15 + k * 0.04, -0.06);
        g.lineTo(0 + k * 0.04, -0.32);
        g.stroke();
      }
      g.fillStyle = "#3a160a";
      for (const [x, y] of [
        [-0.04, -0.13],
        [0, -0.17],
        [0.04, -0.13],
        [-0.04, -0.21],
        [0.04, -0.21],
        [0, -0.25],
      ]) {
        g.beginPath();
        g.arc(x, y, 0.006, 0, 7);
        g.fill();
      }
      g.fillStyle = "rgba(255,240,200,.5)";
      g.beginPath();
      g.ellipse(-0.05, -0.2, 0.014, 0.05, -0.2, 0, 7);
      g.fill();
      g.restore();
      g.beginPath();
      g.ellipse(-0.005, -0.275, 0.07, 0.028, -0.08, 0, 7);
      fillInk(g, "#f6e8d4", 0.006);
      g.beginPath();
      g.ellipse(-0.005, -0.275, 0.055, 0.019, -0.08, 0, 7);
      g.fillStyle = "#ee8f8a";
      g.fill();
      g.beginPath();
      g.arc(0.06, -0.27, 0.022, 0, 7);
      g.fillStyle = INK;
      g.fill();
      g.beginPath();
      g.arc(0.06, -0.27, 0.016, 0, 7);
      g.fillStyle = "#ee8f8a";
      g.fill();
    } else if (kind === "fork") {
      P(
        [
          [-0.008, 0.04],
          [0.008, 0.04],
          [0.006, -0.13],
          [-0.006, -0.13],
        ],
        "#c8ccd6",
        0.005,
      );
      for (const x of [-0.02, -0.007, 0.007, 0.02])
        lineP0(g, [
          [x * 0.6, -0.13],
          [x, -0.19],
        ]);
      g.beginPath();
      g.moveTo(-0.07, -0.17);
      g.quadraticCurveTo(-0.06, -0.27, 0, -0.26);
      g.quadraticCurveTo(0.07, -0.27, 0.075, -0.17);
      g.quadraticCurveTo(0, -0.2, -0.07, -0.17);
      g.closePath();
      fillInk(g, "#c25e54", 0.006);
      g.strokeStyle = "rgba(246,222,206,.6)";
      g.lineWidth = 0.004;
      for (const k of [0, 1]) {
        g.beginPath();
        g.moveTo(-0.045 + k * 0.04, -0.235);
        g.quadraticCurveTo(-0.02 + k * 0.04, -0.215, 0 + k * 0.04, -0.235);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(-0.06, -0.18);
      g.quadraticCurveTo(0, -0.205, 0.065, -0.18);
      g.lineWidth = 0.01;
      g.strokeStyle = "#f2e4c8";
      g.stroke();
      g.beginPath();
      g.moveTo(-0.068, -0.172);
      g.quadraticCurveTo(0, -0.198, 0.072, -0.172);
      g.lineWidth = 0.004;
      g.strokeStyle = "#7a3418";
      g.stroke();
    } else if (kind === "purse") {
      g.scale(1.6, 1.6);
      g.beginPath();
      g.moveTo(-0.06, 0);
      g.quadraticCurveTo(-0.08, 0.16, 0, 0.17);
      g.quadraticCurveTo(0.08, 0.16, 0.06, 0);
      g.closePath();
      fillInk(g, "#8a5a32", 0.007);
      g.beginPath();
      g.ellipse(0, 0.165, 0.045, 0.014, 0, 0, 7);
      fillInk(g, "#3a2416", 0.005);
      lineP0(g, [
        [-0.03, 0],
        [0, -0.04],
        [0.03, 0],
      ]);
      for (const s2 of [-1, 1]) {
        g.beginPath();
        g.ellipse(0.1 + s2 * 0.022, 0.215, 0.022, 0.013, s2 * 0.5, 0, 7);
        fillInk(g, "#d8ccb0", 0.004);
      }
      g.beginPath();
      g.ellipse(0.1, 0.215, 0.006, 0.014, 0, 0, 7);
      g.fillStyle = INK;
      g.fill();
    } else if (kind === "salt") {
      P(
        [
          [-0.045, 0.03],
          [0.045, 0.03],
          [0.04, -0.17],
          [-0.04, -0.17],
        ],
        "#e4f2f6",
        0.006,
      );
      P(
        [
          [-0.036, 0.022],
          [0.036, 0.022],
          [0.033, -0.12],
          [-0.033, -0.12],
        ],
        "#ffffff",
        0.004,
      );
      P(
        [
          [-0.044, -0.17],
          [0.044, -0.17],
          [0.036, -0.215],
          [-0.036, -0.215],
        ],
        "#c8ccd6",
        0.006,
      );
      g.fillStyle = INK;
      for (const x of [-0.016, 0, 0.016]) {
        g.beginPath();
        g.arc(x, -0.2, 0.004, 0, 7);
        g.fill();
      }
      g.fillStyle = "rgba(255,255,255,.75)";
      g.fillRect(-0.03, -0.15, 0.008, 0.15);
    }
  });
}
var EXPR = {
  neutral: { e: "lid", b: "flat", m: "line" },
  happy: { e: "happy", b: "up", m: "smile" },
  fake: { e: "wide", b: "high", m: "teeth" },
  sad: { e: "dot", b: "worried", m: "frown" },
  smirk: { e: "half", b: "smirk", m: "smirk" },
  worried: { e: "wide", b: "worried", m: "wavy" },
  surprised: { e: "wide", b: "high", m: "o" },
  closed: { e: "closed", b: "flat", m: "smile" },
  wink: { e: "wink", b: "smirk", m: "smirk" },
  angry: { e: "lid", b: "angry", m: "frown" },
  smug: { e: "half", b: "smirk", m: "smile" },
  tired: { e: "tired", b: "worried", m: "pant" },
  proud: { e: "lid", b: "up", m: "smirk" },
  rage: { e: "dot", b: "angry", m: "grit" },
  grin: { e: "wide", b: "up", m: "grin" },
  shock: { e: "wide", b: "high", m: "teeth" },
};
var EX = 0.075;
function eyesTex(k, q = 0) {
  q = Math.max(-2, Math.min(2, Math.round(q)));
  const px = q * 0.0085;
  return mk(`eyes:${k}:${q}`, 0.32, 0.16, 0.16, 0.08, 1300, (g) => {
    for (const s of [-1, 1]) {
      const x = s * EX;
      let kk = k;
      if (k === "wink") kk = s > 0 ? "happy" : "dot";
      g.beginPath();
      if (kk === "dot") {
        ell(g, x, 0, 0.019, 0.027);
        g.fillStyle = INK;
        g.fill();
        g.beginPath();
        g.arc(x - 0.006, -0.01, 0.0055, 0, 7);
        g.fillStyle = "#fff";
        g.fill();
      } else if (kk === "wide") {
        ell(g, x, 0, 0.034, 0.038);
        fillInk(g, "#fff", 0.008);
        g.beginPath();
        g.arc(x + px, 0.004, 0.014, 0, 7);
        g.fillStyle = INK;
        g.fill();
        g.beginPath();
        g.arc(x + px - 0.004, -0.001, 0.004, 0, 7);
        g.fillStyle = "#fff";
        g.fill();
      } else if (kk === "lid") {
        g.save();
        g.beginPath();
        g.moveTo(x - 0.05, -0.006 + s * 0.002);
        g.lineTo(x + 0.05, -0.006 - s * 0.002);
        g.lineTo(x + 0.05, 0.06);
        g.lineTo(x - 0.05, 0.06);
        g.closePath();
        g.clip();
        g.beginPath();
        ell(g, x, 0.004, 0.0205, 0.03);
        g.fillStyle = INK;
        g.fill();
        g.restore();
        brush(g, [x - s * 0.031, -0.0075 - 5e-4], [x, -0.0075], [x + s * 0.031, -0.0055], 0.009, 0.0095, 0.004);
      } else if (kk === "happy") brush(g, [x - 0.026, 0.0075], [x, -0.0315], [x + 0.026, 0.0075], 0.004, 0.013, 0.004);
      else if (kk === "closed") brush(g, [x - 0.0224, -0.003], [x, 0.027], [x + 0.0224, -0.003], 0.004, 0.012, 0.004);
      else if (kk === "blink") {
        g.moveTo(x - 0.022, 0.004);
        g.quadraticCurveTo(x, 0.01, x + 0.022, 0.004);
        g.lineWidth = 0.01;
        g.strokeStyle = INK;
        g.stroke();
      } else if (kk === "half" || kk === "tired") {
        g.ellipse(x, 0, 0.02, 0.026, 0, 0, Math.PI);
        g.closePath();
        g.fillStyle = INK;
        g.fill();
        g.beginPath();
        g.moveTo(x - 0.03, -0.001);
        g.lineTo(x + 0.03, -0.001);
        g.lineWidth = 0.009;
        g.strokeStyle = INK;
        g.stroke();
        if (kk === "tired") {
          g.beginPath();
          g.arc(x, 0.012, 0.026, Math.PI * 0.2, Math.PI * 0.8);
          g.lineWidth = 0.004;
          g.strokeStyle = "rgba(36,23,38,.6)";
          g.stroke();
        }
      }
    }
  });
}
function browsTex(k) {
  return mk(`brows3:${k}`, 0.36, 0.15, 0.18, 0.075, 1300, (g) => {
    for (const s of [-1, 1]) {
      const i = s * 0.022,
        o = s * 0.134,
        W0 = 0.021,
        WM = 0.0195,
        W1 = 0.008;
      const b = (y0, cy, y1, w0 = W0) => brush(g, [i, y0], [(i + o) / 2, cy], [o, y1], w0, WM, W1);
      if (k === "flat") b(0.01, -0.004, -0.004);
      else if (k === "up") b(0.002, -0.026, -0.002);
      else if (k === "high") b(-0.016, -0.044, -0.018);
      else if (k === "worried") b(-0.024, -0.008, 0.012);
      else if (k === "angry") b(0.022, 0.002, -0.014, 0.028);
      else if (k === "smirk") {
        if (s > 0) b(-0.012, -0.042, -0.014);
        else b(0.012, 0.008, 0.004);
      }
    }
  });
}
function mouthTex(m, v) {
  return mk(`mouth2:${m}:${v}`, 0.28, 0.2, 0.14, 0.08, 1300, (g) => {
    const L = 0.0095;
    g.strokeStyle = INK;
    g.lineWidth = L;
    const openD = (w, h, teeth = true) => {
      const P = () => {
        g.moveTo(-w, -0.012);
        g.quadraticCurveTo(0, -0.022, w, -0.012);
        g.quadraticCurveTo(w * 0.95, h, 0, h);
        g.quadraticCurveTo(-w * 0.95, h, -w, -0.012);
        g.closePath();
      };
      g.beginPath();
      P();
      g.fillStyle = "#6a1e2a";
      g.fill();
      g.save();
      g.beginPath();
      P();
      g.clip();
      g.beginPath();
      ell(g, 0, h, w * 0.65, h * 0.5);
      g.fillStyle = "#e8737a";
      g.fill();
      if (teeth) {
        g.fillStyle = "#fff";
        g.fillRect(-w, -0.03, w * 2, 0.026);
      }
      g.restore();
      g.beginPath();
      P();
      inkS(g, L);
    };
    const teethBox = (w, h, gap) => {
      const P = () => {
        const r = Math.min(h / 2, 0.02);
        g.moveTo(-w + r, -h / 2);
        g.lineTo(w - r, -h / 2);
        g.quadraticCurveTo(w, -h / 2, w, -h / 2 + r);
        g.lineTo(w, h / 2 - r);
        g.quadraticCurveTo(w, h / 2, w - r, h / 2);
        g.lineTo(-w + r, h / 2);
        g.quadraticCurveTo(-w, h / 2, -w, h / 2 - r);
        g.lineTo(-w, -h / 2 + r);
        g.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2);
        g.closePath();
      };
      g.beginPath();
      P();
      g.fillStyle = gap > 0 ? "#6a1e2a" : "#fff";
      g.fill();
      g.save();
      g.beginPath();
      P();
      g.clip();
      g.fillStyle = "#fff";
      if (gap > 0) {
        g.fillRect(-w, -h / 2, w * 2, (h - gap) / 2);
        g.fillRect(-w, gap / 2, w * 2, (h - gap) / 2);
      }
      g.lineWidth = 0.005;
      g.strokeStyle = INK;
      const n = Math.round(w / 0.019);
      for (let i = -n + 1; i < n; i++) {
        g.beginPath();
        g.moveTo(i * (w / n), -h / 2);
        g.lineTo(i * (w / n), h / 2);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(-w, gap > 0 ? -gap / 2 : 0);
      g.lineTo(w, gap > 0 ? -gap / 2 : 0);
      if (gap > 0) {
        g.moveTo(-w, gap / 2);
        g.lineTo(w, gap / 2);
      }
      g.stroke();
      g.restore();
      g.beginPath();
      P();
      inkS(g, L);
    };
    const talkOpen = v !== "M";
    if (m === "teeth" || m === "grit") {
      const w = m === "teeth" ? 0.06 : 0.048;
      teethBox(w, v === "A" ? 0.06 : v === "O" ? 0.055 : 0.042, v === "A" ? 0.022 : v === "O" ? 0.016 : v === "E" ? 0.008 : 0);
      if (m === "teeth") {
        g.beginPath();
        g.moveTo(-w - 0.012, -0.016);
        g.quadraticCurveTo(-w - 0.004, -0.004, -w, 0);
        g.moveTo(w + 0.012, -0.016);
        g.quadraticCurveTo(w + 0.004, -0.004, w, 0);
        g.lineWidth = 0.007;
        g.stroke();
      }
      return;
    }
    if (talkOpen) {
      if (v === "A") openD(m === "grin" ? 0.058 : 0.036, m === "grin" ? 0.065 : 0.045, m === "grin");
      else if (v === "E") openD(m === "grin" ? 0.06 : 0.038, 0.026, m === "grin");
      else {
        g.beginPath();
        ell(g, 0.003, 0.01, 0.019, 0.025);
        g.fillStyle = "#6a1e2a";
        g.fill();
        inkS(g, L);
      }
      return;
    }
    g.beginPath();
    if (m === "line") brush(g, [-0.024, 0.005], [0.004, 0.008], [0.03, -0.005], 0.004, 0.0105, 0.005);
    else if (m === "smile") brush(g, [-0.03, -0.002], [0, 0.024], [0.036, -0.016], 0.004, 0.0115, 0.005);
    else if (m === "grin") openD(0.058, 0.065);
    else if (m === "frown") brush(g, [-0.03, 0.01], [-0.004, -0.012], [0.028, 0.018], 0.005, 0.011, 0.004);
    else if (m === "smirk") {
      brush(g, [-0.026, 0.008], [0.008, 0.014], [0.036, -0.012], 0.004, 0.0105, 0.006);
      g.beginPath();
      g.moveTo(0.032, -0.02);
      g.quadraticCurveTo(0.043, -0.011, 0.038, -0.003);
      g.lineWidth = 0.0055;
      g.stroke();
    } else if (m === "o") {
      ell(g, 0.004, 0.008, 0.016, 0.021);
      g.fillStyle = "#6a1e2a";
      g.fill();
      inkS(g, L);
    } else if (m === "wavy") {
      g.moveTo(-0.03, 0.006);
      for (let i = 1; i <= 5; i++) g.lineTo(-0.03 + i * 0.0125, (i % 2 ? -0.005 : 0.005) - i * 0.0015);
      g.lineWidth = 0.0094;
      g.stroke();
    } else if (m === "pant") {
      ell(g, 0, 0.012, 0.03, 0.026);
      g.fillStyle = "#6a1e2a";
      g.fill();
      g.save();
      g.clip();
      g.beginPath();
      ell(g, 0, 0.034, 0.02, 0.014);
      g.fillStyle = "#e8737a";
      g.fill();
      g.restore();
      g.beginPath();
      ell(g, 0, 0.012, 0.03, 0.026);
      inkS(g, L);
    }
  });
}
function accTex(who) {
  const L = LOOKS[who];
  return mk(`acc2:${who}`, 0.44, 0.32, 0.22, 0.16, 1200, (g) => {
    g.fillStyle = "rgba(232,110,100,.14)";
    for (const s of [-1, 1]) {
      g.beginPath();
      ell(g, s * 0.128, 0.058, 0.03, 0.018);
      g.fill();
    }
    if (L.mustache) {
      const P = () => {
        g.moveTo(0, 0.045);
        g.bezierCurveTo(-0.02, 0.03, -0.065, 0.03, -0.07, 0.065);
        g.quadraticCurveTo(-0.035, 0.062, 0, 0.07);
        g.quadraticCurveTo(0.035, 0.062, 0.07, 0.065);
        g.bezierCurveTo(0.065, 0.03, 0.02, 0.03, 0, 0.045);
        g.closePath();
      };
      if (L.bigStache) {
        const B = () => {
          g.moveTo(0, 0.04);
          g.bezierCurveTo(-0.03, 0.02, -0.09, 0.03, -0.1, 0.075);
          g.quadraticCurveTo(-0.1, 0.11, -0.115, 0.125);
          g.quadraticCurveTo(-0.07, 0.11, -0.055, 0.08);
          g.quadraticCurveTo(-0.025, 0.075, 0, 0.078);
          g.quadraticCurveTo(0.025, 0.075, 0.055, 0.08);
          g.quadraticCurveTo(0.07, 0.11, 0.115, 0.125);
          g.quadraticCurveTo(0.1, 0.11, 0.1, 0.075);
          g.bezierCurveTo(0.09, 0.03, 0.03, 0.02, 0, 0.04);
          g.closePath();
        };
        g.beginPath();
        B();
        fillInk(g, "#3a2418", 0.007);
      } else {
        g.beginPath();
        P();
        fillInk(g, L.hair === "#dedbe4" ? "#bfbac6" : L.hair, 0.007);
      }
    }
    if (L.straw) {
      g.beginPath();
      g.moveTo(0.04, 0.095);
      g.quadraticCurveTo(0.1, 0.085, 0.19, 0.035);
      g.lineWidth = 0.013;
      g.strokeStyle = INK;
      g.stroke();
      g.lineWidth = 0.007;
      g.strokeStyle = "#e8c870";
      g.stroke();
      for (const k of [0, 1, 2]) {
        g.beginPath();
        ell(g, 0.17 + k * 0.012, 0.042 - k * 0.008, 0.01, 0.005);
        g.fillStyle = "#d8b050";
        g.fill();
      }
    }
    if (false) {
      rawInk++;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(s * EX, 0.006, 0.043, 0, 7);
        g.lineWidth = 0.0105;
        g.strokeStyle = INK;
        g.stroke();
        g.fillStyle = "rgba(255,255,255,.12)";
        g.fill();
      }
      g.beginPath();
      g.moveTo(-EX + 0.043, 0.001);
      g.quadraticCurveTo(0, -0.011, EX - 0.043, 0.001);
      g.lineWidth = 0.009;
      g.stroke();
      rawInk--;
    }
  });
}
function basketTex() {
  return mk("basket", 0.4, 0.36, 0.2, 0.03, 900, (g) => {
    g.beginPath();
    g.arc(0, 0.13, 0.12, Math.PI * 1.05, Math.PI * 1.95);
    g.lineWidth = 0.026;
    g.strokeStyle = INK;
    g.stroke();
    g.lineWidth = 0.012;
    g.strokeStyle = "#a8703a";
    g.stroke();
    for (const [x, y, r, c] of [
      [-0.07, 0.115, 0.045, "#e8483a"],
      [0.05, 0.1, 0.05, "#f2b234"],
      [-0.01, 0.1, 0.04, "#7aa04a"],
      [0.1, 0.12, 0.035, "#d0532f"],
    ]) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      fillInk(g, c, 0.008);
    }
    g.beginPath();
    g.moveTo(-0.07, 0.07);
    g.lineTo(-0.06, 0.045);
    g.lineWidth = 0.008;
    g.strokeStyle = INK;
    g.stroke();
    const P = () => {
      g.moveTo(-0.16, 0.13);
      g.lineTo(0.16, 0.13);
      g.lineTo(0.13, 0.3);
      g.quadraticCurveTo(0, 0.315, -0.13, 0.3);
      g.closePath();
    };
    g.beginPath();
    P();
    g.fillStyle = "#c8914a";
    g.fill();
    g.save();
    g.beginPath();
    P();
    g.clip();
    g.lineWidth = 0.006;
    g.strokeStyle = "rgba(36,23,38,.45)";
    for (let y = 0.15; y < 0.31; y += 0.03) {
      g.beginPath();
      for (let x = -0.16; x <= 0.16; x += 0.02) g.lineTo(x, y + Math.sin(x * 160) * 0.006);
      g.stroke();
    }
    for (let x = -0.15; x < 0.16; x += 0.04) {
      g.beginPath();
      g.moveTo(x, 0.13);
      g.lineTo(x * 0.85, 0.31);
      g.stroke();
    }
    g.restore();
    celBand(g, P, 0.03, -0.01);
    g.beginPath();
    P();
    inkS(g, 0.01);
    g.beginPath();
    g.rect(-0.17, 0.12, 0.34, 0.03);
    fillInk(g, "#a8703a", 0.008);
  });
}
function sweatTex() {
  return mk("sweat", 0.07, 0.1, 0.035, 0.02, 900, (g) => {
    g.beginPath();
    g.moveTo(0, -0.008);
    g.quadraticCurveTo(0.03, 0.035, 0.018, 0.055);
    g.quadraticCurveTo(0, 0.07, -0.018, 0.055);
    g.quadraticCurveTo(-0.03, 0.035, 0, -0.008);
    g.closePath();
    fillInk(g, "#9fd8f0", 0.007);
    g.beginPath();
    ell(g, -0.007, 0.042, 0.005, 0.009);
    g.fillStyle = "#fff";
    g.fill();
  });
}
export {
  CART_K,
  EXPR,
  FACE,
  LEG_DROP,
  LOOKS,
  SHAPES,
  SK,
  accTex,
  basketTex,
  bodyTex,
  browsTex,
  eyesTex,
  footTex,
  handTex,
  hatTex,
  headTex,
  itemTex,
  limbTex,
  mouthTex,
  setInkFlip,
  sweatTex,
};
