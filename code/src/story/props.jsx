import * as THREE from "three";
import { Bag, M, signTex, SERIF, rnd, cv, ctex } from "../engine/kits/city/shop_lib";
const PI = Math.PI;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => {
  x = cl(x);
  return x * x * (3 - 2 * x);
};
const memo = new Map();
const once = (k, f) => {
  let g = memo.get(k);
  if (!g) {
    const b = new Bag();
    f(b);
    g = b.build();
    memo.set(k, g);
  }
  return g;
};
const sgn = (t, o) => signTex(t, o);
const ctx = (k, w, h, f) =>
  texMemo.get(k) ??
  (() => {
    const [c, g] = cv(w, h);
    f(g, w, h);
    const t = ctex(c, true);
    texMemo.set(k, t);
    return t;
  })();
const texMemo = new Map();
const hamTex = () =>
  ctx("fl_ham", 512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#7a2e14");
    gr.addColorStop(0.5, "#a8481e");
    gr.addColorStop(1, "#6a2410");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    const r = rnd(9);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? "255,190,110" : "60,15,5"},${0.06 + r() * 0.08})`;
      g.fillRect(r() * w, r() * h, 3 + r() * 10, 2);
    }
    g.strokeStyle = "rgba(255,200,120,0.55)";
    g.lineWidth = 5;
    for (let k = -10; k < 20; k++) {
      g.beginPath();
      g.moveTo(k * 48, 0);
      g.lineTo(k * 48 + h, h);
      g.stroke();
      g.beginPath();
      g.moveTo(k * 48, h);
      g.lineTo(k * 48 + h, 0);
      g.stroke();
    }
    g.fillStyle = "#2a120a";
    for (let y = 24; y < h; y += 48)
      for (let x = 24 + ((y / 48) % 2) * 24; x < w; x += 48) {
        g.beginPath();
        g.arc(x, y, 5, 0, 7);
        g.fill();
      }
  });
const hamCutTex = () =>
  ctx("fl_hamcut2", 256, 256, (g, w) => {
    const C = w / 2;
    g.fillStyle = "#7a3418";
    g.beginPath();
    g.arc(C, C, C - 1, 0, 7);
    g.fill();
    g.fillStyle = "#f0e2c4";
    g.beginPath();
    g.arc(C, C, C - 8, 0, 7);
    g.fill();
    const gr = g.createRadialGradient(C - 20, C - 20, 10, C, C, C - 22);
    gr.addColorStop(0, "#d47a6c");
    gr.addColorStop(1, "#b4524a");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(C, C, C - 22, 0, 7);
    g.fill();
    const r = rnd(3);
    g.strokeStyle = "rgba(246,222,206,0.55)";
    for (let i = 0; i < 14; i++) {
      g.lineWidth = 1.5 + r() * 3;
      g.beginPath();
      const a = r() * 7,
        x = C + Math.cos(a) * r() * 70,
        y = C + Math.sin(a) * r() * 70;
      g.moveTo(x, y);
      g.bezierCurveTo(x + 20, y - 10, x + 30, y + 15, x + 50 * (r() - 0.3), y + 30 * (r() - 0.5));
      g.stroke();
    }
    for (let i = 0; i < 220; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? "120,40,36" : "236,170,156"},0.22)`;
      g.fillRect(C + (r() - 0.5) * 170, C + (r() - 0.5) * 170, 2, 2);
    }
    g.fillStyle = "#f6eedc";
    g.beginPath();
    g.arc(C + 22, C - 14, 14, 0, 7);
    g.fill();
    g.strokeStyle = "#d8c8ac";
    g.lineWidth = 3;
    g.stroke();
  });
const breadTex = () =>
  ctx("fl_bread", 512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#9a5a22");
    gr.addColorStop(0.6, "#c8843a");
    gr.addColorStop(1, "#e2b06a");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    const r = rnd(5);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = `rgba(${r() > 0.6 ? "255,230,170" : "90,45,15"},${0.08 + r() * 0.1})`;
      g.fillRect(r() * w, r() * h, 2 + r() * 4, 2);
    }
    g.strokeStyle = "rgba(250,220,160,0.9)";
    g.lineWidth = 10;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.moveTo(70 + k * 110, 50);
      g.quadraticCurveTo(110 + k * 110, 110, 90 + k * 110, 180);
      g.stroke();
    }
  });
