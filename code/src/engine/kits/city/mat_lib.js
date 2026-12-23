import * as THREE from "three";
import { mergeVertices, mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { layers, blotch, specks, wrap, R, shade, hsl, gray, seedOf } from "../suburb/matlib";
var rr = (r, a, b) => a + (b - a) * r();
var clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
var sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
var hex3 = (h) => {
  const c = new THREE.Color(h);
  return [c.r * 255, c.g * 255, c.b * 255];
};
function vnoise(P, seed) {
  const r = R(seed),
    T = new Float32Array(P * P);
  for (let i = 0; i < P * P; i++) T[i] = r();
  return (x, y) => {
    const xi = Math.floor(x),
      yi = Math.floor(y),
      fx = x - xi,
      fy = y - yi,
      sx = fx * fx * (3 - 2 * fx),
      sy = fy * fy * (3 - 2 * fy);
    const a = T[(((yi % P) + P) % P) * P + (((xi % P) + P) % P)],
      b = T[(((yi % P) + P) % P) * P + ((((xi + 1) % P) + P) % P)],
      c = T[((((yi + 1) % P) + P) % P) * P + (((xi % P) + P) % P)],
      d = T[((((yi + 1) % P) + P) % P) * P + ((((xi + 1) % P) + P) % P)];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}
function putLayers(L, col, h, ro) {
  const n = L.w * L.h,
    ci = L.g.createImageData(L.w, L.h),
    hi = L.hg.createImageData(L.w, L.h),
    ri = L.rg.createImageData(L.w, L.h);
  for (let i = 0; i < n; i++) {
    const k = i * 4;
    ci.data[k] = col[i * 3];
    ci.data[k + 1] = col[i * 3 + 1];
    ci.data[k + 2] = col[i * 3 + 2];
    ci.data[k + 3] = 255;
    const hv = clamp(h[i]) * 255;
    hi.data[k] = hi.data[k + 1] = hi.data[k + 2] = hv;
    hi.data[k + 3] = 255;
    const rv = clamp(ro[i]) * 255;
    ri.data[k] = ri.data[k + 1] = ri.data[k + 2] = rv;
    ri.data[k + 3] = 255;
  }
  L.g.putImageData(ci, 0, 0);
  L.hg.putImageData(hi, 0, 0);
  L.rg.putImageData(ri, 0, 0);
}
function cobbleLayers3(S = 1024, rows = 8, seed = 7, o = {}) {
  const L = layers(S, S, 0.1, 0.95),
    r = R(seed),
    rh = S / rows;
  const pal = o.pal ?? [
    "#9a948a",
    "#8e8880",
    "#a39c90",
    "#85807a",
    "#aaa294",
    "#9c9184",
    "#a8987e",
    "#b4a27e",
    "#8a8478",
    "#858a92",
    "#7c828c",
    "#978f86",
    "#b0a690",
    "#76706a",
    "#a08e78",
    "#bcae94",
  ];
  const R2 = [];
  for (let j = 0; j < rows; j++) {
    const n = Math.max(3, Math.round(S / (rh * rr(r, 1.25, 1.45)))),
      w = S / n,
      off = (j % 2) * w * 0.5 + rr(r, -0.15, 0.15) * w,
      row = [];
    for (let i = 0; i < n; i++) {
      const base = pal[Math.floor(r() * pal.length)],
        dark = r() < 0.07,
        pale = r() < 0.08;
      const c = hex3(hsl(base, (r() - 0.5) * 0.02, (r() - 0.5) * 0.05, (r() - 0.5) * 0.08 + (dark ? -0.12 : pale ? 0.07 : 0)));
      const MID = hex3("#9a9387");
      for (let q = 0; q < 3; q++) c[q] = c[q] + (MID[q] - c[q]) * 0.35;
      row.push({
        x: off + i * w + rr(r, -0.14, 0.14) * w,
        y: (j + 0.5) * rh + rr(r, -0.12, 0.12) * rh,
        c,
        ro: r() < 0.22 ? rr(r, 0.38, 0.55) : rr(r, 0.68, 0.9),
        tilt: rr(r, -0.25, 0.25),
        hx: rr(r, -0.15, 0.15),
        hy: rr(r, -0.15, 0.15),
        dome: rr(r, 0.75, 1.1),
      });
    }
    R2.push(row);
  }
  const n1 = vnoise(64, seed + 1),
    n2 = vnoise(256, seed + 2);
  const col = new Float32Array(S * S * 3),
    H = new Float32Array(S * S),
    RO = new Float32Array(S * S);
  const J = hex3(o.joint ?? "#2e2823"),
    JW = rh * 0.042,
    RAD = rh * 0.5,
    k = rh * 0.08,
    wet = o.wet ?? 0.25;
  const AX = 1 / 1.25;
  for (let y = 0; y < S; y++) {
    const jr = Math.floor(y / rh);
    for (let x = 0; x < S; x++) {
      const wx = x + (n1(x / 40, y / 40) - 0.5) * rh * 0.09,
        wy = y + (n1(x / 40 + 31, y / 40 + 17) - 0.5) * rh * 0.09;
      let f1 = 1e9,
        f2 = 1e9,
        f3 = 1e9,
        best = null,
        bx = 0,
        by = 0;
      for (let dj = -1; dj <= 1; dj++) {
        const jj = jr + dj,
          row = R2[((jj % rows) + rows) % rows],
          oy = Math.floor(jj / rows) * S,
          n = row.length,
          w = S / n;
        const i0 = Math.floor(wx / w) - 2;
        for (let ii = i0; ii <= i0 + 4; ii++) {
          const cc = row[((ii % n) + n) % n],
            ox = Math.floor(ii / n) * S,
            cx = cc.x + ox,
            cy = cc.y + oy;
          const dx = (wx - cx) * AX,
            dy = wy - cy,
            d = Math.sqrt(dx * dx + dy * dy);
          if (d < f1) {
            f3 = f2;
            f2 = f1;
            f1 = d;
            best = cc;
            bx = wx - cx;
            by = wy - cy;
          } else if (d < f2) {
            f3 = f2;
            f2 = d;
          } else if (d < f3) f3 = d;
        }
      }
      const e1 = (f2 - f1) * 0.5,
        e2 = (f3 - f1) * 0.5,
        e = -k * Math.log(Math.exp(-e1 / k) + Math.exp(-e2 / k) * 0.6);
      const i = y * S + x,
        c = best,
        g1 = n2(x / 3, y / 3),
        g2 = n1(x / 9, y / 9);
      const inS = sstep(JW * 0.6, JW * 1.6, e);
      const t = clamp((e - JW) / RAD),
        dome = (1 - (1 - t) * (1 - t)) * c.dome,
        tilt = (bx * c.hx + by * c.hy) / rh;
      const h = inS * (0.42 + 0.42 * dome + tilt * 0.25 + (g1 - 0.5) * 0.06);
      const lit = (-(bx / rh) * 0.5 - (by / rh) * 0.7) * dome;
      let cr = c.c[0],
        cg = c.c[1],
        cb = c.c[2];
      const v = 0.7 + 0.3 * dome + lit * 0.55 + 0.16 * Math.max(0, lit) * dome * dome + (g1 - 0.5) * 0.1 + (g2 - 0.5) * 0.08;
      cr *= v;
      cg *= v;
      cb *= v;
      const rim = sstep(JW * 1.2, JW * 2.2, e) * (1 - sstep(JW * 2.2, JW * 3.4, e));
      cr += rim * 10;
      cg += rim * 9;
      cb += rim * 7;
      const jg = 0.75 + 0.5 * g1 + (g2 - 0.5) * 0.3,
        jc = [J[0] * jg, J[1] * jg, J[2] * jg];
      col[i * 3] = jc[0] + (cr - jc[0]) * inS;
      col[i * 3 + 1] = jc[1] + (cg - jc[1]) * inS;
      col[i * 3 + 2] = jc[2] + (cb - jc[2]) * inS;
      H[i] = h;
      RO[i] = 1 - (1 - (c.ro - wet * 0.2 * (g2 > 0.62 ? 1 : 0))) * inS;
    }
  }
  putLayers(L, col, H, RO);
  for (let i = 0; i < 10; i++)
    blotch(
      L,
      r() * S,
      r() * S,
      rr(r, S * 0.04, S * 0.12),
      `rgba(${r() > 0.5 ? "45,38,30" : "170,150,120"},${0.06 + r() * 0.07})`,
      null,
      r() > 0.6 ? "rgba(60,60,60,0.35)" : null,
    );
  specks(L, Math.round((S * S) / 900), r, S / 512, (q) => (q() > 0.5 ? `rgba(30,24,20,${0.15 + q() * 0.2})` : `rgba(220,205,180,${0.1 + q() * 0.15})`));
  return L;
}
function slabLayers(S = 1024, n = 2, seed = 9, base = "#c8c3b8") {
  const L = layers(S, S, 0.7, 0.88),
    r = R(seed),
    w = S / n,
    nz = vnoise(64, seed + 4),
    nz2 = vnoise(256, seed + 5);
  const col = new Float32Array(S * S * 3),
    H = new Float32Array(S * S),
    RO = new Float32Array(S * S),
    tones = [];
  for (let i = 0; i < n * n; i++) tones.push(hex3(hsl(base, (r() - 0.5) * 0.02, (r() - 0.5) * 0.05, (r() - 0.5) * 0.07)));
  const JW = S / 220;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const sx = Math.floor(x / w),
        sy = Math.floor(y / w),
        lx = x - sx * w,
        ly = y - sy * w,
        e = Math.min(lx, ly, w - lx, w - ly),
        t = tones[sy * n + sx];
      const j = sstep(JW * 0.6, JW * 1.8, e),
        bev = sstep(JW, JW * 4, e),
        g2 = nz2(x / 2.5, y / 2.5),
        m = nz(x / 28, y / 28);
      const v =
        (0.9 + 0.1 * bev + (g2 - 0.5) * 0.14 + (m - 0.5) * 0.12) * (lx < JW * 4 || ly < JW * 4 ? 1.04 : 1) * (w - lx < JW * 4 || w - ly < JW * 4 ? 0.95 : 1);
      const i = y * S + x,
        jc = 0.42;
      col[i * 3] = t[0] * (jc + (v - jc) * j);
      col[i * 3 + 1] = t[1] * (jc + (v - jc) * j);
      col[i * 3 + 2] = t[2] * (jc + (v - jc) * j);
      H[i] = 0.35 + 0.5 * bev * j + (g2 - 0.5) * 0.08;
      RO[i] = 0.85 + (m - 0.5) * 0.15;
    }
  putLayers(L, col, H, RO);
  const { g, hg } = L;
  for (let i = 0; i < 12; i++) blotch(L, r() * S, r() * S, rr(r, S * 0.03, S * 0.1), `rgba(${r() > 0.4 ? "95,88,78" : "235,232,222"},${0.06 + r() * 0.08})`);
  for (let i = 0; i < 4; i++) blotch(L, r() * S, r() * S, rr(r, S * 0.012, S * 0.03), "rgba(40,36,32,0.3)", null, "rgba(90,90,90,0.6)");
  for (let i = 0; i < 26; i++) {
    const x = r() * S,
      y = r() * S,
      s = (S / 300) * rr(r, 1, 2.2);
    g.fillStyle = "rgba(60,58,56,0.45)";
    g.beginPath();
    g.arc(x, y, s, 0, 7);
    g.fill();
  }
  for (let c = 0; c < 3; c++) {
    let x = r() * S,
      y = r() * S,
      a = r() * 6.28;
    g.strokeStyle = "rgba(70,64,58,0.6)";
    hg.strokeStyle = "rgba(0,0,0,0.8)";
    g.lineWidth = S / 700;
    hg.lineWidth = S / 400;
    g.beginPath();
    hg.beginPath();
    g.moveTo(x, y);
    hg.moveTo(x, y);
    for (let i = 0; i < 12; i++) {
      a += (r() - 0.5) * 1.2;
      x += (Math.cos(a) * S) / 60;
      y += (Math.sin(a) * S) / 60;
      g.lineTo(x, y);
      hg.lineTo(x, y);
    }
    g.stroke();
    hg.stroke();
  }
  for (let sy = 0; sy < n; sy++)
    for (let sx = 0; sx < n; sx++)
      if (r() < 0.6) {
        const cx = sx * w + (r() < 0.5 ? JW * 2 : w - JW * 2),
          cy = sy * w + (r() < 0.5 ? JW * 2 : w - JW * 2),
          s = S / 80;
        g.fillStyle = "rgba(90,84,76,0.55)";
        g.beginPath();
        g.ellipse(cx, cy, s, s * 0.7, r() * 3, 0, 7);
        g.fill();
        hg.fillStyle = "rgba(0,0,0,0.6)";
        hg.beginPath();
        hg.ellipse(cx, cy, s, s * 0.7, 0, 0, 7);
        hg.fill();
      }
  specks(L, Math.round((S * S) / 120), r, S / 512, (q) => {
    const t = q();
    return t > 0.6 ? `rgba(255,255,250,${0.08 + q() * 0.1})` : `rgba(70,66,60,${0.08 + q() * 0.12})`;
  });
  return L;
}
function asphaltLayers3(S = 1024, seed = 13, base = "#8d9099") {
  const L = layers(S, S, 0.5, 0.88),
    r = R(seed),
    nz = vnoise(32, seed),
    nz2 = vnoise(512, seed + 3),
    nz3 = vnoise(128, seed + 7);
  const col = new Float32Array(S * S * 3),
    H = new Float32Array(S * S),
    RO = new Float32Array(S * S),
    b = hex3(base);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x,
        g2 = nz2(x / 1.6, y / 1.6),
        m = nz(x / 40, y / 40),
        m2 = nz3(x / 10, y / 10);
      const v = 0.95 + (g2 - 0.5) * 0.4 + (m - 0.5) * 0.22 + (m2 - 0.5) * 0.1 + (g2 > 0.8 ? 0.22 : 0);
      col[i * 3] = b[0] * v * (1 + (m - 0.5) * 0.06);
      col[i * 3 + 1] = b[1] * v;
      col[i * 3 + 2] = b[2] * v * (1 - (m - 0.5) * 0.06);
      H[i] = 0.5 + (g2 - 0.5) * 0.35;
      RO[i] = 0.86 + (m - 0.5) * 0.12;
    }
  putLayers(L, col, H, RO);
  const { g, hg, rg } = L;
  for (let i = 0; i < 3; i++) {
    const x = r() * S,
      y = r() * S,
      w = rr(r, S * 0.08, S * 0.22),
      h = rr(r, S * 0.06, S * 0.16);
    wrap(L, x + w / 2, y + h / 2, w, h, (ox, oy) => {
      g.fillStyle = `rgba(30,32,36,${0.22 + r() * 0.15})`;
      g.fillRect(x + ox, y + oy, w, h);
      g.strokeStyle = "rgba(15,15,18,0.7)";
      g.lineWidth = S / 300;
      g.strokeRect(x + ox, y + oy, w, h);
      rg.fillStyle = "rgba(200,200,200,0.5)";
      rg.fillRect(x + ox, y + oy, w, h);
      hg.strokeStyle = "rgba(0,0,0,0.6)";
      hg.lineWidth = S / 250;
      hg.strokeRect(x + ox, y + oy, w, h);
    });
  }
  for (let c = 0; c < 6; c++) {
    let x = r() * S,
      y = r() * S,
      a = r() * 6.28;
    const tar = r() < 0.5,
      pts = [[x, y]];
    for (let i = 0; i < 22; i++) {
      a += (r() - 0.5) * 0.8;
      x += (Math.cos(a) * S) / 64;
      y += (Math.sin(a) * S) / 64;
      pts.push([x, y]);
    }
    const draw = (P, lw) => {
      for (const [gg, st, k] of [
        [g, tar ? "rgba(10,10,12,0.85)" : "rgba(18,18,22,0.8)", tar ? 2.6 : 1],
        [hg, "rgb(0,0,0)", 2],
        [rg, tar ? "rgba(60,60,60,0.9)" : "rgba(255,255,255,0.8)", tar ? 3 : 1.6],
      ]) {
        gg.strokeStyle = st;
        gg.lineWidth = lw * k;
        gg.lineJoin = "round";
        gg.beginPath();
        P.forEach(([px, py], i) => (i ? gg.lineTo(px, py) : gg.moveTo(px, py)));
        gg.stroke();
      }
    };
    draw(pts, S / 600);
    for (let bI = 0; bI < 3; bI++) {
      const s = pts[Math.floor(r() * pts.length)];
      let bx = s[0],
        by = s[1],
        ba = r() * 6.28;
      const bp = [[bx, by]];
      for (let i = 0; i < 6; i++) {
        ba += r() - 0.5;
        bx += (Math.cos(ba) * S) / 90;
        by += (Math.sin(ba) * S) / 90;
        bp.push([bx, by]);
      }
      draw(bp, S / 1e3);
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = r() * S,
      y = r() * S,
      s = rr(r, S * 0.015, S * 0.04);
    blotch(L, x, y, s, "rgba(8,8,12,0.45)", null, "rgba(40,40,40,0.9)");
    blotch(L, x + s * 0.3, y, s * 0.5, "rgba(30,20,40,0.2)");
  }
  for (let i = 0; i < 12; i++) blotch(L, r() * S, r() * S, rr(r, S * 0.05, S * 0.15), `rgba(${r() > 0.5 ? "150,146,140" : "20,22,26"},${0.05 + r() * 0.06})`);
  return L;
}
function brickLayers3(base, mortar = "#cfc3ad", seed = 0) {
  const S = 512,
    L = layers(S, S, 0.25, 0.96),
    r = R(seedOf(base) + seed + 3),
    rows = 8,
    rh = S / rows,
    bw = S / 2,
    nz = vnoise(128, seedOf(base) + 1);
  const col = new Float32Array(S * S * 3),
    H = new Float32Array(S * S),
    RO = new Float32Array(S * S),
    M = hex3(mortar);
  const bricks = [];
  for (let j = 0; j < rows; j++) {
    const row = [];
    for (let i = 0; i < 3; i++) {
      const k = r();
      const c = hsl(base, (r() - 0.5) * 0.035 + (k < 0.08 ? -0.02 : 0), (r() - 0.5) * 0.12, (r() - 0.5) * 0.12 + (k < 0.1 ? -0.12 : k < 0.18 ? 0.08 : 0));
      row.push([...hex3(k > 0.94 ? hsl(c, 0.04, -0.1, -0.05) : c), rr(r, -0.12, 0.12), rr(r, -0.1, 0.1)]);
    }
    bricks.push(row);
  }
  const MW = 5;
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / rh),
      ly = y - j * rh,
      off = (j % 2) * bw * 0.5;
    for (let x = 0; x < S; x++) {
      const xs = (x - off + S) % S,
        i0 = Math.floor(xs / bw),
        lx = xs - i0 * bw,
        bk = bricks[j][(i0 % 2) + (j % 3 === 0 && i0 === 1 ? 1 : 0)];
      const e = Math.min(lx, bw - lx, ly * 1, rh - ly),
        inB = sstep(MW * 0.5, MW * 1.2, e),
        g = nz(x / 1.5, y / 1.5),
        m = nz(x / 12 + 50, y / 12);
      const face = 0.9 + (g - 0.5) * 0.18 + (m - 0.5) * 0.14 + bk[3] * (lx / bw - 0.5) * 0.8 + (ly / rh < 0.12 ? 0.08 : 0) - (ly / rh > 0.88 ? 0.1 : 0),
        i = y * S + x;
      const mv = 0.85 + (g - 0.5) * 0.3,
        sh = ly < MW * 2 && inB < 1 ? 0.75 : 1;
      for (let c = 0; c < 3; c++) col[i * 3 + c] = M[c] * mv * sh * (1 - inB) + bk[c] * face * inB;
      H[i] = 0.15 + inB * (0.6 + (g - 0.5) * 0.15);
      RO[i] = 0.92 - inB * 0.04;
    }
  }
  putLayers(L, col, H, RO);
  for (let i = 0; i < 6; i++) blotch(L, r() * S, r() * S, rr(r, 30, 90), `rgba(${r() > 0.5 ? "40,30,26" : "245,236,220"},${0.05 + r() * 0.06})`);
  for (let i = 0; i < 14; i++) {
    const x = r() * S,
      y = r() * S,
      s = rr(r, 3, 8);
    wrap(L, x, y, s, s, (ox, oy) => {
      L.g.fillStyle = mortar;
      L.g.globalAlpha = 0.85;
      L.g.beginPath();
      L.g.ellipse(x + ox, y + oy, s, s * 0.7, r() * 3, 0, 7);
      L.g.fill();
      L.g.globalAlpha = 1;
      L.hg.fillStyle = "rgb(60,60,60)";
      L.hg.beginPath();
      L.hg.ellipse(x + ox, y + oy, s, s * 0.7, 0, 0, 7);
      L.hg.fill();
    });
  }
  return L;
}
export { asphaltLayers3, brickLayers3, cobbleLayers3, slabLayers };
