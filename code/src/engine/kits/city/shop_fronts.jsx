import * as THREE from "three";
import { M, signTex } from "./shop_lib";
import React from "react";
import { shellInterior, shellExterior, zOut, FRONT_Z } from "./shop_shell";
import { cv, ctex, once, rnd, cobbleTex } from "./shop_lib";
var WALL_T = 0.25;
function buildFront(b, S, holes) {
  const { W, D, H } = S,
    zi = D / 2,
    wh = S.wainH ?? 1.05;
  const xs = [...new Set([-W / 2, W / 2, ...holes.flatMap((h) => [h.x0, h.x1])])].sort((a, c) => a - c);
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i],
      x1 = xs[i + 1],
      xm = (x0 + x1) / 2;
    const cut = holes
      .filter((h) => h.x0 <= xm && h.x1 >= xm)
      .map((h) => [h.y0, h.y1])
      .sort((a, c) => a[0] - c[0]);
    let y = 0;
    const spans = [];
    for (const [a, c] of cut) {
      if (a > y) spans.push([y, a]);
      y = Math.max(y, c);
    }
    if (y < H) spans.push([y, H]);
    for (const [ya, yb] of spans) {
      const parts =
        S.wain && ya < wh && yb > wh
          ? [
              [ya, wh],
              [wh, yb],
            ]
          : [[ya, yb]];
      for (const [p0, p1] of parts) b.box(p1 <= wh + 0.001 && S.wain ? S.wain : S.wall, [xm, (p0 + p1) / 2, zi + 0.05], [x1 - x0, p1 - p0, 0.1]);
      b.box(S.facade, [xm, (ya + yb) / 2, zi + 0.175], [x1 - x0, yb - ya, 0.15]);
      if (ya < 0.01) {
        b.box(S.trim, [xm, 0.08, zi - 0.02], [x1 - x0, 0.16, 0.04]);
        if (S.wain && yb > wh + 0.02) b.rbox(S.trim, [xm, wh + 0.02, zi - 0.01], [x1 - x0, 0.06, 0.06], 0.015);
      }
      if (yb > H - 0.01) {
        b.rbox(S.trim, [xm, H - 0.07, zi - 0.04], [x1 - x0, 0.14, 0.12], 0.02);
      }
    }
  }
  for (const h of holes) {
    const rv = S.trim,
      cx = (h.x0 + h.x1) / 2,
      w = h.x1 - h.x0,
      hh = h.y1 - h.y0,
      cy = (h.y0 + h.y1) / 2;
    for (const x of [h.x0 + 0.01, h.x1 - 0.01]) b.box(rv, [x, cy, zi + WALL_T / 2], [0.02, hh, WALL_T]);
    b.box(rv, [cx, h.y1 - 0.01, zi + WALL_T / 2], [w, 0.02, WALL_T]);
    if (h.y0 > 0.01) b.box(rv, [cx, h.y0 + 0.01, zi + WALL_T / 2], [w, 0.02, WALL_T]);
  }
}
function sashWindow(b, S, h, frame, cols, rows, o = {}) {
  const zi = S.D / 2,
    cx = (h.x0 + h.x1) / 2,
    w = h.x1 - h.x0,
    hh = h.y1 - h.y0,
    cy = (h.y0 + h.y1) / 2,
    zg = zi + 0.12,
    cs = o.casing ?? frame;
  b.plane(M.glass(), [cx, cy, zg], w, hh);
  for (const zz of [zg - 0.025, zg + 0.025]) {
    b.box(frame, [cx, h.y1 - 0.045, zz], [w, 0.09, 0.04]);
    b.box(frame, [cx, h.y0 + 0.05, zz], [w, 0.1, 0.04]);
    for (const x of [h.x0 + 0.045, h.x1 - 0.045]) b.box(frame, [x, cy, zz], [0.09, hh, 0.04]);
    if (o.meet !== void 0) b.box(frame, [cx, h.y0 + hh * o.meet, zz], [w, 0.07, 0.05]);
    for (let k = 1; k < cols; k++) b.box(frame, [h.x0 + (w * k) / cols, cy, zz], [0.03, hh, 0.03]);
    for (let k = 1; k < rows; k++) b.box(frame, [cx, h.y0 + (hh * k) / rows, zz], [w, 0.03, 0.03]);
  }
  b.rbox(cs, [cx, h.y1 + 0.07, zi - 0.02], [w + 0.3, 0.14, 0.05], 0.01);
  b.rbox(cs, [cx, h.y1 + 0.16, zi - 0.035], [w + 0.38, 0.05, 0.08], 0.01);
  for (const x of [h.x0 - 0.06, h.x1 + 0.06]) b.rbox(cs, [x, (h.y0 + h.y1 + 0.14) / 2 - (o.stool === false ? 0 : 0), zi - 0.02], [0.12, hh + 0.14, 0.05], 0.01);
  if (o.stool !== false && h.y0 > 0.2) {
    b.rbox(cs, [cx, h.y0 - 0.01, zi - 0.06], [w + 0.34, 0.05, 0.22], 0.012);
    b.rbox(cs, [cx, h.y0 - 0.12, zi - 0.02], [w + 0.2, 0.16, 0.04], 0.01);
  }
}
function glassLetters(b, S, cx, cy, w, lines, font) {
  const t = signTex(
    lines.map(([s, k, c]) => [s, k, c, font]),
    { w: 1024, h: 360, alpha: true, shadow: "rgba(0,0,0,0.45)" },
  );
  b.plane(M.decal(t, { side: THREE.DoubleSide }), [cx, cy, S.D / 2 + 0.135], w, (w * 360) / 1024);
}
var _cloth = {};
function clothGeo(w, h, folds, depth, flare = 0.2) {
  const k = [w, h, folds, depth, flare].map((v) => v.toFixed(3)).join("_");
  return (_cloth[k] ??= (() => {
    const sx = Math.max(8, folds * 10),
      g = new THREE.PlaneGeometry(w, h, sx, 6),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        t = x / w + 0.5,
        down = 0.5 - y / h;
      p.setZ(i, -depth * (0.6 + flare * down) * Math.sin(t * folds * Math.PI * 2));
      p.setY(i, y - h / 2);
    }
    g.rotateY(Math.PI);
    g.computeVertexNormals();
    return g;
  })());
}
var laceTex = () =>
  once("lace19", () => {
    const [c, g] = cv(256, 256);
    g.fillStyle = "rgba(246,238,220,0.78)";
    g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = "destination-out";
    for (let y = 4; y < 256; y += 8)
      for (let x = 4 + (y % 16 ? 4 : 0); x < 256; x += 8) {
        g.beginPath();
        g.arc(x, y, 1.6, 0, 7);
        g.fill();
      }
    for (const [cx, cy] of [
      [64, 64],
      [192, 192],
      [192, 64],
      [64, 192],
    ])
      for (let k = 0; k < 6; k++) {
        const a = k * 1.047;
        g.beginPath();
        g.ellipse(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 7, 3.5, a, 0, 7);
        g.fill();
      }
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "rgba(255,250,236,0.9)";
    g.fillRect(0, 236, 256, 20);
    const t = ctex(c, true);
    return t;
  });
