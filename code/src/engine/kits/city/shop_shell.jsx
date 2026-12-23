import React from "react";
import * as THREE from "three";
import {
  M,
  signTex,
  stripeTex,
  streetViewTex,
  winShopTex,
  winUpTex,
  cobbleTex,
  concTex,
  brickTex,
  geoC,
  rnd,
  once,
  cv,
  ctex,
  stuccoTex,
  stoneTex,
  plaqueTex,
  sidePanelTex,
  FONT,
  SERIF,
} from "./shop_lib";
import { shade } from "../suburb/matlib";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Car } from "../downtown/street";
var FRONT_Z = 1.15;
var T = 0.25;
var zOut = (S) => S.D / 2 + T;
function shellInterior(b, S, o) {
  const { W, D, H } = S,
    zi = D / 2,
    sill = S.sill ?? 0.55,
    top = S.top ?? 2.6,
    fr = M.paint(S.frame),
    wh = S.wainH ?? 1.05;
  b.box(S.floor, [0, -0.05, 0], [W + 0.4, 0.1, D + 0.4]).flat(S.floor);
  b.box(S.ceil, [0, H + 0.05, 0], [W + 0.4, 0.1, D + 0.4]);
  b.box(S.wall, [-W / 2 - 0.1, H / 2, 0], [0.2, H, D]);
  b.box(S.wall, [W / 2 + 0.1, H / 2, 0], [0.2, H, D]);
  b.box(S.wall, [0, H / 2, -D / 2 - 0.1], [W + 0.4, H, 0.2]);
  const runs = [
    [[-W / 2, 0, 0], D, Math.PI / 2],
    [[W / 2, 0, 0], D, -Math.PI / 2],
    [[0, 0, -D / 2], W, 0],
  ];
  for (const [p, len, ry] of runs) {
    b.push(p, ry);
    if (S.wain) {
      b.box(S.wain, [0, wh / 2, 0.02], [len, wh, 0.04]);
      b.rbox(S.trim, [0, wh + 0.02, 0.04], [len, 0.06, 0.06], 0.015);
    }
    b.box(S.trim, [0, 0.08, 0.05], [len, 0.16, 0.04]);
    b.rbox(S.trim, [0, H - 0.07, 0.06], [len, 0.14, 0.12], 0.02);
    b.box(S.trim, [0, H - 0.18, 0.03], [len, 0.05, 0.05]);
    b.pop();
  }
  for (let z = -D / 2 + D / 4; z < D / 2 - 0.5; z += D / 4) b.rbox(S.trim, [0, H - 0.09, z], [W, 0.18, 0.16], 0.02);
  if (S.front) S.front(b, S, o.night, o.backdrop);
  else {
    const piece = (x0, x1, y0, y1) => {
      b.box(y1 <= wh + 0.01 && S.wain ? S.wain : S.wall, [(x0 + x1) / 2, (y0 + y1) / 2, zi + 0.05], [x1 - x0, y1 - y0, 0.1]);
      b.box(S.facade, [(x0 + x1) / 2, (y0 + y1) / 2, zi + 0.175], [x1 - x0, y1 - y0, 0.15]);
    };
    const xw = W / 2 - 0.5;
    piece(-W / 2, -xw, 0, H);
    piece(xw, W / 2, 0, H);
    piece(-0.95, -0.62, 0, H);
    piece(0.62, 0.95, 0, H);
    piece(-xw, -0.95, 0, sill);
    piece(0.95, xw, 0, sill);
    piece(-xw, xw, top, H);
    piece(-0.95, 0.95, top, H);
    piece(-0.62, 0.62, 2.35, top);
    b.box(S.trim, [0, 0.08, zi - 0.02], [W, 0.16, 0.04]);
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -xw : 0.95,
        x1 = s < 0 ? -0.95 : xw,
        cx = (x0 + x1) / 2,
        w = x1 - x0,
        h = top - sill,
        cy = (sill + top) / 2;
      for (const zz of [zi - 0.02, zi + T + 0.02]) {
        b.box(fr, [cx, top - 0.04, zz], [w, 0.08, 0.06]);
        b.box(fr, [cx, sill + 0.03, zz], [w, 0.06, 0.06]);
        b.box(fr, [x0 + 0.04, cy, zz], [0.08, h, 0.06]);
        b.box(fr, [x1 - 0.04, cy, zz], [0.08, h, 0.06]);
        b.box(fr, [cx, top - 0.46, zz], [w, 0.06, 0.05]);
        for (let k = 1; k < 3; k++) b.box(fr, [x0 + (w * k) / 3, top - 0.23, zz], [0.04, 0.4, 0.04]);
      }
      b.box(fr, [cx, sill + 0.01, zi + T + 0.1], [w + 0.1, 0.05, 0.2]);
      b.plane(M.glass(), [cx, cy, zi + 0.13], w, h);
      b.box(M.wood("#7a4a2a", "walnut", 0.7), [cx, sill / 2 + 0.03, zi - 0.35], [w, sill + 0.06, 0.7]);
    }
    for (const zz of [zi - 0.02, zi + T + 0.02]) {
      b.box(fr, [-0.6, 1.3, zz], [0.08, 2.6, 0.07]);
      b.box(fr, [0.6, 1.3, zz], [0.08, 2.6, 0.07]);
      b.box(fr, [0, 2.38, zz], [1.24, 0.07, 0.07]);
      b.box(fr, [0, top - 0.03, zz], [1.24, 0.06, 0.07]);
    }
    b.push([0, 0, zi + 0.12]);
    const dc = M.paint(S.doorCol);
    b.box(dc, [0, 0.35, 0], [1.12, 0.7, 0.05]);
    b.box(dc, [0, 2.24, 0], [1.12, 0.2, 0.05]);
    b.box(dc, [-0.5, 1.4, 0], [0.12, 1.5, 0.05]);
    b.box(dc, [0.5, 1.4, 0], [0.12, 1.5, 0.05]);
    b.plane(M.glass(), [0, 1.42, 0], 0.9, 1.5);
    b.box(M.brass(), [0, 0.18, 0.03], [0.9, 0.18, 0.01]);
    b.box(M.brass(), [0, 0.18, -0.03], [0.9, 0.18, 0.01]);
    for (const s of [1, -1]) {
      b.tube(M.brass(), [0.4, 0.95, s * 0.05], [0.4, 1.3, s * 0.05], 0.015);
      b.sph(M.brass(), [0.4, 1.12, s * 0.035], 0.03);
    }
    const open = M.flat(signTex([["OPEN", 1, "#f6e7b4"]], { w: 256, h: 128, bg: "#b2391f", border: "#f6e7b4", round: true }));
    b.plane(open, [0, 1.55, 0.04], 0.36, 0.18);
    b.plane(open, [0, 1.55, -0.04], 0.36, 0.18, [0, Math.PI, 0]);
    b.tube(M.col("#2a2a2a"), [-0.12, 1.64, 0.04], [0, 1.8, 0.04], 0.003, 4);
    b.tube(M.col("#2a2a2a"), [0.12, 1.64, 0.04], [0, 1.8, 0.04], 0.003, 4);
    b.plane(M.glass(), [0, 2.49, 0], 1.12, 0.2);
    b.pop();
    b.box(M.col("#7a2a22", 0.95), [0, 0.01, zi - 0.5], [1.2, 0.02, 0.7]).flat(M.col("#7a2a22", 0.95));
  }
  if (o.backdrop && !S.front) {
    b.plane(M.basic(streetViewTex(o.night), o.night ? 0.9 : 1.05), [0, 2.3, zi + 4.5], 22, 11);
    b.box(M.col("#9a948a", 0.9), [0, -0.06, zi + 2], [W + 8, 0.1, 4]);
  }
}
function shellExterior(b, S, night) {
  const { W, D, H } = S,
    zo = zOut(S),
    sill = S.sill ?? 0.55,
    top = S.top ?? 2.6,
    fr = M.paint(S.frame),
    trim = M.paint(S.upperTrim),
    xw = W / 2 - 0.5,
    dc = S.deco ?? {};
  const floors = S.floors ?? 1,
    FH = 3.1,
    Htot = H + 0.5 + floors * FH;
  b.box(S.upper, [0, (H + Htot) / 2, -0.05], [W, Htot - H, D + 0.6]);
  b.box(S.facade, [0, H + 0.25, zo - 0.1], [W, 0.5, 0.2]);
  for (const s of [-1, 1]) {
    const x = s * (W / 2 - 0.22);
    b.rbox(fr, [x, (H + 0.4) / 2, zo + 0.06], [0.44, H + 0.4, 0.12], 0.02);
    b.rbox(fr, [x, 0.3, zo + 0.09], [0.52, 0.6, 0.18], 0.02);
    b.rbox(fr, [x, H + 0.32, zo + 0.12], [0.56, 0.16, 0.24], 0.03);
  }
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -xw : 0.95,
      x1 = s < 0 ? -0.95 : xw;
    b.box(S.bulk ?? fr, [(x0 + x1) / 2, sill / 2, zo + 0.02], [x1 - x0, sill, 0.04]);
    const n2 = 3,
      pw2 = (x1 - x0) / n2;
    for (let k = 0; k < n2; k++) b.rbox(fr, [x0 + pw2 * (k + 0.5), sill / 2, zo + 0.05], [pw2 - 0.1, sill - 0.16, 0.03], 0.012);
  }
  const bandY = (top + 0.08 + H + 0.34) / 2,
    bandH = H + 0.26 - top - 0.08;
  b.box(fr, [0, (top + H + 0.42) / 2, zo + 0.04], [W - 0.88, H + 0.42 - top, 0.08]);
  const pw = 2.6,
    py = H + 0.9;
  if (S.band) {
    const B = S.band,
      cw = 1.3,
      sw = (W - 1.1 - cw - 0.2) / 2;
    for (const s of [-1, 1])
      b.plane(
        M.flat(sidePanelTex(B.side[s < 0 ? 0 : 1], { bg: B.bg, fg: B.sideCol ?? B.acc, acc: B.acc }), { roughness: 0.5 }),
        [s * (cw / 2 + 0.1 + sw / 2), bandY, zo + 0.085],
        sw,
        bandH * 0.72,
      );
    b.plane(
      M.flat(signTex([["·  ✦  ·", 1, B.acc]], { w: 512, h: 200, bg: B.bg, border: B.acc }), { roughness: 0.5 }),
      [0, bandY, zo + 0.085],
      cw,
      bandH * 0.72,
    );
    b.rbox(M.paint(B.acc), [0, py, zo + 0.37], [pw + 0.16, (pw * 420) / 1024 + 0.14, 0.1], 0.04);
    for (const s of [-1, 1]) {
      b.rbox(trim, [s * pw * 0.32, H + 0.62, zo + 0.27], [0.14, 0.2, 0.14], 0.02);
      b.tube(M.iron(), [s * pw * 0.4, py + 0.3, zo + 0.33], [s * pw * 0.4, py + 0.3, zo - 0.05], 0.015);
    }
    b.plane(
      night
        ? M.emis(plaqueTex(B.name, { bg: B.bg, fg: B.fg, acc: B.acc, font: B.font }), 0.35)
        : M.flat(plaqueTex(B.name, { bg: B.bg, fg: B.fg, acc: B.acc, font: B.font }), { roughness: 0.45 }),
      [0, py, zo + 0.425],
      pw,
      (pw * 420) / 1024,
    );
    for (const x of [-pw / 2 - 0.9, pw / 2 + 0.9]) {
      b.tube(M.iron(), [x, H + 0.42, zo + 0.06], [x, H + 0.75, zo + 0.3], 0.014);
      b.tube(M.iron(), [x, H + 0.75, zo + 0.3], [x, H + 0.68, zo + 0.55], 0.014);
      b.cyl(M.col("#2a4a3a", 0.4, 0.3), [x, H + 0.62, zo + 0.58], 0.05, 0.14, 0.14, 12);
      if (night) b.cyl(M.glow("#ffe0a0", 1.6), [x, H + 0.545, zo + 0.58], 0.12, 0.12, 0.01, 12);
    }
  } else b.plane(M.flat(S.sign, { roughness: 0.5 }), [0, bandY, zo + 0.085], W - 1.1, bandH);
  b.rbox(trim, [0, H + 0.52, zo + 0.14], [W + 0.2, 0.14, 0.32], 0.03);
  for (let x = -W / 2 + 0.2; x <= W / 2 - 0.15; x += 0.3) b.box(trim, [x, H + 0.42, zo + 0.1], [0.1, 0.08, 0.16]);
  const n = W > 7.4 ? 3 : 2,
    ww = 1.05,
    wh = 1.55,
    balF = floors > 1 ? 1 : 0,
    balK = floors > 1 ? Math.floor(n / 2) : 0;
  for (let f = 0; f < floors; f++) {
    const y0 = H + 0.5 + f * FH;
    if (f > 0) b.rbox(trim, [0, y0 + 0.04, zo + 0.05], [W + 0.06, 0.12, 0.12], 0.02);
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + (W * (k + 0.5)) / n,
        cy = y0 + (S.band && f === 0 ? 1.55 : 1.35),
        lit = night && (k + f * 2 + ((S.W * 10) | 0)) % 3 !== 1,
        ki = k + f * n;
      if (dc.ad && f === floors - 1 && k === dc.ad.k) {
        b.plane(
          M.decal(
            signTex(
              [
                [dc.ad.t, 1.3, dc.ad.fg, dc.ad.font],
                [dc.ad.sub, 0.8, dc.ad.fg],
              ],
              { w: 512, h: 512, bg: dc.ad.bg, border: dc.ad.fg, alpha: false },
            ),
            { opacity: 0.92 },
          ),
          [x, cy, zo + 0.012],
          1.6,
          1.6,
        );
        continue;
      }
      b.rbox(trim, [x, cy, zo + 0.02], [ww + 0.16, wh + 0.16, 0.06], 0.015);
      b.plane(lit ? M.emis(winUpTex(true, ki + (S.W | 0)), 0.9) : M.flat(winUpTex(false, ki + (S.W | 0)), { roughness: 0.25 }), [x, cy, zo + 0.055], ww, wh);
      b.box(trim, [x, cy + 0.05, zo + 0.06], [ww, 0.05, 0.03]);
      b.box(trim, [x, cy, zo + 0.06], [0.04, wh, 0.03]);
      b.rbox(trim, [x, cy - wh / 2 - 0.1, zo + 0.1], [ww + 0.3, 0.09, 0.22], 0.02);
      if (dc.hood) {
        b.rbox(trim, [x, cy + wh / 2 + 0.16, zo + 0.1], [ww + 0.36, 0.12, 0.2], 0.02);
        b.geo(
          trim,
          geoC("ped", () => pedGeo()),
          [x, cy + wh / 2 + 0.22, zo + 0.08],
          [ww + 0.4, 0.28, 0.16],
        );
      } else b.box(trim, [x, cy + wh / 2 + 0.14, zo + 0.06], [ww + 0.3, 0.2, 0.12]);
      if (dc.shutters)
        for (const s of [-1, 1]) {
          b.rbox(M.paint(dc.shutters), [x + s * (ww / 2 + 0.3), cy, zo + 0.06], [0.42, wh + 0.04, 0.04], 0.01);
          for (let l = 0; l < 7; l++)
            b.box(M.paint(shadeHex(dc.shutters)), [x + s * (ww / 2 + 0.3), cy - wh / 2 + 0.15 + l * 0.21, zo + 0.085], [0.36, 0.03, 0.02]);
        }
      if (dc.winAwn) {
        const aw2 = M.flat(stripeTex(dc.winAwn[0], dc.winAwn[1]), { side: THREE.DoubleSide, roughness: 0.85 });
        aw2.map.repeat.set(2, 1);
        b.plane(aw2, [x, cy + wh / 2 - 0.05, zo + 0.32], ww + 0.2, 0.7, [-Math.PI / 2 + 0.95, 0, 0]);
        b.plane(M.decal(stripeTex(dc.winAwn[0], dc.winAwn[1], true), { side: THREE.DoubleSide }), [x, cy + wh / 2 - 0.35, zo + 0.58], ww + 0.2, 0.16);
      }
      if (!(dc.balcony && f === balF && k === balK) && !(S.band && f === 0 && Math.abs(x) < 1.5))
        flowerBox(b, [x, cy - wh / 2 - 0.02, zo + 0.24], ww + 0.1, f * 5 + k);
      if (dc.ac && (k + f) % n === n - 1 && f === 0) {
        b.rbox(M.col("#c9c6bc", 0.5, 0.2), [x + 0.2, cy - wh / 2 + 0.25, zo + 0.25], [0.6, 0.42, 0.5], 0.03);
        for (let l = 0; l < 5; l++) b.box(M.col("#6a6a6a", 0.6), [x + 0.2, cy - wh / 2 + 0.14 + l * 0.05, zo + 0.505], [0.5, 0.015, 0.01]);
      }
      if (dc.upText && f === 0 && k === 0)
        b.plane(
          M.decal(
            signTex(
              [
                [dc.upText[0], 1, "gold", SERIF],
                [dc.upText[1], 0.7, "#f6efe0"],
              ],
              { w: 512, h: 256, alpha: true, shadow: "rgba(0,0,0,0.6)" },
            ),
          ),
          [x, cy + 0.1, zo + 0.07],
          ww - 0.08,
          (ww - 0.08) / 2,
        );
    }
    if (dc.balcony && f === balF) {
      const x = dc.balcony === "wide" ? 0 : -W / 2 + (W * (balK + 0.5)) / n,
        bw = dc.balcony === "wide" ? W - 0.4 : 1.8,
        y = y0 + 0.5;
      b.rbox(M.col("#bfb6a6", 0.8), [x, y, zo + 0.4], [bw, 0.12, 0.8], 0.02);
      for (let i = 0; i < 3; i++) b.box(M.col("#bfb6a6", 0.8), [x - bw / 2 + 0.2 + (i * (bw - 0.4)) / 2, y - 0.2, zo + 0.2], [0.12, 0.3, 0.4]);
      b.tube(M.iron(), [x - bw / 2, y + 0.95, zo + 0.78], [x + bw / 2, y + 0.95, zo + 0.78], 0.02);
      b.tube(M.iron(), [x - bw / 2, y + 0.15, zo + 0.78], [x + bw / 2, y + 0.15, zo + 0.78], 0.012);
      for (const s of [-1, 1]) b.tube(M.iron(), [x + (s * bw) / 2, y + 0.95, zo + 0.78], [x + (s * bw) / 2, y + 0.95, zo + 0.05], 0.02);
      for (let t = -bw / 2; t <= bw / 2 + 0.01; t += 0.12) b.tube(M.iron(), [x + t, y + 0.06, zo + 0.78], [x + t, y + 0.95, zo + 0.78], 0.008);
      for (let t = -bw / 2 + 0.3; t < bw / 2; t += dc.balcony === "wide" ? 1.4 : 0.9) {
        b.push([x + t, y + 0.06, zo + 0.55]);
        b.cyl(M.col("#c0673f", 0.8), [0, 0.13, 0], 0.13, 0.1, 0.26, 10);
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9;
          b.inst(
            FLW,
            M.col("#ffffff", 0.7),
            [Math.cos(a) * 0.08, 0.33 + (i % 3) * 0.04, Math.sin(a) * 0.08],
            0.1,
            [0.3, a, 0],
            i % 2 ? "#4f8a3a" : ["#e8483a", "#f2a0c0", "#f6d36b"][i % 3],
          );
        }
        b.pop();
      }
    }
  }
  b.rbox(trim, [0, Htot - 0.15, zo + 0.16], [W + 0.3, 0.22, 0.4], 0.04);
  for (let x = -W / 2 + 0.3; x < W / 2; x += 0.9)
    b.geo(
      trim,
      geoC("brk", () => bracketGeo()),
      [x, Htot - 0.42, zo + 0.08],
      [0.14, 0.32, 0.26],
    );
  if (dc.mansard) {
    const slate = M.tex(slateTex(dc.mansard), 1);
    b.geo(
      slate,
      geoC("mans", () => mansardGeo()),
      [0, Htot, zo - (D + 0.6) / 2 - 0.05],
      [W + 0.2, 1.9, D + 0.6],
    );
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + (W * (k + 0.5)) / n;
      b.push([x, Htot + 0.2, zo - 0.35]);
      b.box(trim, [0, 0.6, 0], [0.9, 1.2, 0.6]);
      b.plane(night && k !== 1 ? M.emis(winUpTex(true, k), 0.9) : M.flat(winUpTex(false, k + 2)), [0, 0.6, 0.31], 0.6, 0.8);
      b.geo(
        slate,
        geoC("gab", () => gableGeo()),
        [0, 1.2, 0],
        [1.05, 0.45, 0.75],
      );
      b.pop();
    }
  } else {
    b.box(S.upper, [0, Htot + 0.25, zo - 0.1], [W, 0.5, 0.2]);
    b.box(trim, [0, Htot + 0.52, zo - 0.08], [W + 0.06, 0.06, 0.28]);
    b.box(M.tex(brickTex("#8a4a3a"), 1), [W / 2 - 1.2, Htot + 0.9, zo - 1.5], [0.6, 1.6, 0.6]);
    b.box(M.col("#3a3a3a", 0.6), [W / 2 - 1.2, Htot + 1.75, zo - 1.5], [0.7, 0.1, 0.7]);
  }
  if (dc.fireEsc) {
    const x = -W / 2 + W / (2 * n),
      fw = 1.9,
      ir = M.iron();
    for (let f = 0; f < floors; f++) {
      const y = H + 0.5 + f * FH + 0.15;
      b.box(ir, [x, y, zo + 0.5], [fw, 0.05, 0.95]);
      for (let t = -fw / 2; t <= fw / 2 + 0.01; t += 0.16) b.tube(ir, [x + t, y, zo + 0.97], [x + t, y + 0.9, zo + 0.97], 0.008);
      b.tube(ir, [x - fw / 2, y + 0.9, zo + 0.97], [x + fw / 2, y + 0.9, zo + 0.97], 0.018);
      for (const s of [-1, 1]) b.tube(ir, [x + (s * fw) / 2, y + 0.9, zo + 0.97], [x + (s * fw) / 2, y + 0.9, zo + 0.03], 0.018);
      for (const s of [-1, 1]) b.tube(ir, [x + (s * fw) / 2, y, zo + 0.97], [x + (s * fw) / 2, y - 0.35, zo + 0.03], 0.015);
      const ya = y,
        yb = f < floors - 1 ? y + FH : y + 1.4;
      for (const s of [-0.2, 0.2]) b.tube(ir, [x + 0.45 + s, ya, zo + 0.6], [x - 0.4 + s, yb, zo + 0.6], 0.015);
      for (let t = 0.1; t < 1; t += 0.1)
        b.tube(ir, [x + 0.45 - 0.85 * t - 0.2, ya + (yb - ya) * t, zo + 0.6], [x + 0.45 - 0.85 * t + 0.2, ya + (yb - ya) * t, zo + 0.6], 0.01);
    }
  }
  const aw = M.flat(stripeTex(S.awn[0], S.awn[1]), { side: THREE.DoubleSide, roughness: 0.85 }),
    av = M.decal(stripeTex(S.awn[0], S.awn[1], true), { side: THREE.DoubleSide });
  aw.map.repeat.set(Math.round(xw - 0.95) * 1.5, 1);
  av.map.repeat.set(Math.round(xw - 0.95) * 1.5, 1);
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -xw - 0.05 : 0.9,
      x1 = s < 0 ? -0.9 : xw + 0.05,
      cx = (x0 + x1) / 2,
      w = x1 - x0;
    const pts = [
      [top + 0.02, 0],
      [top - 0.12, 0.55],
      [top - 0.36, 1.05],
      [top - 0.62, 1.4],
    ];
    for (let i = 0; i < 3; i++) {
      const [y0, z0] = pts[i],
        [y1, z1] = pts[i + 1],
        len = Math.hypot(y1 - y0, z1 - z0),
        a = Math.atan2(y0 - y1, z1 - z0);
      b.plane(aw, [cx, (y0 + y1) / 2, zo + (z0 + z1) / 2], w, len, [-Math.PI / 2 + a, 0, 0]);
    }
    b.plane(av, [cx, top - 0.75, zo + 1.41], w, 0.26);
    for (const x of [x0 + 0.05, x1 - 0.05]) {
      b.tube(M.iron(), [x, top - 0.6, zo + 1.38], [x, sill + 0.3, zo + 0.02], 0.012);
    }
  }
  const lzz = zo + (1.5 - FRONT_Z);
  b.tube(M.iron(), [0, 3.08, zo + 0.04], [0, 3.08, lzz], 0.015);
  b.cyl(M.iron(), [0, 3, lzz], 0.06, 0.1, 0.06, 8);
  b.tube(M.iron(), [0, 3.08, lzz], [0, 3.03, lzz], 0.01);
  b.cyl(night ? M.glow("#ffd890", 1.8) : M.col("#f6efd6", 0.25), [0, 2.88, lzz], 0.1, 0.07, 0.2, 8);
  b.cyl(M.iron(), [0, 2.76, lzz], 0.05, 0.03, 0.05, 8);
  if (S.blade) {
    const x = W / 2 - 0.22;
    b.tube(M.iron(), [x, 3.75, zo + 0.12], [x, 3.75, zo + 1.25], 0.018);
    b.tube(M.iron(), [x, 3.45, zo + 0.12], [x, 3.75, zo + 0.7], 0.012);
    b.box(M.wood("#5a3420", "walnut"), [x, 3.3, zo + 0.78], [0.05, 0.72, 0.9]);
    b.plane(M.flat(S.blade), [x + 0.03, 3.3, zo + 0.78], 0.82, 0.64, [0, Math.PI / 2, 0]);
    b.plane(M.flat(S.blade), [x - 0.03, 3.3, zo + 0.78], 0.82, 0.64, [0, -Math.PI / 2, 0]);
    for (const z of [zo + 0.45, zo + 1.1]) b.tube(M.iron(), [x, 3.66, z], [x, 3.75, z], 0.006);
  }
  if (S.letters)
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -xw : 0.95,
        x1 = s < 0 ? -0.95 : xw;
      b.plane(M.decal(S.letters), [(x0 + x1) / 2, top - 0.75, zo - T + 0.145], x1 - x0 - 0.3, (x1 - x0 - 0.3) * 0.3);
    }
  b.rbox(M.col("#a8a196", 0.9), [0, 0.04, zo + 0.25], [1.5, 0.08, 0.5], 0.02);
}
var pedGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0);
  s.lineTo(0.5, 0);
  s.lineTo(0, 1);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5);
  return g;
};
var gableGeo = pedGeo;
var bracketGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, 1);
  s.lineTo(1, 1);
  s.quadraticCurveTo(0.3, 0.8, 0.25, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.rotateY(-Math.PI / 2);
  g.translate(0.5, -0.5, 0);
  return g;
};
var mansardGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0);
  s.lineTo(0.5, 0);
  s.lineTo(0.42, 1);
  s.lineTo(-0.42, 1);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.rotateY(Math.PI / 2);
  g.translate(-0.5, 0, 0);
  return g;
};
function slateTex(c) {
  return once("slate" + c, () => {
    const [cc, g] = cv(256, 256),
      r = rnd(19);
    g.fillStyle = shade(c, -0.25);
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 8; y++)
      for (let x = -1; x < 9; x++) {
        g.fillStyle = shade(c, (r() - 0.5) * 0.14);
        g.beginPath();
        g.roundRect(x * 32 + (y % 2) * 16 + 1, y * 32 + 1, 30, 30, [0, 0, 10, 10]);
        g.fill();
      }
    const t = ctex(cc, true);
    return t;
  });
}
var LEAF = new THREE.CircleGeometry(0.5, 6);
function flowerBox(b, p, w, seed) {
  const r = rnd(seed * 7 + 3);
  b.rbox(M.wood("#6e4a2a", "oak", 0.5), [p[0], p[1], p[2]], [w, 0.18, 0.22], 0.02);
  for (let i = 0; i < Math.round(w / 0.06); i++) {
    const x = p[0] - w / 2 + 0.05 + r() * (w - 0.1),
      z = p[2] + (r() - 0.5) * 0.14,
      fl = r() > 0.4;
    if (fl)
      b.inst(
        FLW,
        M.col("#ffffff", 0.7),
        [x, p[1] + 0.13 + r() * 0.06, z],
        0.085 + r() * 0.03,
        [0.5 * (r() - 0.2), r() * 6, 0.3 * (r() - 0.5)],
        ["#e8483a", "#f2a0c0", "#f6d36b", "#f6f2ea", "#b05ad0"][Math.floor(r() * 5)],
      );
    else b.inst(LEAFS, M.col("#ffffff", 0.7), [x, p[1] + 0.1 + r() * 0.04, z], [0.07, 0.1, 0.07], [0, r() * 6, 0], ["#4f8a3a", "#3f7a3a", "#6a9a48"][i % 3]);
  }
}
var FLW = flowerHead();
var LEAFS = new THREE.SphereGeometry(0.5, 6, 5);
function flowerHead() {
  const parts = [];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2,
      g = new THREE.SphereGeometry(0.5, 6, 4);
    g.scale(0.38, 0.12, 0.26);
    g.rotateY(-a);
    g.translate(Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28);
    parts.push(g.toNonIndexed());
  }
  const c = new THREE.SphereGeometry(0.5, 6, 4);
  c.scale(0.24, 0.2, 0.24);
  c.translate(0, 0.05, 0);
  parts.push(c.toNonIndexed());
  const out = mergeGeometries(parts, false);
  out.computeVertexNormals();
  return out;
}
var shadeHex = (c) => {
  const k = new THREE.Color(c);
  k.offsetHSL(0, 0, -0.12);
  return "#" + k.getHexString();
};
var InLights = ({ S, warm = 1, day = 1 }) => {
  const zi = S.D / 2,
    yL = S.H - 0.5;
  const [t, tA, tB, tL, tR] = React.useMemo(
    () =>
      [
        [-0.3, 0.9, -S.D / 2],
        [0, 0, 1.5],
        [0, 0, -2],
        [-S.W * 0.27, 0.9, -S.D / 2],
        [S.W * 0.27, 0.9, -S.D / 2],
      ].map((p) => {
        const o = new THREE.Object3D();
        o.position.set(p[0], p[1], p[2]);
        return o;
      }),
    [],
  );
  return (
    <>
      <primitive object={t} />
      <primitive object={tA} />
      <primitive object={tB} />
      <primitive object={tL} />
      <primitive object={tR} />
      {}
      <spotLight
        position={[0, yL, 1.5]}
        target={tA}
        angle={0.86}
        penumbra={0.9}
        intensity={PEND.i * PEND.front * warm}
        distance={7}
        decay={1.35}
        color={PEND.c}
      />
      <spotLight
        position={[0, yL, -2]}
        target={tB}
        angle={0.86}
        penumbra={0.9}
        intensity={PEND.i * warm}
        distance={7}
        decay={1.35}
        color={PEND.c}
        castShadow
        shadow-bias={-6e-4}
        shadow-normalBias={0.02}
        shadow-radius={6}
        shadow-mapSize={[1024, 1024]}
      />
      {}
      <pointLight position={[0, yL - 0.25, -0.3]} intensity={PEND.up * warm} distance={6.5} decay={1.5} color={"#ffd6a0"} />
      {}
      <spotLight
        position={[-S.W * 0.27, S.H - 0.25, -S.D / 2 + 1.25]}
        target={tL}
        angle={0.78}
        penumbra={0.75}
        intensity={SCAL.i * warm}
        distance={6}
        decay={1.3}
        color={SCAL.c}
      />
      <spotLight
        position={[S.W * 0.27, S.H - 0.25, -S.D / 2 + 1.25]}
        target={tR}
        angle={0.78}
        penumbra={0.75}
        intensity={SCAL.i * warm}
        distance={6}
        decay={1.3}
        color={SCAL.c}
      />
      {}
      <pointLight position={[-S.W / 2 + 1.3, 1.7, -0.6]} intensity={WASH.i * warm} distance={5.5} decay={1.5} color={WASH.c} />
      <pointLight position={[S.W / 2 - 1.3, 1.7, -0.6]} intensity={WASH.i * warm} distance={5.5} decay={1.5} color={WASH.c} />
      {}
      <spotLight
        position={[1.4, 3.1, zi + 5]}
        target={t}
        angle={0.62}
        penumbra={0.5}
        intensity={DAY.i * day}
        distance={15}
        decay={1.15}
        color={DAY.c}
        castShadow
        shadow-bias={-5e-4}
        shadow-normalBias={0.02}
        shadow-radius={5}
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[0, 2.3, zi - 1.2]} intensity={DAY.spill * day} distance={6.5} decay={1.4} color={DAY.c} />
    </>
  );
};
var PEND = { i: 52, front: 0.55, up: 5, c: "#ffc27a" };
var SCAL = { i: 21, c: "#ffe0b6" };
var WASH = { i: 3.4, c: "#ffe6c8" };
var DAY = { i: 38, spill: 2.2, c: "#cfe0ff" };
export { FRONT_Z, InLights, shellExterior, shellInterior, zOut };