const crumbTex = () =>
  ctx("fl_crumb", 256, 256, (g, w) => {
    g.fillStyle = "#f2dcae";
    g.fillRect(0, 0, w, w);
    const r = rnd(7);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(190,140,80,${0.15 + r() * 0.25})`;
      g.beginPath();
      g.arc(r() * w, r() * w, 1 + r() * 4, 0, 7);
      g.fill();
    }
    g.strokeStyle = "#a8642a";
    g.lineWidth = 16;
    g.beginPath();
    g.ellipse(w / 2, w / 2, w / 2 - 8, w / 2 - 30, 0, 0, 7);
    g.stroke();
  });
const cheeseTex = () =>
  ctx("fl_cheese", 256, 256, (g, w) => {
    g.fillStyle = "#f2c64a";
    g.fillRect(0, 0, w, w);
    const r = rnd(11);
    for (let i = 0; i < 26; i++) {
      const x = r() * w,
        y = r() * w,
        rr = 5 + r() * 14;
      g.fillStyle = "#d8a432";
      g.beginPath();
      g.arc(x, y, rr, 0, 7);
      g.fill();
      g.fillStyle = "#c8942a";
      g.beginPath();
      g.arc(x + 2, y + 2, rr * 0.6, 0, 7);
      g.fill();
    }
  });
const boardTex2 = () =>
  ctx("fl_board", 512, 256, (g, w, h) => {
    g.fillStyle = "#b98652";
    g.fillRect(0, 0, w, h);
    const r = rnd(13);
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(${r() > 0.5 ? "120,70,30" : "230,190,140"},${0.15 + r() * 0.2})`;
      g.lineWidth = 1 + r() * 3;
      g.beginPath();
      const y = r() * h;
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 20, w * 0.7, y + (r() - 0.5) * 20, w, y + (r() - 0.5) * 10);
      g.stroke();
    }
    g.strokeStyle = "rgba(90,50,20,0.25)";
    g.lineWidth = 2;
    for (let i = 0; i < 20; i++) {
      g.beginPath();
      const x = r() * w,
        y = r() * h;
      g.moveTo(x, y);
      g.lineTo(x + 30 + r() * 60, y + (r() - 0.5) * 8);
      g.stroke();
    }
  });
const lathe = (pts, seg = 32) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    seg,
  );