function curtains(b, S, h, _cloth2, valance, lowH = 0.7) {
  const zi = S.D / 2,
    cx = (h.x0 + h.x1) / 2,
    w = h.x1 - h.x0,
    lace = M.decal(laceTex(), { side: THREE.DoubleSide, alphaTest: 0.05, roughness: 0.9 }),
    val = M.fabric(valance);
  b.tube(M.brass(), [h.x0 - 0.02, h.y0 + lowH, zi - 0.05], [h.x1 + 0.02, h.y0 + lowH, zi - 0.05], 0.009);
  for (const x of [h.x0 - 0.03, h.x1 + 0.03]) b.sph(M.brass(), [x, h.y0 + lowH, zi - 0.05], 0.018);
  for (const s of [-1, 1]) b.geo(lace, clothGeo(w / 2 + 0.06, lowH - 0.04, 5, 0.025, 0.4), [cx + s * (w / 4), h.y0 + lowH - 0.01, zi - 0.05], [1, 1, 1]);
  for (let i = 0; i < 9; i++) b.sph(M.brass(), [h.x0 + ((i + 0.5) * w) / 9, h.y0 + lowH - 0.005, zi - 0.05], 0.011);
  b.geo(val, clothGeo(w + 0.04, 0.3, 7, 0.035, -0.3), [cx, h.y1 - 0.02, zi - 0.07], [1, 1, 1]);
  b.box(val, [cx, h.y1 - 0.02, zi - 0.07], [w + 0.06, 0.035, 0.05]);
  const fr = M.col("#d9b25a", 0.6, 0.3);
  for (let i = 0; i <= 14; i++) b.box(fr, [h.x0 + (i * w) / 14, h.y1 - 0.34, zi - 0.07], [0.012, 0.05, 0.012]);
}
var StreetSun = ({ from, to, night, k = 1 }) => {
  const t = React.useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(to[0], to[1], to[2]);
    return o;
  }, [to[0], to[1], to[2]]);
  return (
    <>
      <primitive object={t} />
      <spotLight
        position={from}
        target={t}
        angle={0.75}
        penumbra={0.5}
        intensity={(night ? 0.25 : 1) * 260 * k}
        distance={40}
        decay={1.4}
        color={night ? "#8ea0e0" : "#fff2dc"}
      />
    </>
  );
};
export { StreetSun, WALL_T, buildFront, clothGeo, curtains, glassLetters, sashWindow };
