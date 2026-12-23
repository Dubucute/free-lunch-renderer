import * as THREE from "three";
import { CapsuleGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { M, geoC, labelTex, tagTex, posterTex, rnd, canLabelTex, boxLabelTex, ringLabelTex, meridianTex, dialTex, cardTex, N_CAN, N_BOX } from "./shop_lib";
var G = {
  sph: geoC("g_sph", () => new THREE.SphereGeometry(0.5, 12, 9)),
  cyl: geoC("g_cyl", () => new THREE.CylinderGeometry(0.5, 0.5, 1, 14)),
  box: geoC("g_box", () => new THREE.BoxGeometry(1, 1, 1)),
  cup: geoC("g_cup", () => new THREE.CylinderGeometry(0.5, 0.36, 1, 12)),
  cone: geoC("g_cone", () => new THREE.ConeGeometry(0.5, 1, 9)),
  bag: geoC("g_bag", () => new CapsuleGeometry(0.5, 1, 4, 10)),
  torus: geoC("g_tor", () => new THREE.TorusGeometry(0.5, 0.28, 6, 12, Math.PI * 1.25)),
  ring: geoC("g_ring", () => new THREE.TorusGeometry(0.5, 0.22, 6, 14)),
  loaf: geoC("g_loaf", () => flatBottom(new THREE.SphereGeometry(0.5, 18, 10), -0.18)),
  shell: geoC("g_shell", () => flatBottom(new THREE.SphereGeometry(0.5, 16, 8), -0.05)),
  crescent: geoC("g_cres", () =>
    taperArc(0.5, Math.PI * 1.15, (t) => 0.3 * Math.pow(Math.sin(Math.PI * t), 0.75) * (0.82 + 0.18 * Math.abs(Math.cos(Math.PI * 5 * t))) + 0.02),
  ),
  banana: geoC("g_ban", () =>
    taperArc(0.6, 1.5, (t) => (t < 0.1 ? 0.035 : 0.09 * Math.pow(Math.sin(Math.PI * Math.min(1, (t - 0.05) / 0.98)), 0.55) + 0.012), true),
  ),
  flower: geoC("g_flw", () => flowerGeo()),
  can: geoC("g_can", () => {
    const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
      n = g.attributes.normal,
      uv = g.attributes.uv;
    for (let i = 0; i < n.count; i++) if (Math.abs(n.getY(i)) > 0.9) uv.setXY(i, 0.5, 0.97);
    return g;
  }),
  band: geoC("g_band", () => new THREE.CylinderGeometry(0.5, 0.5, 1, 16, 1, true)),
  wedge: geoC("g_wedge", () => {
    const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, false, 0, Math.PI / 3.2);
    const q = g.toNonIndexed();
    const pos = Array.from(q.attributes.position.array),
      ex = [];
    const A = [0, 0],
      B = [Math.sin(0) * 0.5, Math.cos(0) * 0.5],
      C = [Math.sin(Math.PI / 3.2) * 0.5, Math.cos(Math.PI / 3.2) * 0.5];
    for (const [P, Q] of [
      [A, B],
      [B, A],
      [C, A],
      [A, C],
    ])
      ex.push(P[0], -0.5, P[1], Q[0], -0.5, Q[1], Q[0], 0.5, Q[1], P[0], -0.5, P[1], Q[0], 0.5, Q[1], P[0], 0.5, P[1]);
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute([...pos, ...ex], 3));
    out.computeVertexNormals();
    return out;
  }),
  dome: geoC("g_dome", () => new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
};
function flatBottom(g, y0) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < y0) p.setY(i, y0 - (y0 - y) * 0.12);
  }
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox.min.y, 0);
  g.computeVertexNormals();
  return g;
}
function taperArc(R, ang, rad, fromOrigin = false) {
  const n = 28,
    m = 10,
    pos = [],
    idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = fromOrigin ? t * ang : -ang / 2 + t * ang,
      r = rad(t);
    const cx = fromOrigin ? Math.sin(a) * R : Math.sin(a) * R,
      cy = fromOrigin ? R - Math.cos(a) * R : -Math.cos(a) * R,
      nx = fromOrigin ? -Math.sin(a) : Math.sin(a),
      ny = fromOrigin ? Math.cos(a) : -Math.cos(a);
    for (let j = 0; j <= m; j++) {
      const b = (j / m) * Math.PI * 2,
        c = Math.cos(b),
        s = Math.sin(b);
      const k = fromOrigin ? 1 : 1;
      pos.push(cx + nx * c * r, cy + ny * c * r, s * r * k * (fromOrigin ? 0.85 : 0.75));
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j,
        b2 = a + m + 1;
      idx.push(a, b2, a + 1, b2, b2 + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function flowerGeo() {
  const parts = [];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2,
      g = new THREE.SphereGeometry(0.5, 7, 5);
    g.scale(0.36, 0.14, 0.26);
    g.translate(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3);
    parts.push(g);
  }
  const c = new THREE.SphereGeometry(0.5, 7, 5);
  c.scale(0.26, 0.22, 0.26);
  c.translate(0, 0.05, 0);
  parts.push(c);
  const out = mergeGeometries(
    parts.map((g) => {
      const q = g.toNonIndexed();
      q.deleteAttribute("uv");
      return q;
    }),
    false,
  );
  out.computeVertexNormals();
  return out;
}
var _rv = new THREE.Vector3();
var _re = new THREE.Euler();
var off = (r, x, y, z) => _rv.set(x, y, z).applyEuler(_re.set(r[0], r[1], r[2]));
var T = () => M.col("#ffffff", 0.55);
var TG = () => M.col("#ffffff", 0.25);
var pick = (r, a) => a[Math.floor(r() * a.length)];
var hsh = (s) => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 99991;
  return h;
};
var jit = (p) => {
  const v = Math.sin(p[0] * 127.1 + p[1] * 311.7 + p[2] * 74.7) * 43758.5453;
  return v - Math.floor(v) - 0.5;
};
var shadeHex = (c, k) => "#" + new THREE.Color(c).offsetHSL(0, 0, k).getHexString();
var goods = {
  loaf(b, p, ry = 0, c, k = 1) {
    b.inst(G.loaf, T(), p, [0.26 * k, 0.15 * k, 0.13 * k], [0, ry, 0], c ?? "#c98a3e", true);
    for (const d of [-0.07, 0, 0.07]) {
      const o = off([0, ry, 0], d * k, 0, 0);
      b.inst(G.box, T(), [p[0] + o.x, p[1] + 0.118 * k, p[2] + o.z], [0.02 * k, 0.006 * k, 0.085 * k], [0, ry + 0.55, 0], "#e2b56a");
    }
  },
  boule(b, p, c = "#b87332", k = 1) {
    b.inst(G.shell, T(), p, [0.2 * k, 0.13 * k, 0.2 * k], [0, 0, 0], c, true);
    for (const a of [0.4, 0.4 + Math.PI / 2]) b.inst(G.box, T(), [p[0], p[1] + 0.124 * k, p[2]], [0.02 * k, 0.012 * k, 0.12 * k], [0, a, 0], "#f2dca0");
  },
  baguette(b, p, r, c = "#d9a050") {
    b.inst(G.bag, T(), p, [0.055, 0.5, 0.055], r, c);
  },
  croissant(b, p, ry = 0) {
    b.inst(G.crescent, TG(), [p[0], p[1] + 0.035, p[2]], [0.12, 0.12, 0.12], [Math.PI / 2, 0, ry], "#e0a048");
  },
  bun(b, p, c = "#d9a050") {
    b.inst(G.sph, TG(), [p[0], p[1] + 0.03, p[2]], [0.09, 0.06, 0.09], [0, 0, 0], c);
  },
  donut(b, p, c) {
    b.inst(G.ring, TG(), [p[0], p[1] + 0.02, p[2]], 0.075, [Math.PI / 2, 0, 0], c);
  },
  cake(b, p, c, top = "#fbf3e6", k = 1) {
    b.inst(G.cyl, T(), [p[0], p[1] + 0.07 * k, p[2]], [0.24 * k, 0.14 * k, 0.24 * k], [0, 0, 0], c, true);
    b.inst(G.cyl, TG(), [p[0], p[1] + 0.15 * k, p[2]], [0.25 * k, 0.03 * k, 0.25 * k], [0, 0, 0], top);
    b.inst(G.sph, TG(), [p[0], p[1] + 0.18 * k, p[2]], 0.04 * k, [0, 0, 0], "#c8102e");
  },
  cupcake(b, p, c) {
    b.inst(G.cup, T(), [p[0], p[1] + 0.025, p[2]], [0.06, 0.05, 0.06], [0, 0, 0], "#f2e3c0");
    b.inst(G.sph, TG(), [p[0], p[1] + 0.065, p[2]], [0.07, 0.06, 0.07], [0, 0, 0], c);
  },
  fancyCake(b, p, c, icing = "#fbf3e6", k = 1, seed = 1, tiers = 1) {
    const r = (
      (x) => () =>
        (x = (x * 16807) % 2147483647) / 2147483647
    )(seed * 97 + 13);
    b.inst(G.cyl, T(), [p[0], p[1] + 0.006, p[2]], [0.62 * k, 0.012, 0.62 * k], [0, 0, 0], "#fbf8f0");
    let y = p[1] + 0.012,
      rad = 0.25 * k;
    for (let t = 0; t < tiers; t++) {
      const h = (t ? 0.13 : 0.17) * k;
      b.inst(G.cyl, T(), [p[0], y + h / 2, p[2]], [rad * 2, h, rad * 2], [0, 0, 0], c, true);
      b.inst(G.cyl, TG(), [p[0], y + h * 0.45, p[2]], [rad * 2.04, 0.018 * k, rad * 2.04], [0, 0, 0], icing);
      b.inst(G.cyl, TG(), [p[0], y + h + 0.012 * k, p[2]], [rad * 2.06, 0.028 * k, rad * 2.06], [0, 0, 0], icing);
      const nd = 9 + Math.floor(r() * 4);
      for (let i = 0; i < nd; i++) {
        const a = (i / nd) * 6.283 + r() * 0.3,
          L = (0.03 + r() * 0.05) * k;
        b.inst(G.sph, TG(), [p[0] + Math.cos(a) * rad * 1.01, y + h - L * 0.4, p[2] + Math.sin(a) * rad * 1.01], [0.03 * k, L, 0.03 * k], [0, 0, 0], icing);
      }
      const nr = 8;
      for (let i = 0; i < nr; i++) {
        const a = (i / nr) * 6.283;
        b.inst(
          G.cone,
          TG(),
          [p[0] + Math.cos(a) * rad * 0.78, y + h + 0.045 * k, p[2] + Math.sin(a) * rad * 0.78],
          [0.05 * k, 0.05 * k, 0.05 * k],
          [0, a, 0],
          icing,
        );
        if (t === tiers - 1 && i % 2 === 0)
          b.inst(G.sph, TG(), [p[0] + Math.cos(a) * rad * 0.78, y + h + 0.075 * k, p[2] + Math.sin(a) * rad * 0.78], 0.028 * k, [0, 0, 0], "#c8102e");
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.283;
        b.inst(G.sph, TG(), [p[0] + Math.cos(a) * rad * 1, y + 0.012 * k, p[2] + Math.sin(a) * rad * 1], 0.022 * k, [0, 0, 0], icing);
      }
      y += h + 0.026 * k;
      rad *= 0.66;
    }
    b.inst(G.sph, TG(), [p[0], y + 0.03 * k, p[2]], [0.06 * k, 0.07 * k, 0.06 * k], [0, 0, 0], r() < 0.5 ? "#c8102e" : "#f6d36b");
  },
  tart(b, p, k = 1, seed = 1) {
    const fr = [
      ["#c8102e", "#e83a4a"],
      ["#3a3a9a", "#5a4ab0"],
      ["#6aa83a", "#f2e3a0"],
      ["#f29226", "#f2b040"],
    ][Math.abs(Math.round(seed)) % 4];
    b.inst(G.cyl, T(), [p[0], p[1] + 0.025 * k, p[2]], [0.3 * k, 0.05 * k, 0.3 * k], [0, 0, 0], "#d9a050", true);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283;
      b.inst(
        G.sph,
        T(),
        [p[0] + Math.cos(a) * 0.148 * k, p[1] + 0.035 * k, p[2] + Math.sin(a) * 0.148 * k],
        [0.03 * k, 0.05 * k, 0.03 * k],
        [0, 0, 0],
        "#c98a3e",
      );
    }
    b.inst(G.cyl, TG(), [p[0], p[1] + 0.052 * k, p[2]], [0.26 * k, 0.012 * k, 0.26 * k], [0, 0, 0], "#f6dc8a");
    for (let ring = 0; ring < 2; ring++) {
      const n = ring ? 9 : 4,
        rr = ring ? 0.095 : 0.04;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + ring;
        b.inst(G.sph, TG(), [p[0] + Math.cos(a) * rr * k, p[1] + 0.066 * k, p[2] + Math.sin(a) * rr * k], 0.04 * k, [0, 0, 0], fr[(i + ring) % 2]);
      }
    }
  },
  eclair(b, p, ry = 0, glaze = "#4a2416") {
    b.inst(G.sph, T(), [p[0], p[1] + 0.03, p[2]], [0.17, 0.055, 0.06], [0, ry, 0], "#d9a050", true);
    b.inst(G.sph, TG(), [p[0], p[1] + 0.05, p[2]], [0.155, 0.03, 0.045], [0, ry, 0], glaze);
  },
  slice(b, p, c, icing, ry = 0) {
    b.inst(G.cyl, T(), [p[0], p[1] + 0.005, p[2]], [0.16, 0.01, 0.16], [0, 0, 0], "#fbf8f0");
    b.inst(G.box, T(), [p[0], p[1] + 0.05, p[2]], [0.1, 0.08, 0.06], [0, ry, 0], c, true);
    b.inst(G.box, TG(), [p[0], p[1] + 0.05, p[2]], [0.101, 0.012, 0.061], [0, ry, 0], icing);
    b.inst(G.box, TG(), [p[0], p[1] + 0.095, p[2]], [0.102, 0.012, 0.062], [0, ry, 0], icing);
    b.inst(G.sph, TG(), [p[0], p[1] + 0.11, p[2]], 0.022, [0, 0, 0], "#c8102e");
  },
  macaron(b, p, c, r = [0, 0, 0], k = 1) {
    const s = 0.05 * k;
    let o = off(r, 0, 0.008 * k, 0);
    b.inst(G.cyl, T(), [p[0] + o.x, p[1] + o.y, p[2] + o.z], [s * 0.94, 0.016 * k, s * 0.94], r, c);
    o = off(r, 0, 0.02 * k, 0);
    b.inst(G.cyl, T(), [p[0] + o.x, p[1] + o.y, p[2] + o.z], [s * 0.84, 0.009 * k, s * 0.84], r, "#fbf3e6");
    o = off(r, 0, 0.024 * k, 0);
    b.inst(G.shell, T(), [p[0] + o.x, p[1] + o.y, p[2] + o.z], [s, s * 0.36, s], r, c);
  },
  fruit(b, p, c, s = 0.08) {
    b.inst(G.sph, TG(), [p[0], p[1] + s / 2, p[2]], s, [0, 0, 0], c);
  },
  can(b, p, c, d = 0.08, h = 0.12) {
    const k = hsh(c) % N_CAN;
    b.inst(G.can, M.flat(canLabelTex(k), { roughness: 0.42 }), [p[0], p[1] + h / 2, p[2]], [d, h, d], [0, jit(p) * 0.5, 0], "#ffffff");
  },
  pack(b, p, c, s) {
    const k = hsh(c) % N_BOX;
    b.inst(G.box, M.flat(boxLabelTex(k), { roughness: 0.7 }), [p[0], p[1] + s[1] / 2, p[2]], s, [0, jit(p) * 0.12, 0], "#ffffff");
  },
  jar(b, p, c, d = 0.1, h = 0.15, lid = "#c9b25a") {
    b.inst(G.cyl, TG(), [p[0], p[1] + h / 2, p[2]], [d, h, d], [0, 0, 0], c);
    if (lid !== "#e8e8f0")
      b.inst(
        G.band,
        M.flat(ringLabelTex(5 + (hsh(c) % 3)), { roughness: 0.8 }),
        [p[0], p[1] + h * 0.48, p[2]],
        [d * 1.03, h * 0.42, d * 1.03],
        [0, jit(p) * 0.6, 0],
        "#ffffff",
      );
    else {
      b.inst(G.sph, TG(), [p[0], p[1] + h + 0.045, p[2]], d * 0.36, [0, 0, 0], "#f6f2ea");
      b.inst(G.cyl, TG(), [p[0], p[1] + h * 0.5, p[2]], [d * 1.02, h * 0.06, d * 1.02], [0, 0, 0], "#fbf6ec");
    }
    b.inst(G.cyl, M.col("#ffffff", 0.35, 0.4), [p[0], p[1] + h + 0.012, p[2]], [d * 1.04, 0.025, d * 1.04], [0, 0, 0], lid);
  },
  bottle(b, p, c, h = 0.22, lab, d = 0.065) {
    const bh = h * 0.6;
    b.inst(G.cyl, TG(), [p[0], p[1] + bh / 2, p[2]], [d, bh, d], [0, 0, 0], c);
    b.inst(G.sph, TG(), [p[0], p[1] + bh, p[2]], [d, d * 0.9, d], [0, 0, 0], c);
    b.inst(G.cyl, TG(), [p[0], p[1] + h * 0.8, p[2]], [d * 0.36, h * 0.36, d * 0.36], [0, 0, 0], c);
    b.inst(G.cyl, M.col("#ffffff", 0.35, 0.4), [p[0], p[1] + h * 0.985, p[2]], [d * 0.46, h * 0.05, d * 0.46], [0, 0, 0], hsh(c) % 2 ? "#c9b25a" : "#b2391f");
    b.inst(
      G.band,
      M.flat(ringLabelTex(lab ?? hsh(c) % 5), { roughness: 0.8 }),
      [p[0], p[1] + bh * 0.5, p[2]],
      [d * 1.04, bh * 0.52, d * 1.04],
      [0, jit(p) * 0.6, 0],
      "#ffffff",
    );
  },
  stalked(b, p, c, s = 0.08) {
    b.inst(G.sph, TG(), [p[0], p[1] + s / 2, p[2]], [s, s * 0.92, s], [0, 0, 0], c);
    b.inst(G.box, T(), [p[0], p[1] + s * 0.95, p[2]], [s * 0.07, s * 0.24, s * 0.07], [0.2, 0, 0.2], "#5a3a1e");
  },
  melon(b, p, ry = 0, k = 1, c = "#4f9a3a") {
    b.inst(G.sph, M.flat(meridianTex(), { roughness: 0.4 }), [p[0], p[1] + 0.105 * k, p[2]], [0.21 * k, 0.3 * k, 0.21 * k], [0, ry, Math.PI / 2], c, true);
  },
  pumpkin(b, p, k = 1, c = "#e8822a") {
    b.inst(G.sph, M.flat(meridianTex(), { roughness: 0.5 }), [p[0], p[1] + 0.1 * k, p[2]], [0.28 * k, 0.2 * k, 0.28 * k], [0, 0, 0], c, true);
    b.inst(G.cyl, T(), [p[0], p[1] + 0.21 * k, p[2]], [0.03 * k, 0.06 * k, 0.03 * k], [0.2, 0, 0], "#5a6a2a");
  },
  pineapple(b, p, k = 1) {
    b.inst(G.sph, M.flat(meridianTex(), { roughness: 0.7 }), [p[0], p[1] + 0.11 * k, p[2]], [0.15 * k, 0.22 * k, 0.15 * k], [0, 0, 0], "#d9a030", true);
    for (let i = 0; i < 5; i++)
      b.inst(
        G.cone,
        T(),
        [p[0] + Math.cos(i * 1.256) * 0.02 * k, p[1] + 0.27 * k, p[2] + Math.sin(i * 1.256) * 0.02 * k],
        [0.05 * k, 0.16 * k, 0.05 * k],
        [Math.sin(i * 1.256) * 0.45, 0, -Math.cos(i * 1.256) * 0.45],
        i % 2 ? "#4f8a3a" : "#3f7a3a",
      );
  },
  carrot(b, p, ry = 0, k = 1) {
    const o = off([0, ry, 0], 0, 0, -0.1 * k);
    b.inst(G.cone, T(), p, [0.045 * k, 0.2 * k, 0.045 * k], [Math.PI / 2, 0, -ry], "#f0822a");
    b.inst(G.sph, T(), [p[0] + o.x, p[1] + 0.01, p[2] + o.z], [0.07 * k, 0.05 * k, 0.09 * k], [0, ry, 0], "#4f9a3a");
  },
  grapes(b, p, c = "#6a3a7a", seed = 1) {
    const r = rnd(seed * 31 + 7);
    for (let i = 0; i < 11; i++) {
      const l = i < 5 ? 0 : i < 9 ? 1 : 2,
        a = r() * 6.28,
        q = (0.05 - l * 0.016) * (0.5 + r() * 0.5);
      b.inst(
        G.sph,
        TG(),
        [p[0] + Math.cos(a) * q, p[1] + 0.02 + l * 0.028, p[2] + Math.sin(a) * q + l * 0.01],
        0.038,
        [0, 0, 0],
        i % 4 === 0 ? shadeHex(c, 0.12) : c,
      );
    }
    b.inst(G.box, T(), [p[0], p[1] + 0.1, p[2]], [0.008, 0.04, 0.008], [0.3, 0, 0], "#5a4a2a");
  },
  egg(b, p, c = "#f4e8d6") {
    b.inst(G.sph, T(), [p[0], p[1] + 0.022, p[2]], [0.042, 0.052, 0.042], [0, 0, 0], c);
  },
  cheeseWheel(b, p, k = 1, c = "#e9b030", rind = "#c8302a") {
    b.inst(G.cyl, T(), [p[0], p[1] + 0.045 * k, p[2]], [0.26 * k, 0.09 * k, 0.26 * k], [0, 0, 0], rind, true);
    b.inst(G.cyl, T(), [p[0], p[1] + 0.092 * k, p[2]], [0.23 * k, 0.006, 0.23 * k], [0, 0, 0], c);
  },
  cheeseWedge(b, p, ry = 0, k = 1, c = "#f2c84a") {
    b.inst(G.wedge, T(), [p[0], p[1] + 0.04 * k, p[2]], [0.28 * k, 0.08 * k, 0.28 * k], [0, ry, 0], c, true);
    for (const [u, v] of [
      [0.05, 0.08],
      [0.02, 0.05],
      [0.07, 0.11],
    ]) {
      const o = off([0, ry, 0], u * k * 0.4, 0, v * k);
      b.inst(G.sph, T(), [p[0] + o.x, p[1] + 0.081 * k, p[2] + o.z], [0.02 * k, 0.004, 0.02 * k], [0, 0, 0], "#c99a20");
    }
  },
  salami(b, p, len = 0.34, c = "#8a2a22", d = 0.075) {
    b.inst(G.cyl, T(), [p[0], p[1] - 0.05, p[2]], [0.006, 0.1, 0.006], [0, 0, 0], "#e8dcc0");
    b.inst(G.bag, T(), [p[0], p[1] - 0.1 - len / 2, p[2]], [d, len - d, d], [0, 0, 0], c, true);
    for (let i = 1; i < 4; i++) b.inst(G.cyl, T(), [p[0], p[1] - 0.1 - (len * i) / 4, p[2]], [d * 1.03, 0.008, d * 1.03], [0, 0, 0], "#e8dcc0");
  },
  ham(b, p) {
    b.inst(G.cyl, T(), [p[0], p[1] - 0.06, p[2]], [0.006, 0.12, 0.006], [0, 0, 0], "#e8dcc0");
    b.inst(G.cyl, T(), [p[0], p[1] - 0.16, p[2]], [0.035, 0.1, 0.035], [0, 0, 0], "#f2e6d0");
    b.inst(G.sph, T(), [p[0], p[1] - 0.34, p[2]], [0.2, 0.32, 0.15], [0, 0, 0], "#a8503a", true);
    b.inst(G.sph, T(), [p[0], p[1] - 0.36, p[2] + 0.04], [0.15, 0.22, 0.1], [0, 0, 0], "#c8705a");
  },
  pie(b, p, k = 1, fill = "#b8302a") {
    b.inst(G.cup, M.col("#ffffff", 0.35, 0.5), [p[0], p[1] + 0.018 * k, p[2]], [0.3 * k, 0.036 * k, 0.3 * k], [0, 0, 0], "#b8bcc0");
    b.inst(G.shell, TG(), [p[0], p[1] + 0.03 * k, p[2]], [0.27 * k, 0.07 * k, 0.27 * k], [0, 0, 0], fill);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283;
      b.inst(
        G.sph,
        T(),
        [p[0] + Math.cos(a) * 0.14 * k, p[1] + 0.04 * k, p[2] + Math.sin(a) * 0.14 * k],
        [0.045 * k, 0.03 * k, 0.045 * k],
        [0, 0, 0],
        "#d9a050",
      );
    }
    for (const a of [0.5, 0.5 + Math.PI / 2])
      for (const d of [-0.05, 0.05]) {
        const o = off([0, a, 0], d * k, 0, 0);
        b.inst(G.box, T(), [p[0] + o.x, p[1] + 0.062 * k, p[2] + o.z], [0.024 * k, 0.012 * k, 0.25 * k], [0, a, 0], "#e0b060");
      }
  },
  wedgeSlice(b, p, ry = 0, c = "#d9a050", top = "#b8302a") {
    b.inst(G.cyl, TG(), [p[0], p[1] + 0.006, p[2]], [0.17, 0.012, 0.17], [0, 0, 0], "#fbf6ec");
    b.inst(G.wedge, T(), [p[0] - 0.03, p[1] + 0.04, p[2] - 0.04], [0.22, 0.055, 0.22], [0, ry, 0], c, true);
    b.inst(G.wedge, TG(), [p[0] - 0.03, p[1] + 0.072, p[2] - 0.04], [0.215, 0.012, 0.215], [0, ry, 0], top);
  },
  shake(b, p, c = "#f2b0c0", k = 1) {
    b.inst(G.cyl, TG(), [p[0], p[1] + 0.008, p[2]], [0.065 * k, 0.016, 0.065 * k], [0, 0, 0], "#e8f0f2");
    b.inst(G.cup, TG(), [p[0], p[1] + 0.1 * k, p[2]], [0.085 * k, 0.17 * k, 0.085 * k], [0, 0, 0], c);
    b.inst(G.sph, T(), [p[0], p[1] + 0.195 * k, p[2]], [0.085 * k, 0.06 * k, 0.085 * k], [0, 0, 0], "#fffaf0");
    b.inst(G.sph, T(), [p[0], p[1] + 0.225 * k, p[2]], [0.05 * k, 0.045 * k, 0.05 * k], [0, 0, 0], "#fffaf0");
    b.inst(G.sph, TG(), [p[0], p[1] + 0.255 * k, p[2]], 0.026 * k, [0, 0, 0], "#c8102e");
    b.inst(G.cyl, T(), [p[0] + 0.028 * k, p[1] + 0.22 * k, p[2]], [0.009, 0.17 * k, 0.009], [0, 0, -0.28], "#e8483a");
  },
  mug(b, p, c = "#fbf6ec", ry = 0) {
    b.inst(G.cyl, TG(), [p[0], p[1] + 0.005, p[2]], [0.13, 0.01, 0.13], [0, 0, 0], c);
    b.inst(G.cup, TG(), [p[0], p[1] + 0.045, p[2]], [0.075, 0.07, 0.075], [0, 0, 0], c);
    b.inst(G.cyl, T(), [p[0], p[1] + 0.078, p[2]], [0.062, 0.004, 0.062], [0, 0, 0], "#3a2014");
    const o = off([0, ry, 0], 0.045, 0, 0);
    b.inst(G.ring, TG(), [p[0] + o.x, p[1] + 0.045, p[2] + o.z], 0.036, [0, ry, 0], c);
  },
  burger(b, p) {
    b.inst(G.cyl, TG(), [p[0], p[1] + 0.006, p[2]], [0.2, 0.012, 0.2], [0, 0, 0], "#fbf6ec");
    b.inst(G.cyl, T(), [p[0], p[1] + 0.025, p[2]], [0.11, 0.026, 0.11], [0, 0, 0], "#d9a050");
    b.inst(G.cyl, T(), [p[0], p[1] + 0.048, p[2]], [0.118, 0.022, 0.118], [0, 0, 0], "#5a2e1e");
    b.inst(G.box, T(), [p[0], p[1] + 0.062, p[2]], [0.115, 0.006, 0.115], [0, 0.5, 0], "#f5c53a");
    b.inst(G.cyl, T(), [p[0], p[1] + 0.068, p[2]], [0.124, 0.006, 0.124], [0, 0, 0], "#6aaa48");
    b.inst(G.shell, TG(), [p[0], p[1] + 0.07, p[2]], [0.115, 0.07, 0.115], [0, 0, 0], "#d99a48", true);
    for (let i = 0; i < 4; i++)
      b.inst(
        G.box,
        T(),
        [p[0] + 0.075 + (i % 2) * 0.012, p[1] + 0.018 + i * 0.006, p[2] + 0.02 - i * 0.012],
        [0.012, 0.012, 0.07],
        [0, 0.4 + i * 0.5, 0],
        "#f0c050",
      );
  },
  plates(b, p, n = 5, d = 0.2, c = "#fbf6ec") {
    for (let i = 0; i < n; i++) b.inst(G.cyl, TG(), [p[0], p[1] + 0.007 + i * 0.013, p[2]], [d, 0.011, d], [0, 0, 0], i % 2 ? c : "#f0eadc");
  },
  glasses(b, p, n = 4, c = "#dff0f4", k = 1) {
    for (let i = 0; i < n; i++) b.inst(G.cup, TG(), [p[0] + i * 0.075 * k, p[1] + 0.055 * k, p[2]], [0.065 * k, 0.11 * k, 0.065 * k], [Math.PI, 0, 0], c);
    for (let i = 0; i < n - 1; i++)
      b.inst(G.cup, TG(), [p[0] + (i + 0.5) * 0.075 * k, p[1] + 0.165 * k, p[2]], [0.065 * k, 0.11 * k, 0.065 * k], [Math.PI, 0, 0], c);
  },
  shaveMug(b, p, c = "#fbf6ec") {
    b.inst(G.cup, TG(), [p[0], p[1] + 0.04, p[2]], [0.085, 0.08, 0.085], [0, 0, 0], c);
    b.inst(G.sph, T(), [p[0], p[1] + 0.085, p[2]], [0.075, 0.04, 0.075], [0, 0, 0], "#fffdf6");
    b.inst(G.cyl, T(), [p[0] + 0.01, p[1] + 0.13, p[2]], [0.022, 0.08, 0.022], [0, 0, -0.25], "#5a2e1e");
    b.inst(G.sph, T(), [p[0] + 0.024, p[1] + 0.18, p[2]], [0.04, 0.05, 0.04], [0, 0, -0.25], "#e8dcc0");
  },
  towels(b, p, n = 3, c = "#f6f2ea", w = 0.22) {
    for (let i = 0; i < n; i++)
      b.inst(G.box, T(), [p[0], p[1] + 0.025 + i * 0.05, p[2]], [w, 0.046, w * 0.7], [0, (i % 2) * 0.08, 0], i % 2 ? c : shadeHex(c, -0.04));
  },
};
var BOTC = ["#4d8f5a", "#b8742a", "#5b8fb5", "#f2efe6", "#8a4a3a", "#2f5a3a"];
function fillShelf(b, x0, x1, y, z, d, pool, seed, hMax = 0.35) {
  const r = rnd(seed);
  let x = x0 + 0.03;
  while (x < x1 - 0.08) {
    let adv = 0.2;
    if (false) {
      const t = r();
      if (t < 0.4) {
        const dd = 0.07 + r() * 0.03,
          h = 0.1 + r() * 0.05,
          n = 2 + Math.floor(r() * 4),
          st = Math.max(1, Math.min(2, Math.floor(hMax / h))),
          c = pick(r, CANS);
        for (let i = 0; i < n; i++)
          for (let s = 0; s < st; s++)
            for (let dz = 0; dz < 2; dz++) goods.can(b, [x + dd / 2 + i * (dd + 0.004), y + s * h, z + d / 2 - dd / 2 - 0.02 - dz * (dd + 0.01)], c, dd, h);
        adv = n * (dd + 0.004) + 0.025;
      } else if (t < 0.75) {
        const n = 2 + Math.floor(r() * 3),
          w = 0.09 + r() * 0.05,
          h = Math.min(hMax, 0.16 + r() * 0.16),
          dp = Math.min(d - 0.04, 0.08 + r() * 0.08),
          c = pick(r, BOXC);
        for (let i = 0; i < n; i++) goods.pack(b, [x + w / 2 + i * (w + 0.006), y, z + d / 2 - dp / 2 - 0.02], i % 3 === 2 ? pick(r, BOXC) : c, [w, h, dp]);
        adv = n * (w + 0.006) + 0.025;
      } else if (t < 0.9) {
        const n = 2 + Math.floor(r() * 2),
          c = pick(r, JARC);
        for (let i = 0; i < n; i++) goods.jar(b, [x + 0.055 + i * 0.12, y, z + d / 2 - 0.08], c);
        adv = n * 0.12 + 0.03;
      } else {
        const n = 3 + Math.floor(r() * 3),
          c = pick(r, BOTC),
          lab = Math.floor(r() * 5);
        for (let i = 0; i < n; i++) goods.bottle(b, [x + 0.04 + i * 0.08, y, z + d / 2 - 0.06], c, Math.min(0.24, hMax), lab);
        adv = n * 0.08 + 0.03;
      }
    } else if (false) {
      const t = r();
      if (t < 0.45) {
        const n = 2 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) goods.loaf(b, [x + 0.14, y, z + d / 2 - 0.08 - i * 0.12], (r() - 0.5) * 0.3, pick(r, CRUST));
        adv = 0.3;
      } else if (t < 0.75) {
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) goods.boule(b, [x + 0.11 + i * 0.2, y, z + d / 2 - 0.12 - j * 0.2], pick(r, CRUST));
        adv = 0.42;
      } else {
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) goods.bun(b, [x + 0.06 + i * 0.1, y, z + d / 2 - 0.07 - j * 0.1], pick(r, CRUST));
        adv = 0.32;
      }
    } else if (false) {
      const t = r();
      if (t < 0.3) {
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) goods.croissant(b, [x + 0.07 + i * 0.11, y, z + d / 2 - 0.08 - j * 0.12], r());
        adv = 0.36;
      } else if (t < 0.55) {
        const c = pick(r, PAST);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) goods.donut(b, [x + 0.07 + i * 0.12, y, z + d / 2 - 0.08 - j * 0.12], j ? c : pick(r, PAST));
        adv = 0.38;
      } else if (t < 0.8) {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) goods.cupcake(b, [x + 0.05 + i * 0.09, y, z + d / 2 - 0.07 - j * 0.1], pick(r, PAST));
        adv = 0.38;
      } else {
        goods.cake(b, [x + 0.15, y, z], pick(r, PAST), pick(r, ["#fbf3e6", "#6a3a2a", "#f6c6d0"]), 1);
        adv = 0.34;
      }
    } else if (false) {
      const n = 2 + Math.floor(r() * 3),
        c = pick(r, false ? ["#f2a0b8", "#f6d36b", "#9ad0e0", "#c8e6a0", "#e05a5a", "#b89ae0"] : JARC);
      for (let i = 0; i < n; i++)
        goods.jar(b, [x + 0.07 + i * 0.14, y, z + d / 2 - 0.09], c, false ? 0.13 : 0.1, false ? 0.2 : 0.15, false ? "#e8e8f0" : "#c9b25a");
      adv = n * 0.14 + 0.03;
    } else if (pool === "bottles") {
      const n = 3 + Math.floor(r() * 4),
        c = pick(r, BOTC),
        hh = Math.min(hMax, 0.2 + r() * 0.08),
        lab = Math.floor(r() * 5);
      for (let i = 0; i < n; i++) goods.bottle(b, [x + 0.04 + i * 0.08, y, z + d / 2 - 0.06], c, hh, lab);
      adv = n * 0.08 + 0.03;
    } else if (false) {
      const t = r();
      if (t < 0.55) {
        const n = 2 + Math.floor(r() * 4),
          c = pick(r, ["#2f4a2a", "#5a2a1a", "#1e3a2a", "#7a1a2a", "#c9a04a", "#3a2a4a"]),
          hh = Math.min(hMax, 0.27 + r() * 0.07),
          lab = pick(r, [2, 2, 0, 4]);
        for (let i = 0; i < n; i++) goods.bottle(b, [x + 0.045 + i * 0.09, y, z + d / 2 - 0.07], c, hh, lab, 0.075);
        adv = n * 0.09 + 0.04;
      } else if (t < 0.72) {
        for (let i = 0; i < 2; i++) {
          const px = x + 0.06 + i * 0.13;
          b.inst(G.cyl, TG(), [px, y + 0.09, z], [0.09, 0.18, 0.09], [0, 0, 0], i ? "#7ab8d8" : "#8ad0b0");
          b.inst(G.sph, TG(), [px, y + 0.18, z], [0.09, 0.07, 0.09], [0, 0, 0], i ? "#7ab8d8" : "#8ad0b0");
          b.inst(G.cyl, M.col("#ffffff", 0.25, 0.8), [px, y + 0.24, z], [0.035, 0.06, 0.035], [0, 0, 0], "#d8dce0");
          b.inst(G.box, M.col("#ffffff", 0.25, 0.8), [px + 0.03, y + 0.26, z], [0.07, 0.014, 0.02], [0, 0, 0], "#d8dce0");
        }
        adv = 0.3;
      } else if (t < 0.88) {
        goods.glasses(b, [x + 0.04, y, z + d / 2 - 0.08], 4, "#e6f4f6", 0.9);
        adv = 0.34;
      } else {
        for (let i = 0; i < 2; i++) {
          const px = x + 0.07 + i * 0.15;
          b.inst(G.cup, TG(), [px, y + 0.08, z], [0.11, 0.16, 0.11], [Math.PI, 0, 0], "#e6f0f0");
          b.inst(G.cyl, TG(), [px, y + 0.19, z], [0.045, 0.08, 0.045], [0, 0, 0], "#e6f0f0");
          b.inst(G.cyl, TG(), [px, y + 0.05, z], [0.085, 0.09, 0.085], [0, 0, 0], "#7a1a2a");
        }
        adv = 0.34;
      }
    } else if (false) {
      const t = r();
      if (t < 0.45) {
        const n = 2 + Math.floor(r() * 3),
          hh = Math.min(hMax, 0.16 + r() * 0.1),
          c = pick(r, ["#3a9ad0", "#c8432a", "#e9b64a", "#4d8f5a", "#8a4a9a", "#f2efe6", "#2a6a5a"]),
          lab = pick(r, [0, 3, 3, 0]);
        for (let i = 0; i < n; i++) goods.bottle(b, [x + 0.045 + i * 0.085, y, z + d / 2 - 0.07 - (i % 2) * 0.05], c, hh, lab, 0.07);
        adv = n * 0.085 + 0.05;
      } else if (t < 0.65) {
        for (let i = 0; i < 2; i++) goods.shaveMug(b, [x + 0.06 + i * 0.12, y, z + d / 2 - 0.08], pick(r, ["#fbf6ec", "#2a3a6a", "#b8202e", "#fbf6ec"]));
        adv = 0.3;
      } else if (t < 0.82) {
        goods.towels(b, [x + 0.13, y, z], 2 + Math.floor(r() * 3), pick(r, ["#f6f2ea", "#e8f0f2", "#f6f2ea"]));
        adv = 0.32;
      } else {
        for (let i = 0; i < 3; i++) goods.can(b, [x + 0.05 + i * 0.085, y, z + d / 2 - 0.07], CANS[Math.floor(r() * CANS.length)], 0.07, 0.13);
        adv = 0.3;
      }
    } else if (false) {
      const t = r();
      if (t < 0.22) {
        goods.plates(b, [x + 0.11, y, z], 4 + Math.floor(r() * 5), 0.2);
        goods.plates(b, [x + 0.32, y, z], 3 + Math.floor(r() * 4), 0.15);
        adv = 0.46;
      } else if (t < 0.45) {
        goods.glasses(b, [x + 0.05, y, z], 4, pick(r, ["#dff0f4", "#dff0f4", "#f2d8a0"]), 1);
        adv = 0.38;
      } else if (t < 0.62) {
        for (let i = 0; i < 4; i++)
          b.inst(G.cup, TG(), [x + 0.05 + i * 0.095, y + 0.04 + (i % 2) * 0, z], [0.08, 0.08, 0.08], [Math.PI, 0, 0], i % 3 === 2 ? "#2a9a98" : "#fbf6ec");
        adv = 0.42;
      } else if (t < 0.8) {
        const c = pick(r, BOXC);
        for (let i = 0; i < 3; i++) goods.pack(b, [x + 0.07 + i * 0.125, y, z], i === 1 ? pick(r, BOXC) : c, [0.115, Math.min(hMax, 0.22), 0.07]);
        adv = 0.42;
      } else {
        for (let i = 0; i < 4; i++) goods.bottle(b, [x + 0.04 + i * 0.075, y, z], i % 2 ? "#c8202e" : "#e9c03a", Math.min(hMax, 0.2), 1, 0.06);
        adv = 0.34;
      }
    } else if (false) {
      const n = 3 + Math.floor(r() * 3),
        dd = 0.085,
        h = 0.12,
        c = pick(r, CANS);
      for (let i = 0; i < n; i++) goods.can(b, [x + dd / 2 + i * (dd + 0.006), y, z + d / 2 - 0.07], c, dd, h);
      for (let i = 0; i < n - 1; i++) if (hMax > 0.26) goods.can(b, [x + dd + i * (dd + 0.006), y + h, z + d / 2 - 0.07], c, dd, h);
      adv = n * (dd + 0.006) + 0.03;
    } else if (false) {
      const n = 4;
      for (let i = 0; i < n; i++)
        b.inst(
          G.cup,
          M.col("#ffffff", 0.3),
          [x + 0.05 + i * 0.1, y + 0.045, z],
          [0.08, 0.09, 0.08],
          [Math.PI, 0, 0],
          pick(r, ["#fbf6ec", "#fbf6ec", "#2f6f73", "#c8432a"]),
        );
      adv = 0.42;
    }
    x += Math.max(adv, 0.05);
  }
}
function register(b, p, ry = 0) {
  b.push(p, ry);
  const br = M.brass(),
    cr = M.col("#f2e3c0", 0.5),
    dk = M.col("#3a2a1a", 0.5);
  b.rbox(M.wood("#4a2416", "walnut", 0.4), [0, 0.02, 0], [0.48, 0.04, 0.42], 0.01);
  b.rbox(br, [0, 0.1, 0], [0.44, 0.14, 0.38], 0.02);
  b.rbox(dk, [0, 0.1, 0.192], [0.36, 0.08, 0.01], 0.008);
  b.cyl(br, [0, 0.1, 0.205], 0.022, 0.022, 0.02, 10, [Math.PI / 2, 0, 0]);
  b.rbox(br, [0, 0.22, -0.02], [0.4, 0.12, 0.32], 0.03);
  b.box(br, [0, 0.262, 0.07], [0.36, 0.05, 0.16], [0.5, 0, 0]);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5; i++) {
      const kx = -0.14 + i * 0.07,
        ky = 0.255 + j * 0.03,
        kz = 0.135 - j * 0.05;
      b.inst(
        G.cyl,
        M.col("#ffffff", 0.4),
        b0(kx, ky, kz),
        [0.03, 0.016, 0.03],
        [0.5, 0, 0],
        (i + j) % 4 === 0 ? "#b2391f" : j === 2 && i % 2 ? "#2a2a30" : "#fbf3df",
      );
    }
  b.rbox(br, [0, 0.38, -0.09], [0.36, 0.2, 0.14], 0.03);
  b.rbox(M.col("#1c1a22", 0.2), [0, 0.39, -0.018], [0.26, 0.1, 0.012], 0.008);
  b.plane(M.flat(cardTex("5¢", "", "#fbf3df", "#2a1a14", "#fbf3df")), [-0.06, 0.39, -0.011], 0.09, 0.07);
  b.plane(M.flat(cardTex("00", "", "#b2391f", "#fbf3df", "#b2391f")), [0.05, 0.39, -0.011], 0.09, 0.07);
  b.sph(br, [0, 0.5, -0.09], [0.2, 0.06, 0.1]);
  b.sph(br, [0, 0.53, -0.09], 0.04);
  for (const sx of [-1, 1]) b.sph(br, [sx * 0.16, 0.49, -0.09], 0.035);
  b.cyl(br, [0.225, 0.24, -0.04], 0.03, 0.03, 0.02, 10, [0, 0, Math.PI / 2]);
  b.tube(br, [0.235, 0.24, -0.04], [0.26, 0.33, -0.04], 0.01);
  b.tube(br, [0.26, 0.33, -0.04], [0.31, 0.33, -0.04], 0.01);
  b.sph(M.col("#1c1a1a", 0.4), [0.325, 0.33, -0.04], 0.032);
  b.pop();
}
var b0 = (x, y, z) => [x, y, z];
function bentChair(b, p, ry = 0, wood, seatM) {
  const w = wood ?? M.wood("#5a3420", "walnut");
  b.push(p, ry);
  b.cyl(seatM ?? w, [0, 0.46, 0], 0.21, 0.21, 0.035, 20);
  b.geo(
    w,
    geoC("ring_seat", () => new THREE.TorusGeometry(0.2, 0.014, 5, 20)),
    [0, 0.43, 0],
    [1, 1, 1],
    [Math.PI / 2, 0, 0],
  );
  for (const [x, z] of [
    [-0.15, 0.13],
    [0.15, 0.13],
    [-0.14, -0.14],
    [0.14, -0.14],
  ])
    b.tube(w, [x * 1.15, 0, z * 1.15], [x, 0.45, z], 0.016);
  b.tube(w, [-0.15, 0.45, -0.15], [-0.17, 0.92, -0.2], 0.016);
  b.tube(w, [0.15, 0.45, -0.15], [0.17, 0.92, -0.2], 0.016);
  b.geo(
    w,
    geoC("chair_back", () => new THREE.TorusGeometry(0.17, 0.016, 5, 16, Math.PI)),
    [0, 0.92, -0.2],
    [1, 0.6, 1],
    [0.1, 0, 0],
  );
  b.geo(
    w,
    geoC("chair_back2", () => new THREE.TorusGeometry(0.15, 0.012, 5, 16, Math.PI)),
    [0, 0.72, -0.18],
    [1, 0.4, 1],
    [0.1, 0, 0],
  );
  b.pop();
}
function barrel(b, p, h = 0.8, fill) {
  b.push(p);
  const w = M.wood("#9a6a3a", "oak", 0.5);
  b.cyl(w, [0, h * 0.25, 0], 0.27, 0.23, h * 0.5, 16);
  b.cyl(w, [0, h * 0.75, 0], 0.23, 0.27, h * 0.5, 16);
  for (const y of [0.1, 0.42, 0.58, 0.9])
    b.cyl(M.iron(), [0, h * y, 0], 0.255 + (Math.abs(y - 0.5) < 0.2 ? 0.02 : -0.005), 0.255 + (Math.abs(y - 0.5) < 0.2 ? 0.02 : -0.005), 0.03, 16);
  if (fill) {
    const r = rnd(Math.round(p[0] * 100 + 7));
    for (let i = 0; i < 14; i++) {
      const a = r() * 6.28,
        q = r() * 0.17;
      goods.fruit(b, [Math.cos(a) * q, h - 0.05 + r() * 0.05, Math.sin(a) * q], fill, 0.09);
    }
  } else b.cyl(M.wood("#b8864e"), [0, h - 0.02, 0], 0.235, 0.235, 0.02, 16);
  b.pop();
}
function sack(b, p, ry = 0, s = 1, c = "#e9dcc0") {
  b.push(p, ry, s);
  const m = M.flat(labelTex("sack"), { roughness: 0.95 });
  b.rbox(m, [0, 0.27, 0], [0.42, 0.52, 0.28], 0.12, [0.06, 0, 0]);
  b.sph(M.col(c, 0.95), [0, 0.55, 0], [0.28, 0.1, 0.2]);
  b.cyl(M.col("#8a6a3a", 0.9), [0, 0.6, 0], 0.035, 0.05, 0.08, 8);
  b.pop();
}
function plant(b, p, s = 1, leaf = "#4f8a3a", pot = "#c0673f") {
  b.push(p, 0, s);
  b.cyl(M.col(pot, 0.8), [0, 0.15, 0], 0.17, 0.13, 0.3, 14);
  b.cyl(M.col(pot, 0.8), [0, 0.3, 0], 0.19, 0.19, 0.05, 14);
  const r = rnd(Math.round(p[0] * 37 + p[2] * 11 + 5));
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + r(),
      q = i ? 0.12 + r() * 0.06 : 0;
    b.inst(
      G.sph,
      M.col("#ffffff", 0.7),
      [Math.cos(a) * q, 0.42 + r() * 0.25 + (i ? 0 : 0.15), Math.sin(a) * q],
      0.2 + r() * 0.1,
      [0, 0, 0],
      i % 2 ? leaf : "#6aa648",
      true,
    );
  }
  b.pop();
}
function frame(b, p, ry, w, h, tex, fm) {
  b.push(p, ry);
  b.rbox(fm ?? M.wood("#5a3420", "walnut", 0.4), [0, 0, 0.015], [w + 0.08, h + 0.08, 0.03], 0.01);
  b.plane(M.flat(tex), [0, 0, 0.032], w, h);
  b.pop();
}
export { barrel, bentChair, fillShelf, frame, goods, plant, register, sack };