const HAM_G = lathe(
  [
    [0, 0],
    [0.1, 0.002],
    [0.108, 0.03],
    [0.105, 0.08],
    [0.09, 0.13],
    [0.062, 0.17],
    [0.036, 0.2],
    [0.03, 0.215],
  ],
  40,
);
const PICKLE_G = (() => {
  const g = new THREE.CapsuleGeometry(0.016, 0.06, 6, 10);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      y = p.getY(i);
    const k = 1 + 0.12 * Math.sin(y * 140) * Math.sin(Math.atan2(z, x) * 5);
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
})();
const MUG_G = lathe(
  [
    [0, 0],
    [0.047, 0],
    [0.05, 0.008],
    [0.05, 0.17],
    [0.046, 0.17],
    [0.043, 0.012],
    [0, 0.012],
  ],
  12,
);
const BEER_G = lathe(
  [
    [0, 0.012],
    [0.042, 0.012],
    [0.044, 0.15],
    [0, 0.15],
  ],
  12,
);
const FOAM_G = (() => {
  const g = new THREE.SphereGeometry(0.048, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.attributes.position,
    r = rnd(4);
  for (let i = 0; i < p.count; i++) {
    const k = 1 + (r() - 0.5) * 0.12;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * 0.55 * k, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
})();
const beerM = () => M.col("#eaa52a", 0.1, 0),
  foamM = () => M.col("#fbf6ea", 0.85),
  glassM = () => M.glass();
function beerMug(b, p, full, ry = 0) {
  b.push(p, ry);
  const gl = M.col("#dbe8ea", 0.12),
    rim = M.col("#f4fbfc", 0.1);
  if (full > 0) {
    b.cyl(beerM(), [0, 0.085, 0], 0.046, 0.043, 0.15, 14);
    b.cyl(gl, [0, 0.008, 0], 0.05, 0.05, 0.016, 14);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.3;
      b.box(M.col("#ffd27a", 0.1), [Math.cos(a) * 0.045, 0.085, Math.sin(a) * 0.045], [0.006, 0.12, 0.006]);
    }
    b.geo(foamM(), FOAM_G, [0, 0.158, 0], [1.06, 1.2, 1.06]);
    for (const a of [0.4, 2.2, 4.1]) b.sph(foamM(), [Math.cos(a) * 0.048, 0.14, Math.sin(a) * 0.048], [0.016, 0.05, 0.016]);
  } else {
    b.cyl(gl, [0, 0.12, 0], 0.046, 0.045, 0.1, 14);
    b.cyl(beerM(), [0, 0.04, 0], 0.047, 0.044, 0.07, 14);
    b.cyl(foamM(), [0, 0.078, 0], 0.046, 0.046, 0.008, 14);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9;
      b.box(M.col("#fbf6ea", 0.8), [Math.cos(a) * 0.047, 0.07 + (k % 3) * 0.03, Math.sin(a) * 0.047], [0.012, 0.05 + (k % 2) * 0.03, 0.006], [0, -a, 0]);
    }
  }
  b.geo(rim, new THREE.TorusGeometry(0.047, 0.005, 6, 24), [0, 0.17, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  b.geo(gl, new THREE.TorusGeometry(0.045, 0.013, 10, 18, Math.PI), [0.054, 0.09, 0], [0.9, 1.3, 1], [0, 0, -Math.PI / 2]);
  b.pop();
}
const lunchSpread = () =>
  once("fl_spread3", (b) => {
    const r = rnd(5);
    b.rbox(M.tex(boardTex2(), 1), [0, 0.018, 0], [1.05, 0.036, 0.42], 0.012);
    b.push([-0.28, 0.036 + 0.098, -0.04]);
    b.geo(M.tex(hamTex(), 1, { roughness: 0.35 }), HAM_G, [0, 0, 0], [1, 1, 0.92], [0, 0, Math.PI / 2]);
    b.cyl(M.flat(hamCutTex()), [0.002, 0, 0], 0.101, 0.101, 0.004, 40, [0, 0, Math.PI / 2]);
    b.cyl(M.col("#f4ecd8", 0.5), [-0.235, 0, 0], 0.016, 0.02, 0.07, 10, [0, 0, Math.PI / 2]);
    b.sph(M.col("#f8f2e4", 0.5), [-0.275, 0, 0], [0.04, 0.036, 0.036]);
    b.pop();
    for (let k = 0; k < 3; k++) b.cyl(M.flat(hamCutTex()), [-0.2 + k * 0.05, 0.045 + k * 0.009, 0.13], 0.06, 0.06, 0.008, 28, [0.08, k * 0.4, 0]);
    b.tube(M.chrome(), [-0.08, 0.06, 0.06], [0.04, 0.045, 0.1], 0.004);
    b.rbox(M.wood("#3a2416", "walnut", 0.6), [0.09, 0.05, 0.115], [0.1, 0.018, 0.022], 0.006, [0, -0.3, 0]);
    b.push([0.08, 0.036, -0.1]);
    b.sph(M.tex(breadTex(), 1, { roughness: 0.7 }), [0, 0.05, 0], [0.24, 0.12, 0.13]);
    b.cyl(M.flat(crumbTex()), [0.125, 0.045, 0], 0.055, 0.055, 0.006, 24, [0, 0, Math.PI / 2]);
    for (let k = 0; k < 2; k++) b.cyl(M.flat(crumbTex()), [0.19 + k * 0.025, 0.007 + k * 0.013, 0.08], 0.05, 0.05, 0.012, 24, [0.06, 0, 0.05]);
    b.pop();
    b.push([0.15, 0.036, 0.07], 0.9);
    b.geo(M.tex(cheeseTex(), 1, { roughness: 0.5 }), new THREE.CylinderGeometry(0.075, 0.075, 0.055, 24, 1, false, 0, 1.1), [0, 0.0275, 0]);
    b.pop();
    b.push([0.33, 0.036, -0.1]);
    b.cyl(M.glass(), [0, 0.11, 0], 0.07, 0.07, 0.22, 24);
    b.cyl(M.col("#c8cc6a", 0.15), [0, 0.095, 0], 0.064, 0.064, 0.17, 24);
    for (let k = 0; k < 7; k++)
      b.geo(
        M.col("#4e7a2a", 0.55),
        PICKLE_G,
        [Math.cos(k * 0.9) * 0.035, 0.08 + (k % 3) * 0.035, Math.sin(k * 0.9) * 0.035],
        [1, 1, 1],
        [0.2 * (k % 2), 0, 0.15],
      );
    b.cyl(M.brass(), [0, 0.225, 0], 0.074, 0.074, 0.025, 24);
    b.pop();
    for (let k = 0; k < 3; k++) b.geo(M.col("#4e7a2a", 0.55), PICKLE_G, [0.3 + k * 0.035, 0.054, 0.14 - k * 0.012], [1, 1, 1], [0, r() * 2, Math.PI / 2]);
    for (let k = 0; k < 3; k++) {
      b.sph(M.col("#fbf8f0", 0.4), [-0.05 + k * 0.05, 0.05, 0.15], [0.045, 0.03, 0.035]);
      b.sph(M.col("#f2b628", 0.5), [-0.05 + k * 0.05, 0.062, 0.15], [0.022, 0.012, 0.018]);
    }
    b.cyl(M.col("#f4efe4", 0.3), [0.46, 0.071, 0.03], 0.03, 0.026, 0.07, 18);
    b.cyl(M.col("#d8a428", 0.5), [0.46, 0.101, 0.03], 0.027, 0.027, 0.006, 18);
    b.tube(M.wood("#8a5a32", "oak", 0.6), [0.46, 0.1, 0.03], [0.48, 0.17, 0.01], 0.005);
    b.push([0.46, 0.036, -0.12]);
    b.cyl(M.glass(), [0, 0.08, 0], 0.04, 0.046, 0.16, 20);
    b.cyl(M.col("#fbfbfb", 0.7), [0, 0.065, 0], 0.037, 0.043, 0.13, 20);
    b.cyl(M.chrome(), [0, 0.175, 0], 0.042, 0.04, 0.035, 20);
    for (let k = 0; k < 9; k++)
      b.cyl(M.col("#1a1a1a", 0.6), [(Math.cos(k * 0.7) * 0.018 * (k % 3)) / 2, 0.193, (Math.sin(k * 0.7) * 0.018 * (k % 3)) / 2], 0.003, 0.003, 0.002, 6);
    b.plane(M.flat(sgn([["SALT", 1, "#2a1a12", SERIF]], { w: 256, h: 96, bg: "#f2e6c8", border: "#2a1a12" })), [0, 0.085, 0.047], 0.065, 0.026);
    b.pop();
    for (let k = 0; k < 60; k++) b.box(M.col("#ffffff", 0.5), [0.38 + r() * 0.12, 0.038, -0.05 + r() * 0.1], [0.004, 0.003, 0.004], [r(), r(), r()]);
    b.cyl(M.steel(), [-0.43, 0.06, 0.12], 0.08, 0.06, 0.05, 24);
    for (let k = 0; k < 4; k++)
      b.geo(
        M.col("#8a4a1a", 0.55),
        new THREE.TorusKnotGeometry(0.022, 0.006, 40, 6, 2, 3),
        [-0.43 + ((k % 2) - 0.5) * 0.05, 0.095 + Math.floor(k / 2) * 0.012, 0.12 + (k > 1 ? 0.02 : -0.02)],
        [1, 1, 0.6],
        [Math.PI / 2 - 0.3, 0, r()],
      );
  });
const barSign = () =>
  once("fl_barsign", (b) => {
    const wd = M.wood("#4a2616", "walnut", 0.8);
    b.rbox(wd, [0, 0.33, 0], [0.62, 0.42, 0.03], 0.01);
    for (const s of [-1, 1]) b.box(wd, [s * 0.22, 0.06, -0.06], [0.04, 0.12, 0.16]);
    b.plane(
      M.flat(
        sgn(
          [
            ["FREE", 1, "#b8202e", SERIF],
            ["LUNCH", 1, "#2a1a12", SERIF],
            ["with every beer", 0.42, "#5a3a22", SERIF],
          ],
          { w: 512, h: 330, bg: "#f2e6c8", border: "#3a2416" },
        ),
      ),
      [0, 0.33, 0.017],
      0.56,
      0.36,
    );
    b.rbox(wd, [0.48, 0.22, 0], [0.3, 0.2, 0.03], 0.01);
    b.plane(
      M.flat(
        sgn(
          [
            ["BEER", 0.8, "#2a1a12", SERIF],
            ["5¢", 1, "#b8202e", SERIF],
          ],
          { w: 256, h: 180, bg: "#efe2c0", border: "#3a2416" },
        ),
      ),
      [0.48, 0.22, 0.017],
      0.26,
      0.17,
    );
    b.box(wd, [0.48, 0.05, -0.05], [0.04, 0.1, 0.12]);
  });
const mug = (full) => once("fl_mug3" + full, (b) => beerMug(b, [0, 0, 0], full ? 1 : 0));
const plate = () =>
  once("fl_plate", (b) => {
    b.cyl(M.col("#f6f2ea", 0.25), [0, 0.008, 0], 0.13, 0.1, 0.016, 32);
    b.cyl(M.col("#e8dcc4", 0.3), [0, 0.017, 0], 0.095, 0.095, 0.002, 32);
    for (let k = 0; k < 3; k++) b.cyl(M.flat(hamCutTex()), [-0.03 + k * 0.03, 0.024 + k * 0.008, 0.01], 0.05, 0.05, 0.007, 28, [0.06, k * 0.5, 0]);
    b.cyl(M.flat(crumbTex()), [0.06, 0.026, -0.04], 0.045, 0.045, 0.012, 24, [0.05, 0, 0]);
    for (let k = 0; k < 2; k++) b.geo(M.col("#4e7a2a", 0.55), PICKLE_G, [-0.06 + k * 0.03, 0.03, -0.05], [1, 1, 1], [0, k, Math.PI / 2]);
  });
const shaker = () =>
  once("fl_shaker", (b) => {
    b.cyl(M.glass(), [0, 0, 0], 0.05, 0.056, 0.2, 20);
    b.cyl(M.col("#fbfbfb", 0.7), [0, -0.02, 0], 0.046, 0.052, 0.15, 20);
    b.cyl(M.chrome(), [0, 0.115, 0], 0.052, 0.05, 0.04, 20);
    b.plane(M.flat(sgn([["SALT", 1, "#2a1a12", SERIF]], { w: 256, h: 96, bg: "#f2e6c8", border: "#2a1a12" })), [0, 0, 0.058], 0.08, 0.032);
  });
const SaltRain = ({ p, t, t0 }) => {
  const u = t - t0;
  if (u < 0) return null;
  return (
    <group position={p}>
      {Array.from({ length: 60 }, (_, i) => {
        const ph = (u * 1.4 + i * 0.137) % 1,
          x = Math.sin(i * 12.9) * 0.025,
          z = Math.cos(i * 7.3) * 0.025;
        return (
          <mesh key={i} position={[x - ph * 0.04, -ph * 0.26, z]} scale={0.024}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
const Coins = ({ p, t, t0 }) => {
  const u = t - t0;
  if (u < 0 || u > 1.6) return null;
  return (
    <group position={p}>
      {Array.from({ length: 6 }, (_, i) => {
        const k = cl((u - i * 0.08) / 0.7),
          y = 0.35 * Math.sin(k * PI),
          x = (i - 2.5) * 0.05 * k;
        return k <= 0 ? null : (
          <mesh key={i} position={[x, y, 0.05]} rotation={[PI / 2, u * 6 + i, 0]} scale={[0.035, 0.008, 0.035]}>
            <cylinderGeometry args={[1, 1, 1, 14]} />
            <meshStandardMaterial color="#e9c46a" metalness={0.7} roughness={0.3} />
          </mesh>
        );
      })}
    </group>
  );
};
const popIn = (t, a) => sm((t - a) / 0.15) * (1 + 0.25 * Math.sin(cl((t - a) / 0.3) * PI));
const Sparkle = ({ p, t, t0, s = 0.25 }) => {
  const u = (t - t0) / 0.6;
  if (u < 0 || u > 1) return null;
  const k = Math.sin(u * Math.PI);
  return (
    <group position={p}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * s * (0.5 + u), Math.sin(a) * s * (0.5 + u), 0.02]} rotation={[0, 0, a]} scale={[s * 0.5 * k, s * 0.06 * k, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#fff2a8" toneMapped={false} transparent opacity={k} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
export { Coins, SaltRain, Sparkle, barSign, lunchSpread, mug, plate, popIn, shaker };
