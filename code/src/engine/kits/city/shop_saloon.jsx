import React from "react";
import * as THREE from "three";
import { M, cv, ctex, once, signTex, chalkTex, paperTex, boardTex, mirrorTex, rnd, SERIF } from "./shop_lib";
import { bentChair, frame, plant, barrel, fillShelf, register, goods, sack } from "./shopprops";
import { buildFront, sashWindow, glassLetters, curtains, clothGeo, WALL_T, StreetSun } from "./shop_fronts";
var WD = () => M.wood("#4a2616", "walnut", 0.8);
var WL = () => M.wood("#7a4a26", "oak", 0.8);
var WM = () => M.wood("#5e341c", "walnut", 0.8);
var BY = 3.05;
var BZ = 2.1;
var sgn = (t, o) => signTex(t, o);
var nightWin = (night) =>
  once("salwin" + night, () => {
    const [c, g] = cv(128, 256);
    const gr = g.createLinearGradient(0, 0, 0, 256);
    if (night) {
      gr.addColorStop(0, "#1c2a78");
      gr.addColorStop(0.6, "#3a55c0");
      gr.addColorStop(1, "#6a86e0");
    } else {
      gr.addColorStop(0, "#8ec8f0");
      gr.addColorStop(0.7, "#cfe6f4");
      gr.addColorStop(1, "#e8c890");
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 256);
    if (night) {
      g.fillStyle = "#f6f2d8";
      g.beginPath();
      g.arc(88, 60, 14, 0, 7);
      g.fill();
      g.fillStyle = "#f2e6b0";
      for (let i = 0; i < 14; i++) g.fillRect((i * 53) % 120, (i * 37) % 150, 2, 2);
    }
    g.fillStyle = night ? "#141a3a" : "#c8a070";
    g.beginPath();
    g.moveTo(0, 256);
    g.lineTo(0, 205);
    g.lineTo(30, 190);
    g.lineTo(52, 200);
    g.lineTo(52, 170);
    g.lineTo(96, 170);
    g.lineTo(96, 196);
    g.lineTo(128, 186);
    g.lineTo(128, 256);
    g.fill();
    if (night) {
      g.fillStyle = "#ffd27a";
      g.fillRect(60, 180, 10, 12);
      g.fillRect(78, 180, 10, 12);
    }
    return ctex(c);
  });
var wantedTex = (k) =>
  once("salwanted" + k, () => {
    const [c, g] = cv(256, 340);
    g.fillStyle = "#e2cf9c";
    g.fillRect(0, 0, 256, 340);
    g.fillStyle = "#2a1a12";
    g.textAlign = "center";
    g.font = `bold 54px ${SERIF}`;
    g.fillText("WANTED", 128, 58);
    g.fillStyle = "#c9b480";
    g.fillRect(48, 76, 160, 160);
    g.fillStyle = "#f2e6d0";
    g.beginPath();
    g.arc(128, 160, 46, 0, 7);
    g.fill();
    g.fillStyle = "#2a1a12";
    g.fillRect(64, 108, 128, 14);
    g.fillRect(88, 84, 80, 30);
    g.beginPath();
    g.arc(112, 160, 5, 0, 7);
    g.arc(144, 160, 5, 0, 7);
    g.fill();
    g.fillRect(104, 180, 48, k % 2 ? 10 : 5);
    g.font = `bold 30px ${SERIF}`;
    g.fillText("$" + [500, 1e3, 250][k % 3] + " REWARD", 128, 282);
    g.font = `18px ${SERIF}`;
    g.fillText(["Slow Eddie", "Black Bart", "Kid Curry"][k % 3], 128, 314);
    return ctex(c);
  });
var cardTex = (k) =>
  once("card" + k, () => {
    const [c, g] = cv(48, 64);
    g.fillStyle = "#fbf8ee";
    g.fillRect(0, 0, 48, 64);
    g.fillStyle = k % 2 ? "#c8202e" : "#18181c";
    g.font = "bold 30px serif";
    g.textAlign = "center";
    g.fillText(["♠", "♥", "♣", "♦"][k % 4], 24, 44);
    g.strokeStyle = "#8a8478";
    g.strokeRect(1, 1, 46, 62);
    return ctex(c);
  });
var _pk = 0;
var paintingTex = (k0) => {
  const k = k0 ?? 2;
  void _pk;
  return once("salpaint2_" + k, () => {
    const W = 768,
      H = 512,
      [c, g] = cv(W, H),
      r = rnd(17 + k * 31);
    const SK = [
      ["#f6b25e", "#f8d9a0", "#e9e2c8"],
      ["#7aa8d8", "#c8dcec", "#f2e6cc"],
      ["#e2785a", "#f2b27a", "#f6dcae"],
    ][k];
    const gr = g.createLinearGradient(0, 0, 0, H * 0.6);
    gr.addColorStop(0, SK[0]);
    gr.addColorStop(0.6, SK[1]);
    gr.addColorStop(1, SK[2]);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    if (k !== 1) {
      g.fillStyle = "rgba(255,240,200,0.9)";
      g.beginPath();
      g.arc(W * (0.7 - k * 0.1), H * 0.32, 38, 0, 7);
      g.fill();
    }
    const layer = (base, amp, col, mesa) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) {
        const t = x / W;
        let y = base - amp * (0.5 + 0.5 * Math.sin(t * 6 + base));
        if (mesa) y = base - ((t * 3 + k) % 1 < 0.45 ? amp : amp * 0.15);
        g.lineTo(x, y + (r() - 0.5) * 3);
      }
      g.lineTo(W, H);
      g.fill();
    };
    layer(H * 0.55, 70, k === 1 ? "#8a9ab8" : "#c98a78", true);
    layer(H * 0.66, 90, k === 1 ? "#7a6a5a" : "#b0583a", true);
    layer(H * 0.78, 40, "#8a5a32", false);
    g.fillStyle = "#6a4a28";
    g.fillRect(0, H * 0.8, W, H * 0.2);
    g.fillStyle = "#3f6a3a";
    for (let i = 0; i < 3; i++) {
      const x = 90 + i * 260 + r() * 40,
        y = H * 0.86;
      g.fillRect(x, y - 70, 12, 70);
      g.fillRect(x - 22, y - 50, 22, 9);
      g.fillRect(x - 22, y - 66, 9, 20);
      g.fillRect(x + 12, y - 40, 20, 9);
      g.fillRect(x + 23, y - 56, 9, 20);
    }
    if (k === 2) {
      g.fillStyle = "#2a1a12";
      for (let i = 0; i < 5; i++) {
        const x = 300 + i * 46,
          y = H * 0.79;
        g.fillRect(x, y - 16, 30, 12);
        g.fillRect(x + 4, y - 4, 4, 10);
        g.fillRect(x + 22, y - 4, 4, 10);
        g.fillRect(x + 26, y - 22, 8, 8);
      }
    }
    for (let i = 0; i < 2600; i++) {
      const x = r() * W,
        y = r() * H,
        d = g.getImageData(x | 0, y | 0, 1, 1).data;
      g.fillStyle = `rgba(${d[0]},${d[1]},${d[2]},0.5)`;
      g.fillRect(x, y, 6 + r() * 10, 2 + r() * 2);
    }
    g.fillStyle = "rgba(60,30,10,0.18)";
    g.fillRect(0, 0, W, 10);
    g.fillRect(0, H - 10, W, 10);
    g.fillRect(0, 0, 10, H);
    g.fillRect(W - 10, 0, 10, H);
    return ctex(c);
  });
};
function pokerTable(b, p, n, poker, seed) {
  const r = rnd(seed),
    wd = WL();
  b.push(p);
  b.cyl(wd, [0, 0.76, 0], 0.62, 0.62, 0.05, 28);
  b.cyl(WD(), [0, 0.72, 0], 0.58, 0.58, 0.04, 28);
  b.cyl(WD(), [0, 0.38, 0], 0.07, 0.09, 0.72, 12);
  b.cyl(WD(), [0, 0.03, 0], 0.3, 0.34, 0.06, 16);
  if (poker) {
    b.cyl(M.fabric("#2f6a4a"), [0, 0.79, 0], 0.5, 0.5, 0.012, 28);
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.28,
        d = 0.12 + r() * 0.3;
      b.plane(M.flat(cardTex(i)), [Math.cos(a) * d, 0.8 + i * 6e-4, Math.sin(a) * d], 0.07, 0.1, [-Math.PI / 2, 0, r() * 6]);
    }
    for (let i = 0; i < 5; i++) {
      const a = r() * 6.28,
        d = 0.15 + r() * 0.28,
        h = 0.02 + Math.floor(r() * 5) * 0.012;
      b.cyl(M.col(["#c8202e", "#2a3a8a", "#f2efe4", "#18181c", "#e9b64a"][i], 0.4), [Math.cos(a) * d, 0.796 + h / 2, Math.sin(a) * d], 0.03, 0.03, h, 12);
    }
  }
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + 0.5;
    b.cyl(M.col("#8a5a2a", 0.2, 0), [Math.cos(a) * 0.36, 0.86, Math.sin(a) * 0.36], 0.035, 0.03, 0.12, 10);
    b.cyl(M.col("#f6f2e0", 0.3), [Math.cos(a) * 0.36, 0.925, Math.sin(a) * 0.36], 0.036, 0.036, 0.012, 10);
  }
  if (!poker) {
    b.cyl(M.col("#5a3a1e", 0.25), [0.05, 0.9, -0.05], 0.04, 0.05, 0.22, 10);
    b.cyl(M.col("#5a3a1e", 0.25), [0.05, 1.05, -0.05], 0.015, 0.02, 0.1, 8);
  }
  b.pop();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + 0.5 + (r() - 0.5) * 0.25;
    bentChair(b, [p[0] + Math.cos(a) * 0.98, 0, p[2] + Math.sin(a) * 0.98], -a - Math.PI / 2 + (r() - 0.5) * 0.3, WD(), M.leather("#7a2a22"));
  }
}
function wheel(b, p, H, lit = true) {
  const ir = M.iron(),
    wd = WD();
  b.push(p);
  const R = 0.85;
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * 6.283,
      a1 = ((i + 1) / 16) * 6.283;
    b.tube(wd, [Math.cos(a0) * R, 0, Math.sin(a0) * R], [Math.cos(a1) * R, 0, Math.sin(a1) * R], 0.045);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283;
    b.tube(wd, [0, 0, 0], [Math.cos(a) * R, 0, Math.sin(a) * R], 0.028);
    b.cyl(M.brass(), [Math.cos(a) * R, 0.07, Math.sin(a) * R], 0.05, 0.035, 0.05, 10);
    b.cyl(M.col("#f6f0dc", 0.6), [Math.cos(a) * R, 0.16, Math.sin(a) * R], 0.022, 0.022, 0.14, 8);
    b.sph(lit ? M.glow("#ffd890", 2.2) : M.col("#f2e6c0"), [Math.cos(a) * R, 0.27, Math.sin(a) * R], [0.06, 0.1, 0.06]);
  }
  b.cyl(wd, [0, 0, 0], 0.11, 0.11, 0.12, 12);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 6.283 + 0.4;
    b.tube(ir, [Math.cos(a) * R * 0.8, 0.02, Math.sin(a) * R * 0.8], [0, 0.95, 0], 0.012);
  }
  b.tube(ir, [0, 0.95, 0], [0, H - p[1], 0], 0.014);
  b.pop();
}
function sconce(b, p, ry) {
  b.push(p, ry);
  b.rbox(M.brass(), [0, 0, 0.015], [0.12, 0.2, 0.03], 0.02);
  b.tube(M.brass(), [0, -0.02, 0.03], [0, -0.05, 0.16], 0.012);
  b.cyl(M.brass(), [0, -0.03, 0.17], 0.06, 0.045, 0.06, 12);
  b.cyl(M.glassCase(), [0, 0.1, 0.17], 0.04, 0.055, 0.2, 12);
  b.sph(M.glow("#ffd080", 2.4), [0, 0.07, 0.17], [0.05, 0.08, 0.05]);
  b.pop();
}
function sideWin(b, p, ry, night, w = 1, h = 1.8) {
  b.push(p, ry);
  const fr = WD();
  b.plane(night ? M.emis(nightWin(true), 0.9) : M.flat(nightWin(false)), [0, 0, 0.012], w, h);
  for (const s of [-1, 1]) {
    b.box(fr, [(s * w) / 2, 0, 0.03], [0.09, h + 0.18, 0.06]);
    b.box(fr, [0, (s * h) / 2, 0.03], [w + 0.18, 0.09, 0.06]);
  }
  b.box(fr, [0, 0, 0.03], [0.05, h, 0.04]);
  b.box(fr, [0, 0.15, 0.03], [w, 0.05, 0.04]);
  b.box(fr, [0, h / 2 + 0.16, 0.06], [w + 0.4, 0.1, 0.12]);
  for (const s of [-1, 1]) {
    b.rbox(M.fabric("#8a1c22"), [s * (w / 2 + 0.02), -0.05, 0.09], [0.3, h + 0.1, 0.06], 0.03);
    b.box(M.brass(), [s * (w / 2 + 0.02), -0.25, 0.125], [0.32, 0.04, 0.02]);
  }
  b.rbox(M.fabric("#8a1c22"), [0, h / 2 + 0.02, 0.1], [w + 0.3, 0.22, 0.05], 0.03);
  b.pop();
}
var salSpec = () => ({
  W: 10.4,
  D: 11.4,
  H: 5.7,
  front: salFront,
  floor: M.floorOak("#6a4426"),
  wall: M.tex(paperTex("#8f1f26", "#7a161e", "#c8703a", "damask"), 0.75),
  wain: M.tex(boardTex("#3e2214", true, 14), 1),
  wainH: 1.35,
  ceil: M.tex(boardTex("#3a2014", false, 10), 1),
  trim: WD(),
  facade: M.tex(boardTex("#a8342a", false, 9), 1),
  frame: "#f2e6c8",
  doorCol: "#5a3420",
  awn: ["#5a3420", "#e9dcb0"],
  bulk: M.wood("#5a3420", "walnut"),
  sign: sgn([["SALOON", 2.6, "#f2d58a", SERIF]], { w: 1024, h: 210, bg: "#3a1c12", border: "#f2d58a" }),
  letters: sgn([["Whiskey · Beer · Coffee", 1, "gold", SERIF]], { w: 1024, h: 260, alpha: true, shadow: "rgba(0,0,0,0.5)" }),
  band: { name: ["GOLDEN SPUR", "SALOON"], side: ["WHISKEY", "BEER 5¢"], bg: "#3a1c12", fg: "#f2d58a", acc: "#c8703a", sideCol: "#f2d58a", font: SERIF },
  upper: M.tex(boardTex("#a8342a", false, 8), 1),
  upperTrim: "#f2e6c8",
  floors: 2,
  deco: { balcony: "wide" },
  clutter: { binX: -3.4 },
  nb: [
    {
      w: 6,
      floors: 1,
      wall: M.tex(boardTex("#5a7a9a", false, 6), 1),
      trim: "#f2ede2",
      kind: 1,
      sign: "GENERAL STORE",
      signBg: "#2a3a5a",
      awn: ["#2a3a5a", "#e9dcc0"],
    },
    {
      w: 6,
      floors: 2,
      wall: M.tex(boardTex("#c9a05a", false, 6), 1),
      trim: "#5a3420",
      kind: 3,
      sign: "HOTEL",
      signBg: "#5a2a1a",
      awn: ["#5a2a1a", "#f2ede2"],
      dz: 0.1,
    },
  ],
});
var NOPIANO = false;
function salIn(b, S, night) {
  const { W, D, H } = S,
    zb = -D / 2,
    r = rnd(91),
    wd = WD(),
    wl = WL(),
    wm = WM(),
    br = M.brass();
  const zf = zb + BZ;
  b.box(wm, [0, BY - 0.09, zb + BZ / 2], [W, 0.18, BZ]);
  b.box(wd, [0, BY - 0.22, zf - 0.06], [W, 0.3, 0.12]);
  b.box(M.brass(), [0, BY - 0.1, zf + 0.005], [W, 0.02, 0.01]);
  for (let x = -W / 2 + 0.5; x < W / 2; x += 0.5) b.box(wd, [x, BY - 0.24, zb + BZ / 2], [0.1, 0.16, BZ - 0.1]);
  for (const x of [-4.95, -1.2, 1, 3.35]) {
    b.box(wd, [x, (BY - 0.2) / 2, zf - 0.1], [0.2, BY - 0.2, 0.2]);
    b.box(wd, [x, 0.12, zf - 0.1], [0.3, 0.24, 0.3]);
    b.box(wd, [x, BY - 0.42, zf - 0.1], [0.34, 0.12, 0.34]);
    for (const s of [-1, 1]) b.box(wd, [x + s * 0.3, BY - 0.55, zf - 0.1], [0.5, 0.08, 0.1], [0, 0, s * -0.75]);
  }
  const railX1 = 3.55;
  b.rbox(wd, [(-W / 2 + railX1) / 2, BY + 0.95, zf - 0.08], [railX1 + W / 2, 0.08, 0.12], 0.02);
  b.box(wd, [(-W / 2 + railX1) / 2, BY + 0.1, zf - 0.08], [railX1 + W / 2, 0.06, 0.08]);
  for (let x = -W / 2 + 0.14; x <= railX1; x += 0.19) b.cyl(wl, [x, BY + 0.52, zf - 0.08], 0.022, 0.03, 0.8, 8);
  for (const x of [-W / 2 + 0.08, -1.2, 1, railX1]) {
    b.box(wd, [x, BY + 0.55, zf - 0.08], [0.13, 1.1, 0.13]);
    b.sph(wd, [x, BY + 1.15, zf - 0.08], 0.11);
  }
  for (let i = 0; i < 3; i++) {
    const x = -3.4 + i * 3;
    b.box(wd, [x, BY + 1.08, zb + 0.05], [1.05, 2.16, 0.08]);
    b.rbox(M.wood("#6a3a20", "walnut"), [x, BY + 1.02, zb + 0.1], [0.88, 2, 0.05], 0.01);
    for (const y of [0.55, 1.5]) b.rbox(wd, [x, BY + y, zb + 0.13], [0.62, 0.7, 0.02], 0.01);
    b.sph(br, [x + 0.34, BY + 1, zb + 0.15], 0.035);
    b.plane(M.flat(sgn([[String(i + 1), 1, "#3a1c12", SERIF]], { w: 96, h: 96, bg: "#d9b25a", round: true })), [x, BY + 1.9, zb + 0.135], 0.18, 0.18);
  }
  for (const x of [-1.9, 1.1]) sconce(b, [x, BY + 1.5, zb + 0.02], 0);
  frame(b, [1.1 + 1.45, BY + 1.45, zb + 0.03], 0, 0.9, 0.62, paintingTex(), br);
  b.box(M.fabric("#7a1c22"), [0, BY + 0.006, zb + BZ / 2], [W - 1.2, 0.012, 0.9]).flat(M.fabric("#7a1c22"));
  const sx = W / 2 - 0.62,
    n = 15,
    rise = BY / n,
    run = 0.3,
    z0 = zf + n * run;
  for (let i = 0; i < n; i++) {
    const z = z0 - (i + 0.5) * run,
      y = (i + 1) * rise;
    b.box(wl, [sx, y - 0.025, z], [1.16, 0.05, run + 0.03]);
    b.box(wd, [sx, y / 2 - 0.02, z], [1.1, y - 0.04, run]);
    if (i % 1 === 0) b.cyl(wl, [sx - 0.52, y + 0.45, z], 0.02, 0.028, 0.9, 8);
  }
  b.tube(wd, [sx - 0.52, rise + 0.95, z0 - run * 0.5], [sx - 0.52, BY + 0.95, zf + run * 0.5], 0.05, 10);
  for (const [z, y] of [
    [z0 + 0.02, 0],
    [zf + 0.05, BY],
  ]) {
    b.box(wd, [sx - 0.52, y + 0.62, z], [0.15, 1.24, 0.15]);
    b.sph(wd, [sx - 0.52, y + 1.3, z], 0.12);
  }
  b.box(M.fabric("#7a1c22"), [sx, 0.008, z0 + 0.5], [1, 0.012, 0.8]);
  for (let i = 0; i < n; i++) {
    const z = z0 - (i + 0.5) * run,
      y = (i + 1) * rise;
    b.box(M.fabric("#7a1c22"), [sx, y + 0.003, z], [0.62, 0.008, run + 0.03]);
  }
  barrel(b, [sx - 0.1, 0, zf + 0.75], 0.9);
  barrel(b, [sx + 0.15, 0, zf + 1.55], 0.8);
  b.rbox(wl, [sx - 0.95, 0.25, zf + 0.6], [0.6, 0.5, 0.5], 0.01);
  const bx = -1.95,
    bl = 5.6,
    bz = zb + 1.75;
  b.push([bx, 0, bz]);
  b.box(wd, [0, 0.52, 0], [bl, 1.04, 0.62]);
  b.rbox(wl, [0, 1.08, 0.04], [bl + 0.2, 0.08, 0.82], 0.03);
  b.box(wd, [0, 0.07, 0.33], [bl, 0.14, 0.06]);
  for (let k = 0; k < 7; k++) {
    const x = -bl / 2 + ((k + 0.5) * bl) / 7;
    b.rbox(wm, [x, 0.56, 0.315], [bl / 7 - 0.14, 0.7, 0.02], 0.012);
    b.rbox(wd, [x, 0.56, 0.33], [bl / 7 - 0.34, 0.5, 0.015], 0.01);
  }
  b.tube(br, [-bl / 2 + 0.05, 0.2, 0.52], [bl / 2 - 0.05, 0.2, 0.52], 0.028, 10);
  for (let k = 0; k < 6; k++) {
    const x = -bl / 2 + 0.15 + (k * (bl - 0.3)) / 5;
    b.tube(br, [x, 0.2, 0.52], [x, 0.2, 0.32], 0.016);
    b.tube(br, [x, 0.2, 0.52], [x, 0, 0.52], 0.016);
  }
  b.box(wd, [bl / 2 + 0.02, 0.52, -0.5], [0.12, 1.04, 1.6]);
  b.rbox(wl, [bl / 2 + 0.02, 1.08, -0.5], [0.3, 0.08, 1.7], 0.03);
  b.push([-1.5, 1.12, -0.05]);
  b.rbox(wd, [0, 0.06, 0], [0.5, 0.12, 0.2], 0.02);
  for (let i = 0; i < 3; i++) {
    b.cyl(br, [-0.15 + i * 0.15, 0.25, 0], 0.02, 0.025, 0.26, 8);
    b.cyl(M.col(["#18181c", "#f2efe4", "#7a2a22"][i], 0.4), [-0.15 + i * 0.15, 0.44, 0.02], 0.025, 0.02, 0.14, 8, [0.3, 0, 0]);
    b.tube(br, [-0.15 + i * 0.15, 0.3, 0], [-0.15 + i * 0.15, 0.28, 0.09], 0.012);
  }
  b.pop();
  for (let i = 0; i < 9; i++) {
    const x = -2.5 + i * 0.6 + (r() - 0.5) * 0.2,
      z = 0.05 + (r() - 0.5) * 0.3;
    if (Math.abs(x + 1.5) < 0.4 || Math.abs(x - 1.1) < 0.4) continue;
    if (i % 3 === 0) goods.bottle(b, [x, 1.12, z], ["#5a3a1e", "#2a5a3a", "#7a2a22"][(i % 3) + 0] ?? "#5a3a1e", 0.28);
    else {
      b.cyl(M.col("#e9a52a", 0.1), [x, 1.2, z], 0.046, 0.043, 0.15, 14);
      b.cyl(M.col("#dbe8ea", 0.12), [x, 1.128, z], 0.05, 0.05, 0.016, 14);
      b.sph(M.col("#fbf6ea", 0.85), [x, 1.262, z], [0.094, 0.05, 0.094]);
      b.sph(M.col("#fbf6ea", 0.85), [x - 0.045, 1.245, z + 0.01], [0.018, 0.045, 0.018]);
      b.geo(M.col("#dbe8ea", 0.12), new THREE.TorusGeometry(0.042, 0.011, 8, 16, Math.PI), [x + 0.048, 1.205, z], [0.9, 1.3, 1], [0, 0, -Math.PI / 2]);
    }
  }
  b.push([1.1, 1.12, -0.02]);
  b.cyl(M.col("#b86a3a", 0.3, 0.7), [0, 0.13, 0], 0.07, 0.1, 0.26, 14);
  b.cyl(M.col("#b86a3a", 0.3, 0.7), [0, 0.28, 0], 0.03, 0.07, 0.05, 12);
  b.tube(M.col("#b86a3a", 0.3, 0.7), [0.08, 0.14, 0], [0.19, 0.24, 0], 0.016);
  b.tube(wd, [-0.09, 0.2, 0], [-0.16, 0.12, 0], 0.014);
  for (let i = 0; i < 3; i++) {
    const cx = 0.32 + i * 0.13,
      cz = 0.08 - (i % 2) * 0.14;
    b.cyl(M.col("#e9a52a", 0.1), [cx, 0.08, cz], 0.046, 0.043, 0.15, 14);
    b.cyl(M.col("#dbe8ea", 0.12), [cx, 0.008, cz], 0.05, 0.05, 0.016, 14);
    b.sph(M.col("#fbf6ea", 0.85), [cx, 0.157, cz], [0.094, 0.05, 0.094]);
    b.geo(M.col("#dbe8ea", 0.12), new THREE.TorusGeometry(0.042, 0.011, 8, 16, Math.PI), [cx + 0.048, 0.085, cz], [0.9, 1.3, 1], [0, 0, -Math.PI / 2]);
  }
  b.pop();
  register(b, [2.3, 1.12, -0.05], 0);
  b.rbox(M.col("#f2ead6", 0.9), [-0.5, 1.135, 0.2], [0.3, 0.03, 0.18], 0.012, [0, 0.3, 0]);
  for (let i = 0; i < 6; i++) {
    const x = -bl / 2 + 0.5 + i * 0.92;
    b.cyl(wl, [x, 0.78, 0.95], 0.19, 0.17, 0.06, 16);
    b.cyl(wd, [x, 0.39, 0.95], 0.03, 0.03, 0.76, 8);
    for (const a of [0.5, 2.6, 4.7]) b.tube(wd, [x, 0.5, 0.95], [x + Math.cos(a) * 0.2, 0, 0.95 + Math.sin(a) * 0.2], 0.022);
    b.cyl(br, [x, 0.28, 0.95], 0.15, 0.15, 0.02, 14);
  }
  b.pop();
  b.push([bx, 0, zb + 0.32]);
  b.box(wd, [0, 0.5, 0], [bl, 1, 0.56]);
  b.rbox(wl, [0, 1.03, 0.02], [bl + 0.1, 0.06, 0.64], 0.02);
  for (let k = 0; k < 6; k++) b.rbox(wm, [-bl / 2 + ((k + 0.5) * bl) / 6, 0.52, 0.285], [bl / 6 - 0.12, 0.76, 0.02], 0.012);
  b.rbox(wd, [0, 1.95, -0.22], [2.7, 1.55, 0.08], 0.02);
  b.rbox(br, [0, 1.95, -0.175], [2.52, 1.38, 0.01], 0.01);
  b.plane(M.flat(mirrorTex(), { color: new THREE.Color("#8f8a86"), roughness: 0.4 }), [0, 1.95, -0.165], 2.46, 1.32);
  b.plane(
    M.decal(
      sgn(
        [
          ["GOLDEN SPUR", 1, "#e9c46a", SERIF],
          ["est. 1871", 0.55, "#e9c46a", SERIF],
        ],
        { w: 512, h: 200, alpha: true },
      ),
    ),
    [0, 2.3, -0.16],
    1.3,
    0.5,
  );
  for (const s of [-1, 1]) {
    b.cyl(wm, [s * 1.48, 1.9, -0.1], 0.09, 0.11, 1.7, 14);
    b.box(wd, [s * 1.48, 1.1, -0.1], [0.3, 0.12, 0.3]);
    b.box(wd, [s * 1.48, 2.78, -0.1], [0.32, 0.12, 0.32]);
    for (let l = 0; l < 3; l++) {
      b.rbox(wl, [s * 2.18, 1.42 + l * 0.48, -0.12], [1.15, 0.04, 0.3], 0.008);
      fillShelf(b, s * 2.18 - 0.52, s * 2.18 + 0.52, 1.44 + l * 0.48, -0.12, 0.24, "bottles", 200 + l * 7 + (s > 0 ? 3 : 0), 0.34);
    }
    b.box(wd, [s * 2.78, 1.9, -0.1], [0.1, 1.7, 0.34]);
    b.box(wd, [s * 2.18, 1.9, -0.26], [1.2, 1.7, 0.03]);
  }
  b.rbox(wd, [0, 2.88, -0.08], [bl + 0.1, 0.16, 0.42], 0.03);
  b.rbox(wm, [0, 2.72, -0.06], [bl, 0.1, 0.36], 0.02);
  fillShelf(b, -1.2, 1.2, 1.065, 0.02, 0.3, "bottles", 233, 0.36);
  for (let i = 0; i < 12; i++) {
    const gx = -2.6 + i * 0.12 + (i > 5 ? 3.9 : 0);
    b.cyl(M.col("#dbe8ea", 0.12), [gx, 1.12, 0.1], 0.035, 0.03, 0.11, 10);
    b.cyl(M.col("#f4fbfc", 0.1), [gx, 1.176, 0.1], 0.036, 0.036, 0.006, 10);
    b.cyl(M.col("#b8cdd0", 0.2), [gx, 1.07, 0.1], 0.03, 0.03, 0.01, 10);
  }
  b.push([0, 2.78, -0.1]);
  b.sph(M.col("#efe6d0", 0.8), [0, 0.02, 0.08], [0.2, 0.3, 0.16]);
  b.sph(M.col("#efe6d0", 0.8), [0, -0.14, 0.1], [0.12, 0.2, 0.12]);
  for (const s of [-1, 1]) {
    b.tube(M.col("#e2d6b8", 0.6), [s * 0.08, 0.1, 0.08], [s * 0.45, 0.16, 0.08], 0.04);
    b.tube(M.col("#e2d6b8", 0.6), [s * 0.45, 0.16, 0.08], [s * 0.72, 0.34, 0.1], 0.028);
    b.sph(M.col("#2a1a12", 0.6), [s * 0.06, 0.03, 0.15], 0.035);
  }
  b.pop();
  b.pop();
  b.box(wm, [bx, 0.16, zb + 1.02], [bl - 0.2, 0.32, 0.86]);
  for (const x of [-4.4, -3, -0.9, 0.5]) {
    b.tube(M.iron(), [x, BY - 0.2, bz + 0.1], [x, BY - 0.6, bz + 0.1], 0.01);
    b.cyl(M.col("#2f5a48", 0.4), [x, BY - 0.68, bz + 0.1], 0.07, 0.2, 0.14, 14);
    b.sph(M.glow("#ffd890", 2), [x, BY - 0.74, bz + 0.1], 0.07);
  }
  b.box(wd, [2.2, 1.1, zb + 0.05], [1.05, 2.2, 0.08]);
  b.rbox(M.wood("#6a3a20", "walnut"), [2.2, 1.05, zb + 0.1], [0.88, 2.04, 0.05], 0.01);
  b.sph(br, [2.52, 1.05, zb + 0.15], 0.035);
  b.plane(M.flat(sgn([["PRIVATE", 1, "#f2d58a", SERIF]], { w: 256, h: 70, bg: "#3a1c12" })), [2.2, 2.32, zb + 0.1], 0.6, 0.16);
  if (!NOPIANO) {
    b.push([-W / 2 + 0.42, 0, 1.9], Math.PI / 2);
    b.rbox(wd, [0, 0.66, 0], [1.6, 1.32, 0.6], 0.02);
    b.rbox(wm, [0, 1.34, -0.05], [1.66, 0.06, 0.56], 0.015);
    b.rbox(wm, [0, 0.74, 0.36], [1.5, 0.06, 0.3], 0.012);
    b.box(M.col("#f6f2e4", 0.3), [0, 0.775, 0.4], [1.36, 0.02, 0.18]);
    for (let i = 0; i < 26; i++) if (i % 7 !== 2 && i % 7 !== 6) b.box(M.col("#16161a", 0.3), [-0.65 + i * 0.052, 0.79, 0.36], [0.026, 0.02, 0.1]);
    for (const s of [-1, 1]) {
      b.box(wd, [s * 0.74, 0.5, 0.36], [0.08, 0.5, 0.26]);
      b.cyl(br, [s * 0.5, 1.12, 0.305], 0.02, 0.03, 0.12, 8, [Math.PI / 2, 0, 0]);
      b.sph(M.glow("#ffd890", 2), [s * 0.5, 1.2, 0.36], [0.04, 0.07, 0.04]);
    }
    b.rbox(M.col("#f6f0dc", 0.8), [0, 1.08, 0.31], [0.5, 0.36, 0.01], 0.004, [-0.12, 0, 0]);
    b.rbox(wm, [0, 1, 0.305], [1.4, 0.5, 0.015], 0.01);
    b.cyl(M.leather("#7a2a22"), [0, 0.52, 0.95], 0.2, 0.2, 0.07, 16);
    b.cyl(wd, [0, 0.25, 0.95], 0.035, 0.05, 0.5, 8);
    b.cyl(wd, [0, 0.02, 0.95], 0.2, 0.22, 0.04, 14);
    b.cyl(M.glassCase(), [0.55, 1.47, 0], 0.07, 0.05, 0.2, 10);
    b.cyl(M.col("#c8862a", 0.2), [0.55, 1.41, 0], 0.06, 0.045, 0.08, 10);
    b.cyl(br, [-0.5, 1.42, 0], 0.07, 0.09, 0.1, 12);
    b.sph(M.col("#c8302a", 0.6), [-0.5, 1.56, 0], 0.11);
    b.pop();
  }
  sideWin(b, [-W / 2 + 0.01, 3, -0.6], Math.PI / 2, night, 1.1, 2.3);
  sideWin(b, [-W / 2 + 0.01, 3, 3.9], Math.PI / 2, night, 1.1, 2.3);
  frame(b, [-W / 2 + 0.03, 2.75, 1.9], Math.PI / 2, 1.5, 1, paintingTex(), br);
  for (let i = 0; i < 3; i++)
    b.plane(M.flat(wantedTex(i)), [-W / 2 + 0.03, 1.95 + (i % 2) * 0.06, -2.2 + i * 0.52], 0.42, 0.56, [0, Math.PI / 2, (i - 1) * 0.05]);
  sconce(b, [-W / 2 + 0.02, 2.2, 0.55], Math.PI / 2);
  sconce(b, [-W / 2 + 0.02, 2.2, 3.1], Math.PI / 2);
  sideWin(b, [W / 2 - 0.01, 3.6, 3.6], -Math.PI / 2, night, 1.1, 2);
  b.push([W / 2 - 0.03, 4.3, 0.6], -Math.PI / 2);
  b.rbox(wd, [0, 0, 0.02], [0.4, 0.5, 0.04], 0.05);
  for (const s of [-1, 1]) {
    b.tube(M.col("#d9c8a0", 0.7), [s * 0.05, 0.05, 0.05], [s * 0.4, 0.4, 0.2], 0.03);
    b.tube(M.col("#d9c8a0", 0.7), [s * 0.4, 0.4, 0.2], [s * 0.55, 0.75, 0.2], 0.022);
    b.tube(M.col("#d9c8a0", 0.7), [s * 0.3, 0.3, 0.16], [s * 0.5, 0.32, 0.3], 0.02);
    b.tube(M.col("#d9c8a0", 0.7), [s * 0.45, 0.55, 0.2], [s * 0.68, 0.55, 0.26], 0.018);
  }
  b.pop();
  sconce(b, [W / 2 - 0.02, 2.3, 4.6], -Math.PI / 2);
  pokerTable(b, [-1.3, 0, 0.4], 4, true, 5);
  pokerTable(b, [1.7, 0, -0.9], 3, false, 8);
  pokerTable(b, [1.2, 0, 2.6], 4, false, 12);
  pokerTable(b, [-2.6, 0, 3.6], 3, true, 17);
  b.push([3, 0, 1.2]);
  const iron = M.col("#22222a", 0.5, 0.4);
  b.box(M.col("#8a8478", 0.8), [0, 0.02, 0], [1.1, 0.04, 1.1]);
  b.cyl(iron, [0, 0.6, 0], 0.27, 0.32, 0.8, 16);
  b.cyl(iron, [0, 1.05, 0], 0.2, 0.27, 0.12, 16);
  b.cyl(iron, [0, 0.14, 0], 0.32, 0.25, 0.1, 16);
  for (const a of [0.8, 2.4, 4, 5.5]) b.tube(iron, [Math.cos(a) * 0.24, 0.1, Math.sin(a) * 0.24], [Math.cos(a) * 0.33, 0, Math.sin(a) * 0.33], 0.022);
  b.cyl(iron, [0, 2.1, 0], 0.075, 0.075, 2, 10);
  b.cyl(iron, [0.75, 3.1, 0], 0.075, 0.075, 1.6, 10, [0, 0, Math.PI / 2]);
  b.rbox(M.glow("#ff8a30", 1.9), [-0.29, 0.55, 0], [0.02, 0.2, 0.2], 0.01);
  b.cyl(M.col("#b86a3a", 0.3, 0.7), [0, 1.2, 0], 0.09, 0.12, 0.2, 12);
  b.cyl(M.steel(), [0.6, 0.17, 0.45], 0.16, 0.12, 0.3, 12);
  b.pop();
  for (const [x, z] of [
    [-0.3, bz + 1.35],
    [-3.6, bz + 1.35],
    [-4.6, 1],
  ]) {
    b.cyl(br, [x, 0.09, z], 0.1, 0.14, 0.18, 14);
    b.cyl(br, [x, 0.19, z], 0.14, 0.1, 0.03, 14);
  }
  b.box(M.fabric("#6a1c20"), [0, 0.006, 3.9], [2.2, 0.012, 3]).flat(M.fabric("#6a1c20"));
  for (const x of [-1, 1]) b.box(M.fabric("#d9b25a"), [x, 0.014, 3.9], [0.06, 0.004, 3]);
  barrel(b, [-W / 2 + 0.5, 0, -2.9], 0.9);
  barrel(b, [-W / 2 + 0.55, 0, -3.75], 0.9);
  b.cyl(M.col("#b86a3a", 0.3, 0.6), [-W / 2 + 0.5, 0.98, -2.9], 0.12, 0.1, 0.14, 12);
  plant(b, [W / 2 - 0.5, 0, D / 2 - 0.6], 1.4);
  plant(b, [-W / 2 + 0.5, 0, D / 2 - 0.6], 1.3);
  b.push([bx + bl / 2 + 0.02, 1.12, bz - 0.55]);
  const cu = M.col("#b86a3a", 0.28, 0.75);
  b.cyl(cu, [0, 0.3, 0], 0.16, 0.16, 0.5, 18);
  b.sph(cu, [0, 0.56, 0], [0.33, 0.2, 0.33]);
  b.sph(br, [0, 0.68, 0], 0.04);
  b.cyl(br, [0, 0.03, 0], 0.19, 0.2, 0.06, 18);
  b.tube(br, [0.15, 0.14, 0], [0.26, 0.12, 0], 0.014);
  b.tube(br, [0.26, 0.15, 0], [0.26, 0.07, 0], 0.012);
  b.rbox(WL(), [0, 0.09, 0.42], [0.18, 0.18, 0.18], 0.01);
  b.cyl(br, [0, 0.22, 0.42], 0.07, 0.09, 0.08, 12);
  b.tube(M.iron(), [0, 0.27, 0.42], [0.14, 0.3, 0.42], 0.01);
  b.sph(wd, [0.14, 0.33, 0.42], 0.03);
  for (let i = 0; i < 5; i++) {
    b.cyl(M.col("#f2ead6", 0.5), [-0.02 + (i % 2) * 0.1, 0.04 + Math.floor(i / 2) * 0.075, -0.36], 0.045, 0.035, 0.07, 10);
  }
  b.pop();
  sack(b, [bx + bl / 2 + 0.75, 0, zb + 0.6], 0.3, 1, "#c8a878");
  sack(b, [bx + bl / 2 + 1.25, 0, zb + 0.55], 1.4, 0.9, "#b8986a");
  b.plane(M.decal(sgn([["COFFEE", 1, "#3a1c12", SERIF]], { w: 256, h: 80, alpha: true })), [bx + bl / 2 + 0.75, 0.42, zb + 0.87], 0.36, 0.11);
  frame(
    b,
    [0.95, 1.9, zb + 0.03],
    0,
    0.95,
    1.25,
    chalkTex("GOLDEN SPUR", [
      ["Coffee", "5¢"],
      ["Whiskey", "10¢"],
      ["Beer", "5¢"],
      ["Steak", "25¢"],
      ["Bath", "25¢"],
      ["Room", "$1"],
    ]),
    wd,
  );
  b.push([3.35, 1.75, zb + 0.03]);
  b.rbox(wd, [0, 0, 0.01], [0.95, 0.9, 0.03], 0.01);
  b.plane(
    M.flat(
      sgn(
        [
          ["CHECK", 0.9, "#f2d58a", SERIF],
          ["YOUR GUNS", 0.9, "#f2d58a", SERIF],
        ],
        { w: 400, h: 200, bg: "#3a1c12", border: "#c8703a" },
      ),
    ),
    [0, 0.24, 0.03],
    0.82,
    0.36,
  );
  for (let i = 0; i < 3; i++) {
    const x = -0.3 + i * 0.3;
    b.cyl(br, [x, -0.02, 0.06], 0.014, 0.014, 0.08, 6, [Math.PI / 2, 0, 0]);
    b.rbox(M.leather("#4a2a16"), [x, -0.2, 0.06], [0.06, 0.34, 0.03], 0.012);
    b.rbox(M.leather("#3a2012"), [x + 0.03, -0.3, 0.085], [0.09, 0.2, 0.04], 0.015, [0, 0, 0.2]);
    b.cyl(M.col("#2a2a30", 0.4, 0.6), [x + 0.035, -0.17, 0.1], 0.016, 0.016, 0.06, 8);
  }
  b.pop();
  b.push([-W / 2 + 0.06, 1.75, 4.8], Math.PI / 2);
  b.rbox(wd, [0, 0, 0.02], [1.5, 0.12, 0.04], 0.01);
  for (let i = 0; i < 5; i++) {
    const x = -0.6 + i * 0.3;
    b.tube(br, [x, 0, 0.03], [x, 0.03, 0.14], 0.012);
    if (i === 0 || i === 3) {
      b.sph(M.fabric(i ? "#3a2a1a" : "#c8a878"), [x, 0.06, 0.16], [0.28, 0.14, 0.26]);
      b.cyl(M.fabric(i ? "#3a2a1a" : "#c8a878"), [x, 0.02, 0.16], 0.24, 0.24, 0.015, 16);
    }
    if (i === 1) b.rbox(M.fabric("#5a3a22"), [x, -0.42, 0.1], [0.34, 0.82, 0.08], 0.04);
    if (i === 4) b.rbox(M.leather("#4a2a16"), [x, -0.25, 0.08], [0.07, 0.5, 0.03], 0.012);
  }
  b.pop();
  b.push([-W / 2 + 0.3, 0, 4.75], Math.PI / 2);
  b.rbox(wl, [0, 0.45, 0], [1.7, 0.06, 0.36], 0.012);
  for (const x of [-0.75, 0.75]) b.box(wd, [x, 0.22, 0], [0.06, 0.44, 0.32]);
  b.box(wd, [0, 0.2, 0], [1.5, 0.05, 0.05]);
  b.pop();
  for (let i = 0; i < 2; i++) b.plane(M.flat(wantedTex(i + 1)), [-W / 2 + 0.03, 2.55, 4.45 + i * 0.52], 0.42, 0.56, [0, Math.PI / 2, (i ? -1 : 1) * 0.05]);
  b.push([W / 2 - 0.55, 0, 4.9]);
  for (let l = 0; l < 4; l++)
    for (let i = 0; i < 5 - (l > 2 ? 1 : 0); i++)
      b.cyl(M.wood("#7a5230", "pine"), [-0.1 + (l % 2) * 0.04, 0.08 + l * 0.15, -0.3 + i * 0.16 + (l % 2) * 0.07], 0.075, 0.075, 0.5, 8, [0, 0, Math.PI / 2]);
  b.pop();
  b.push([2.9, 0, 4.9]);
  b.rbox(wl, [0, 0.9, 0], [1.3, 0.07, 0.07], 0.02);
  for (const x of [-0.6, 0.6]) {
    b.box(wd, [x, 0.45, 0], [0.07, 0.9, 0.07]);
    b.box(wd, [x, 0.03, 0], [0.07, 0.06, 0.5]);
  }
  b.sph(M.leather("#6a3a1e"), [0, 1.02, 0], [0.56, 0.2, 0.42]);
  b.sph(M.leather("#4a2a16"), [-0.2, 1.1, 0], [0.16, 0.18, 0.2]);
  b.sph(M.leather("#4a2a16"), [0.24, 1.06, 0], [0.12, 0.16, 0.3]);
  for (const s of [-1, 1]) {
    b.rbox(M.leather("#5a321a"), [0, 0.72, s * 0.2], [0.3, 0.44, 0.02], 0.02);
    b.cyl(M.steel(), [0, 0.46, s * 0.21], 0.06, 0.06, 0.02, 10, [Math.PI / 2, 0, 0]);
  }
  b.rbox(M.fabric("#8a1c22"), [0, 0.92, 0], [0.7, 0.02, 0.5], 0.01);
  b.pop();
  b.push([W / 2 - 0.04, 2.35, 5], -Math.PI / 2);
  b.cyl(wd, [0, 0, 0.03], 0.5, 0.5, 0.05, 28, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283,
      a2 = a + 0.26;
    b.plane(M.col(["#c8202e", "#f2efe4", "#1c1c22", "#e9b64a"][i % 4], 0.6), [Math.cos(a2) * 0.3, Math.sin(a2) * 0.3, 0.058], 0.14, 0.3, [
      0,
      0,
      a2 - Math.PI / 2,
    ]);
    b.cyl(br, [Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.07], 0.012, 0.012, 0.04, 6, [Math.PI / 2, 0, 0]);
  }
  b.cyl(br, [0, 0, 0.07], 0.06, 0.06, 0.04, 12, [Math.PI / 2, 0, 0]);
  b.box(M.col("#c8202e", 0.5), [0, 0.56, 0.07], [0.05, 0.14, 0.02]);
  b.pop();
  for (const [x, z] of [
    [1.9, 5.15],
    [2.45, 5.2],
  ]) {
    b.rbox(wl, [x, 0.17, z], [0.46, 0.34, 0.34], 0.01);
    for (let i = 0; i < 6; i++) goods.bottle(b, [x - 0.14 + (i % 3) * 0.14, 0.34, z - 0.07 + Math.floor(i / 3) * 0.14], "#5a3a1e", 0.22);
  }
  barrel(b, [-W / 2 + 0.55, 0.92, -3.3], 0.8);
  b.tube(br, [-W / 2 + 0.9, 0.35, -2.9], [-W / 2 + 1.02, 0.33, -2.9], 0.014);
  b.tube(wl, [-W / 2 + 0.14, 0, -2.2], [-W / 2 + 0.1, 1.5, -2.25], 0.016);
  b.rbox(M.col("#c8a04a", 0.9), [-W / 2 + 0.14, 0.14, -2.2], [0.08, 0.28, 0.3], 0.02);
  for (let i = 0; i < 4; i++) {
    const z = z0 - 0.6 - i * 0.95,
      y = 1.75 + ((z0 - z) / run) * rise;
    frame(
      b,
      [W / 2 - 0.03, y, z],
      -Math.PI / 2,
      0.42,
      0.52,
      once("port" + i, () => {
        const [c, g] = cv(128, 160);
        g.fillStyle = ["#c8b08a", "#b8a078", "#d0b890", "#bfa67e"][i];
        g.fillRect(0, 0, 128, 160);
        g.fillStyle = "#3a2a1e";
        g.beginPath();
        g.ellipse(64, 150, 46, 50, 0, 0, 7);
        g.fill();
        g.fillStyle = "#f2e6d0";
        g.beginPath();
        g.arc(64, 70, 30, 0, 7);
        g.fill();
        g.fillStyle = "#2a1a12";
        if (i % 2) {
          g.fillRect(28, 40, 72, 9);
          g.fillRect(42, 18, 44, 26);
        } else g.fillRect(44, 86, 40, 7);
        g.beginPath();
        g.arc(54, 68, 3.5, 0, 7);
        g.arc(74, 68, 3.5, 0, 7);
        g.fill();
        return ctex(c);
      }),
      i % 2 ? br : wd,
    );
  }
  for (const x of [-4.95, -1.2, 1, 3.35]) {
    b.tube(M.iron(), [x, 2.15, zf + 0.02], [x, 2.15, zf + 0.22], 0.012);
    b.tube(M.iron(), [x, 2.15, zf + 0.22], [x, 2, zf + 0.22], 0.008);
    b.cyl(M.iron(), [x, 1.98, zf + 0.22], 0.05, 0.06, 0.03, 10);
    b.cyl(M.glassCase(), [x, 1.88, zf + 0.22], 0.05, 0.05, 0.17, 10);
    b.sph(M.glow("#ffd080", 2.2), [x, 1.87, zf + 0.22], [0.04, 0.07, 0.04]);
    b.cyl(M.iron(), [x, 1.78, zf + 0.22], 0.06, 0.05, 0.03, 10);
  }
  b.push([-4.3, BY, zb + 1]);
  b.cyl(wl, [0, 0.62, 0], 0.32, 0.32, 0.04, 18);
  b.cyl(wd, [0, 0.31, 0], 0.04, 0.06, 0.62, 8);
  b.cyl(wd, [0, 0.02, 0], 0.2, 0.22, 0.04, 12);
  goods.bottle(b, [0.05, 0.64, 0], "#5a3a1e", 0.26);
  b.cyl(M.glassCase(), [-0.12, 0.69, 0.08], 0.035, 0.03, 0.1, 8);
  b.pop();
  bentChair(b, [-4.3, BY, zb + 0.4], 0, wd, M.leather("#7a2a22"));
  bentChair(b, [-3.6, BY, zb + 1.05], -Math.PI / 2 - 0.3, wd, M.leather("#7a2a22"));
  b.rbox(M.leather("#5a321a"), [1.9, BY + 0.24, zb + 0.5], [0.9, 0.48, 0.5], 0.03);
  for (const x of [1.6, 2.2]) b.box(br, [x, BY + 0.24, zb + 0.5], [0.05, 0.5, 0.52]);
  plant(b, [3.1, BY, zb + 0.5], 1.1);
  b.box(M.fabric("#2f4a3c"), [-W / 2 + 1.25, 0.006, 1.9], [1.9, 0.012, 2.4]).flat(M.fabric("#2f4a3c"));
  for (const z of [0.78, 3.02]) b.box(M.fabric("#d9b25a"), [-W / 2 + 1.25, 0.014, z], [1.9, 0.004, 0.05]);
  b.plane(
    M.flat(
      sgn(
        [
          ["DON'T SHOOT", 0.8, "#3a1c12", SERIF],
          ["THE PIANIST", 0.8, "#3a1c12", SERIF],
        ],
        { w: 400, h: 180, bg: "#e2cf9c", border: "#3a1c12" },
      ),
    ),
    [-W / 2 + 0.03, 1.95, 3],
    0.8,
    0.36,
    [0, Math.PI / 2, 0],
  );
  for (let i = 0; i < 14; i++)
    b.plane(M.col("#8a6238", 0.95), [-4 + r() * 8, 0.004, -2.2 + r() * 7], 0.5 + r() * 0.7, 0.3 + r() * 0.4, [-Math.PI / 2, 0, r() * 3]).flat(
      M.col("#8a6238", 0.95),
    );
  b.plane(M.flat(cardTex(3)), [0.3, 0.008, 1.3], 0.07, 0.1, [-Math.PI / 2, 0, 0.7]);
  {
    b.push([0, 3.75, D / 2 - 0.04], Math.PI);
    b.geo(wd, new THREE.CylinderGeometry(0.5, 0.5, 0.06, 32), [0, 0, 0.04], [1.3, 1, 0.8], [Math.PI / 2, 0, 0]);
    b.geo(M.brass(), new THREE.TorusGeometry(0.5, 0.02, 6, 40), [0, 0, 0.075], [1.3, 0.8, 1]);
    b.geo(M.brass(), new THREE.TorusGeometry(0.17, 0.035, 8, 20, Math.PI * 1.4), [0, 0.06, 0.09], [1, 1, 1], [0, 0, -Math.PI * 0.2 + Math.PI]);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      b.box(M.brass(), [Math.cos(a) * 0.07, -0.14 + Math.sin(a) * 0.07, 0.095], [0.12, 0.025, 0.02], [0, 0, a]);
    }
    b.cyl(M.brass(), [0, -0.14, 0.1], 0.03, 0.03, 0.03, 12, [Math.PI / 2, 0, 0]);
    for (const s2 of [-1, 1]) {
      b.push([0, -0.02, 0.06], 0);
      b.box(M.col("#2a2a30", 0.4, 0.6), [0, 0, 0], [1.9, 0.035, 0.035], [0, 0, s2 * 0.42]);
      b.box(WL(), [s2 * 0.62, s2 * 0.27, 0.005], [0.55, 0.09, 0.05], [0, 0, s2 * 0.42]);
      b.pop();
    }
    b.plane(M.flat(sgn([["GOLDEN SPUR", 1, "#f2d58a", SERIF]], { w: 512, h: 96, bg: "#3a1c12", border: "#c8a040" })), [0, -0.5, 0.06], 0.9, 0.17);
    b.pop();
  }
  for (const x of [-3.3, 3.3]) {
    sconce(b, [x, 3.5, D / 2 - 0.02], Math.PI);
    b.push([x * 0.55, 3.6, D / 2 - 0.03], Math.PI);
    b.rbox(M.brass(), [0, 0, 0.03], [1.12, 0.84, 0.06], 0.02);
    b.rbox(M.wood("#3a2416", "walnut", 0.5), [0, 0, 0.05], [1, 0.72, 0.04], 0.01);
    b.plane(M.flat(paintingTex(x < 0 ? 0 : 1)), [0, 0, 0.072], 0.9, 0.62);
    b.pop();
  }
  b.push([0, 4.55, D / 2 - 0.05], Math.PI);
  b.tube(M.col("#2a2a30", 0.4, 0.6), [-0.75, 0, 0.04], [0.5, 0, 0.04], 0.018);
  b.rbox(wl, [0.72, -0.04, 0.04], [0.5, 0.11, 0.04], 0.02, [0, 0, -0.12]);
  b.rbox(wl, [-0.1, -0.03, 0.04], [0.5, 0.05, 0.035], 0.01);
  for (const x of [-0.5, 0.6]) b.cyl(br, [x, -0.06, 0.03], 0.012, 0.012, 0.08, 6, [Math.PI / 2, 0, 0]);
  b.pop();
  wheel(b, [-1, 4, 1], H, true);
  wheel(b, [1.5, 4, 3.6], H, true);
  for (const x of [-3.4, 0, 3.4]) b.rbox(wd, [x, H - 0.28, 0], [0.2, 0.22, D], 0.02);
  b.plane(M.flat(sgn([["GOLDEN SPUR", 1, "#f2d58a", SERIF]], { w: 768, h: 120, bg: "#3a1c12", border: "#c8703a" })), [-1, BY - 0.22, zf + 0.012], 2.3, 0.27);
}
var westStreetTex = (night) =>
  once("weststreet" + night, () => {
    const W = 2048,
      H = 1024,
      [c, g] = cv(W, H),
      r = rnd(7),
      hz = H * 0.56;
    const sk = g.createLinearGradient(0, 0, 0, hz);
    if (night) {
      sk.addColorStop(0, "#0c1636");
      sk.addColorStop(1, "#2c3c70");
    } else {
      sk.addColorStop(0, "#8fbce6");
      sk.addColorStop(1, "#efdcb8");
    }
    g.fillStyle = sk;
    g.fillRect(0, 0, W, hz);
    if (night) {
      g.fillStyle = "#f4f0d8";
      for (let i = 0; i < 160; i++) g.fillRect(r() * W, r() * hz * 0.8, 2, 2);
      g.beginPath();
      g.arc(W * 0.78, H * 0.14, 34, 0, 7);
      g.fill();
    }
    g.fillStyle = night ? "#3a3050" : "#c98a5c";
    g.beginPath();
    g.moveTo(0, hz);
    for (let x2 = 0; x2 <= W; x2 += 64) g.lineTo(x2, hz - 60 - Math.abs(Math.sin(x2 * 0.004 + 1)) * 110 - (x2 > 1200 && x2 < 1500 ? 70 : 0));
    g.lineTo(W, hz);
    g.fill();
    const road = g.createLinearGradient(0, hz, 0, H);
    road.addColorStop(0, night ? "#4a4258" : "#cfa978");
    road.addColorStop(1, night ? "#2e2a3a" : "#b48a5a");
    g.fillStyle = road;
    g.fillRect(0, hz, W, H - hz);
    g.strokeStyle = night ? "rgba(20,16,30,0.35)" : "rgba(120,80,40,0.35)";
    g.lineWidth = 6;
    for (const x2 of [700, 900, 1150, 1350]) {
      g.beginPath();
      g.moveTo(x2, hz + 40);
      g.lineTo(x2 + (x2 - 1024) * 1.6, H);
      g.stroke();
    }
    const B = [
      ["LIVERY", "#7a4a2a", 230],
      ["GENERAL STORE", "#5a7a9a", 330],
      ["BANK", "#c8b48a", 220],
      ["HOTEL", "#a8503a", 300],
      ["BARBER", "#e2d2a8", 200],
      ["ASSAY OFFICE", "#6a5a3a", 300],
      ["STAGE CO.", "#8a6a4a", 260],
    ];
    let x = 20;
    for (const [name, col, w] of B) {
      const top = hz - 250 - r() * 90,
        base = hz + 24;
      g.fillStyle = night ? "#2a2236" : col;
      g.fillRect(x, top, w, base - top);
      g.fillStyle = "rgba(0,0,0,0.12)";
      for (let yy = top; yy < base; yy += 14) g.fillRect(x, yy, w, 2);
      g.fillStyle = night ? "#1c1626" : "#3a2416";
      g.fillRect(x - 6, top - 10, w + 12, 12);
      g.fillStyle = night ? "#e8d8a8" : "#3a2416";
      g.font = `bold ${Math.round((w / name.length) * 1.25)}px Georgia, serif`;
      g.textAlign = "center";
      g.fillText(name, x + w / 2, top + 50);
      for (let k = 0; k < 2; k++) {
        const wx = x + w * (0.18 + k * 0.48),
          wy = top + 85;
        g.fillStyle = night ? (r() < 0.6 ? "#ffcf70" : "#141020") : "#2a3a4a";
        g.fillRect(wx, wy, w * 0.28, 70);
        g.fillStyle = night ? "#1c1626" : "#f2e6c8";
        g.fillRect(wx + w * 0.14 - 2, wy, 4, 70);
      }
      g.fillStyle = night ? "#100c18" : "#3a2416";
      g.fillRect(x + w * 0.4, base - 110, w * 0.2, 110);
      g.fillStyle = night ? "#241c2c" : "#8a6038";
      g.fillRect(x - 6, base - 132, w + 12, 10);
      for (let px = x; px <= x + w; px += w / 3) g.fillRect(px, base - 132, 8, 132);
      x += w + 26 + r() * 30;
    }
    return ctex(c);
  });
var mesaTex = (night) =>
  once("mesa" + night, () => {
    const W = 2048,
      H = 1024,
      [c, g] = cv(W, H),
      r = rnd(5),
      hz = H * 0.62;
    const sk = g.createLinearGradient(0, 0, 0, hz);
    if (night) {
      sk.addColorStop(0, "#0c1636");
      sk.addColorStop(1, "#2c3c70");
    } else {
      sk.addColorStop(0, "#86b6e2");
      sk.addColorStop(1, "#f0dcb4");
    }
    g.fillStyle = sk;
    g.fillRect(0, 0, W, H);
    if (night) {
      g.fillStyle = "#f4f0d8";
      for (let i = 0; i < 200; i++) g.fillRect(r() * W, r() * hz * 0.8, 2, 2);
      g.beginPath();
      g.arc(W * 0.7, H * 0.16, 30, 0, 7);
      g.fill();
    } else {
      g.fillStyle = "rgba(255,255,255,0.7)";
      for (let i = 0; i < 7; i++) {
        const x = r() * W,
          y = 60 + r() * 220;
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.ellipse(x + k * 34, y + (k % 2) * 8, 54, 18, 0, 0, 7);
          g.fill();
        }
      }
    }
    for (const [base, amp, col, ncol] of [
      [hz, 150, "#d49a6a", "#3a3050"],
      [hz + 40, 90, "#b8704a", "#2a2440"],
    ]) {
      g.fillStyle = night ? ncol : col;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 16) {
        const t = x / W;
        g.lineTo(x, base - ((t * 4 + base * 0.001) % 1 < 0.4 ? amp : amp * 0.2));
      }
      g.lineTo(W, H);
      g.fill();
    }
    g.fillStyle = night ? "#2e2a3a" : "#c8a274";
    g.fillRect(0, hz + 40, W, H);
    return ctex(c);
  });
function westBuilding(b, x, zf, w, h, col, name, night, seed) {
  const r = rnd(seed),
    wall = M.tex(boardTex(col, false, 8), 1),
    trim = M.paint(r() < 0.5 ? "#f2e6c8" : "#3a2416"),
    wd = M.wood("#6a4426", "pine", 0.8),
    pr = h + 0.9 + r() * 0.8;
  b.push([x, 0, zf], Math.PI);
  b.box(wall, [0, h / 2, -3], [w, h, 6]);
  b.box(wall, [0, pr / 2, -0.06], [w, pr, 0.12]);
  b.rbox(trim, [0, pr + 0.06, 0.02], [w + 0.2, 0.14, 0.2], 0.02);
  for (const sx of [-1, 1]) b.box(trim, [sx * (w / 2 - 0.06), pr / 2, 0.02], [0.12, pr, 0.08]);
  b.plane(
    M.flat(signTex([[name, 1, "#3a2416", SERIF]], { w: 1024, h: 180, bg: "#efe2c0", border: "#3a2416" })),
    [0, h + 0.35, 0.02],
    Math.min(w - 0.6, name.length * 0.42),
    0.6,
  );
  const win = night ? M.emis(winTex(true, seed), 1) : M.flat(winTex(false, seed));
  for (const sx of [-1, 1]) {
    b.plane(win, [sx * w * 0.27, 1.55, 0.01], w * 0.3, 1.5);
    b.rbox(trim, [sx * w * 0.27, 0.78, 0.03], [w * 0.3 + 0.16, 0.08, 0.08], 0.01);
    b.rbox(trim, [sx * w * 0.27, 2.34, 0.03], [w * 0.3 + 0.16, 0.08, 0.08], 0.01);
    b.box(trim, [sx * w * 0.27, 1.55, 0.03], [0.05, 1.5, 0.05]);
  }
  b.box(M.wood("#4a2a18", "walnut", 0.8), [0, 1.15, 0.01], [1, 2.3, 0.05]);
  b.box(trim, [0, 2.36, 0.03], [1.2, 0.1, 0.08]);
  if (h > 4.5)
    for (const sx of [-1, 1]) {
      b.plane(win, [sx * w * 0.25, 4, 0.01], 0.8, 1.1);
      b.rbox(trim, [sx * w * 0.25, 4, 0.025], [0.95, 1.25, 0.03], 0.01);
    }
  for (let z = 0; z < 2.2; z += 0.16) b.box(wd, [0, 0.12, z + 0.08], [w, 0.04, 0.15]);
  b.box(wd, [0, 0.06, 2.18], [w, 0.12, 0.06]);
  for (const sx of [-0.48, -0.16, 0.16, 0.48]) b.box(wd, [sx * w, 1.45, 2.05], [0.12, 2.7, 0.12]);
  b.box(wd, [0, 2.82, 2.05], [w, 0.14, 0.16]);
  b.box(M.wood("#5a3a22", "pine", 0.8), [0, 3, 1.05], [w + 0.1, 0.05, 2.3], [-0.12, 0, 0]);
  if (r() < 0.7) barrel(b, [-w * 0.4, 0.14, 0.5], 0.85);
  if (r() < 0.6) {
    b.box(wd, [w * 0.38, 0.38, 0.35], [1.2, 0.05, 0.35]);
    for (const sx of [-0.5, 0.5]) b.box(wd, [w * 0.38 + sx, 0.26, 0.35], [0.05, 0.26, 0.3]);
  }
  if (r() < 0.5) for (let k = 0; k < 2; k++) b.rbox(M.wood("#a87a48", "pine", 0.8), [w * 0.3 - k * 0.5, 0.36 + k * 0, 1.2], [0.45, 0.45, 0.45], 0.01);
  b.pop();
}
var winTex = (night, k) =>
  once("wwin" + night + (k % 3), () => {
    const [c, g] = cv(128, 128);
    g.fillStyle = night ? "#ffc870" : "#2a3442";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = night ? "#ffe2a8" : "#3a4a5a";
    g.fillRect(8, 8, 52, 52);
    g.fillRect(68, 8, 52, 52);
    g.fillStyle = night ? "#c88a40" : "#1c2430";
    for (let i = 0; i < 6; i++) g.fillRect(10 + i * 19, 84 + (i % 2) * 6, 12, 36 - (i % 2) * 6);
    g.fillStyle = night ? "rgba(120,60,20,0.5)" : "rgba(200,220,240,0.35)";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(60, 0);
    g.lineTo(0, 70);
    g.fill();
    return ctex(c);
  });
function salOutside(b, S, night) {
  void westStreetTex;
  const zi = S.D / 2 + WALL_T,
    W = S.W,
    wd = WD(),
    pl = M.wood("#8a6038", "pine", 0.8);
  for (let z = zi; z < zi + 2; z += 0.16) b.box(pl, [0, -0.02, z + 0.08], [W + 2, 0.04, 0.15]);
  b.box(M.col(night ? "#3a3448" : "#c8a274", 0.95), [0, -0.12, zi + 12], [W + 60, 0.1, 22]);
  for (let i = 0; i < 26; i++) {
    const r = rnd(i + 3);
    b.plane(M.col(night ? "#2e2a3a" : "#b48a5a", 0.95), [(r() - 0.5) * 30, -0.06, zi + 3 + r() * 9], 0.5 + r() * 1.5, 0.2 + r() * 0.6, [
      -Math.PI / 2,
      0,
      r() * 3,
    ]);
  }
  for (const x2 of [-4.6, -2, 2, 4.6]) {
    b.box(wd, [x2, 1.55, zi + 1.85], [0.14, 3.1, 0.14]);
  }
  b.box(wd, [0, 3.12, zi + 1.85], [W + 1, 0.16, 0.18]);
  for (let x2 = -W / 2 - 0.5; x2 < W / 2 + 0.5; x2 += 0.5) b.box(wd, [x2, 3.3, zi + 0.95], [0.08, 0.1, 1.9], [0.12, 0, 0]);
  b.box(M.wood("#6a4426", "pine", 0.8), [0, 3.38, zi + 0.95], [W + 1, 0.03, 1.95], [0.12, 0, 0]);
  for (const x2 of [-3.6, -1.6, 1.6, 3.6]) b.box(wd, [x2, 0.45, zi + 2.55], [0.1, 0.9, 0.1]);
  for (const s of [-1, 1]) b.box(wd, [s * 2.6, 0.88, zi + 2.55], [2.1, 0.08, 0.08]);
  b.cyl(M.wood("#7a5030", "pine", 0.8), [3, 0.4, zi + 3.4], 0.45, 0.45, 0.8, 16, [0, 0, Math.PI / 2]);
  const zf = zi + 12,
    ROW = [
      [6, 4.2, "#7a4a2a", "LIVERY"],
      [7, 6.2, "#5a7a9a", "GENERAL STORE"],
      [5, 4.6, "#c8b48a", "BANK"],
      [6.5, 6.6, "#a8503a", "HOTEL"],
      [4.5, 4, "#e2d2a8", "BARBER"],
      [6, 4.6, "#6a5a3a", "ASSAY OFFICE"],
    ];
  const tot = ROW.reduce((a, c) => a + c[0] + 0.5, 0);
  let x = -tot / 2 - 2;
  ROW.forEach(([w, h, col, name], i) => {
    westBuilding(b, x + w / 2, zf, w, h, col, name, night, 11 + i * 7);
    x += w + 0.5;
  });
  b.geo(M.wood("#5a3a22", "pine", 0.8), new THREE.TorusGeometry(0.55, 0.04, 6, 20), [-5.6, 0.55, zi + 4.6], [1, 1, 1], [0, Math.PI / 2, 0]);
  b.plane(M.basic(mesaTex(night), night ? 0.85 : 1), [0, 9, zi + 60], 180, 90, [0, Math.PI, 0]);
}
var SAL_DOOR = { x0: -1, x1: 1, y0: 0, y1: 2.95 };
var SAL_WIN = [-4.05, -2.35, 2.35, 4.05].map((x) => ({ x0: x - 0.62, x1: x + 0.62, y0: 0.85, y1: 2.85 }));
function drapes(b, S, h) {
  const zi = S.D / 2,
    red = M.fabric("#6e141a"),
    gold = M.col("#d9b25a", 0.5, 0.4),
    top = h.y1 + 0.3,
    tie = h.y0 + 0.62;
  b.tube(M.brass(), [h.x0 - 0.36, top, zi - 0.14], [h.x1 + 0.36, top, zi - 0.14], 0.016);
  for (const x of [h.x0 - 0.38, h.x1 + 0.38]) {
    b.sph(M.brass(), [x, top, zi - 0.14], 0.04);
    b.cyl(M.brass(), [x, top - 0.06, zi - 0.06], 0.012, 0.012, 0.16, 8, [Math.PI / 2, 0, 0]);
  }
  for (const s of [-1, 1]) {
    const xe = s < 0 ? h.x0 - 0.12 : h.x1 + 0.12;
    b.geo(red, clothGeo(0.26, top - tie, 3, 0.045, 0.1), [xe, top, zi - 0.15], [1, 1, 1], [0, 0, -s * 0.06]);
    b.geo(red, clothGeo(0.24, tie - 0.04, 3, 0.05, 0.6), [xe + s * 0.03, tie, zi - 0.15], [1, 1, 1], [0, 0, s * 0.05]);
    b.geo(gold, new THREE.TorusGeometry(0.1, 0.018, 6, 16), [xe, tie, zi - 0.15], [1, 0.6, 1], [Math.PI / 2, 0, 0]);
    b.sph(gold, [xe + s * 0.08, tie - 0.12, zi - 0.13], [0.025, 0.07, 0.025]);
    b.cyl(M.brass(), [xe + s * 0.06, tie, zi - 0.05], 0.025, 0.025, 0.1, 10, [Math.PI / 2, 0, 0]);
  }
}
function salFront(b, S, night, backdrop) {
  const zi = S.D / 2,
    wd = WD(),
    wl = WL(),
    wm = WM(),
    br = M.brass(),
    cream = M.paint("#efe2c0");
  buildFront(b, S, [SAL_DOOR, ...SAL_WIN]);
  if (backdrop) salOutside(b, S, night);
  SAL_WIN.forEach((h, i) => {
    sashWindow(b, S, h, cream, 2, 1, { casing: wd, meet: 0.5 });
    curtains(b, S, h, "#f2e8cc", "#7a1820", 0.72);
    drapes(b, S, h);
    const cx = (h.x0 + h.x1) / 2;
    if (i === 1 || i === 2)
      glassLetters(
        b,
        S,
        cx,
        2.05,
        1.1,
        [
          [i === 1 ? "GOLDEN" : "SPUR", 1, "#f2c75a"],
          [i === 1 ? "whiskey" : "coffee", 0.5, "#f2e6c8"],
        ],
        SERIF,
      );
    if (i === 0 || i === 3) {
      b.cyl(br, [cx + 0.3, 0.88, zi - 0.08], 0.06, 0.07, 0.03, 14);
      b.sph(M.glassCase(), [cx + 0.3, 1, zi - 0.08], [0.06, 0.08, 0.06]);
      b.cyl(M.glassCase(), [cx + 0.3, 1.14, zi - 0.08], 0.03, 0.04, 0.16, 12);
      if (night) b.sph(M.glow("#ffd08a", 2.2), [cx + 0.3, 1, zi - 0.08], 0.025);
    } else {
      b.cyl(M.col("#3a5a2a", 0.2, 0.1), [cx - 0.3, 0.98, zi - 0.08], 0.035, 0.035, 0.2, 12);
      b.cyl(M.glassCase(), [cx - 0.18, 0.92, zi - 0.08], 0.03, 0.025, 0.08, 10);
    }
  });
  const d = SAL_DOOR;
  b.rbox(wd, [0, d.y1 + 0.09, zi - 0.03], [2.36, 0.18, 0.07], 0.01);
  b.rbox(wd, [0, d.y1 + 0.24, zi - 0.05], [2.5, 0.08, 0.1], 0.01);
  b.rbox(wd, [0, d.y1 + 0.4, zi - 0.04], [1.5, 0.22, 0.06], 0.02);
  b.plane(M.flat(sgn([["EST. 1879", 1, "#f2d58a", SERIF]], { w: 512, h: 90, bg: "#3a1c12" })), [0, d.y1 + 0.4, zi - 0.075], 1.3, 0.18, [0, Math.PI, 0]);
  for (const x of [d.x0 - 0.08, d.x1 + 0.08]) b.rbox(wd, [x, d.y1 / 2 + 0.06, zi - 0.03], [0.16, d.y1 + 0.12, 0.07], 0.01);
  b.box(wd, [0, 2.48, zi + 0.12], [2, 0.06, 0.1]);
  b.plane(M.glass(), [0, 2.72, zi + 0.12], 2, 0.42);
  glassLetters(b, S, 0, 2.72, 1.5, [["SALOON", 1, "#f2c75a"]], SERIF);
  b.box(wd, [0, 0.015, zi + 0.12], [2, 0.03, WALL_T + 0.1]);
  for (const s of [-1, 1]) {
    b.push([s * 1, 0, zi + WALL_T + 0.02], s * (Math.PI / 2 + 0.25));
    const x = -s * 0.5;
    b.rbox(WM(), [x, 1.2, 0], [0.98, 2.4, 0.06], 0.01);
    b.plane(M.glass(), [x, 1.75, 0.035], 0.66, 0.9);
    for (const k of [0, 1]) b.rbox(wd, [x, 0.55 + k * 0.45, 0.04], [0.7, 0.32, 0.02], 0.01);
    b.pop();
  }
  for (const [s, a] of [
    [-1, 0.16],
    [1, -0.09],
  ]) {
    b.push([s * 0.98, 0, zi + 0.12], -s * a);
    const x = -s * 0.485;
    b.rbox(wl, [x, 1, 0], [0.95, 1.1, 0.045], 0.015);
    for (let k = 0; k < 6; k++) b.box(wm, [x, 0.66 + k * 0.13, -0.026], [0.78, 0.085, 0.014], [0.35, 0, 0]);
    b.rbox(wm, [x, 1.5, -0.03], [0.95, 0.12, 0.02], 0.01);
    b.box(br, [x, 0.48, -0.03], [0.9, 0.05, 0.006]);
    for (const y of [0.65, 1.35]) b.box(br, [-s * 0.02, y, -0.03], [0.06, 0.12, 0.01]);
    b.pop();
  }
  b.push([0, 3.62, zi - 0.03]);
  b.geo(M.iron(), new THREE.TorusGeometry(0.12, 0.022, 6, 14, Math.PI * 1.35), [0, 0, 0], [1, 1, 1], [0, 0, -Math.PI * 0.175 + Math.PI]);
  b.pop();
  b.tube(M.iron(), [0.9, 3.2, zi - 0.03], [0.9, 3.2, zi - 0.45], 0.012);
  b.tube(M.iron(), [0.9, 3.2, zi - 0.45], [0.9, 3.05, zi - 0.45], 0.006);
  b.cyl(M.iron(), [0.9, 3.03, zi - 0.45], 0.05, 0.08, 0.06, 10);
  b.cyl(M.glassCase(), [0.9, 2.9, zi - 0.45], 0.075, 0.075, 0.2, 12);
  b.cyl(M.iron(), [0.9, 2.79, zi - 0.45], 0.08, 0.06, 0.03, 10);
  b.sph(M.glow("#ffcf80", night ? 2.6 : 1.6), [0.9, 2.9, zi - 0.45], [0.035, 0.05, 0.035]);
  b.push([-1.38, 0, zi - 0.32]);
  b.cyl(wd, [0, 0.04, 0], 0.22, 0.26, 0.08, 16);
  b.cyl(wd, [0, 0.95, 0], 0.03, 0.04, 1.8, 10);
  b.sph(wd, [0, 1.87, 0], 0.05);
  for (let k = 0; k < 6; k++) {
    const a = k * 1.047;
    b.tube(wd, [0, 1.7, 0], [Math.cos(a) * 0.2, 1.8, Math.sin(a) * 0.2], 0.012);
  }
  b.cyl(M.col("#6a4a2a", 0.8), [0.12, 1.83, 0.04], 0.13, 0.15, 0.03, 18);
  b.cyl(M.col("#6a4a2a", 0.8), [0.12, 1.88, 0.04], 0.075, 0.085, 0.1, 14);
  b.box(M.fabric("#7a6a4a"), [-0.14, 1.28, 0.02], [0.32, 0.9, 0.1], [0, 0, 0.12]);
  b.pop();
  b.push([1.42, 0, zi - 0.3]);
  b.cyl(wm, [0, 0.32, 0], 0.16, 0.16, 0.64, 14);
  [
    [M.iron(), -0.05, 0.08],
    [M.col("#2a2a30", 0.5), 0.04, -0.07],
    [wd, 0, 0.1],
  ].forEach(([c, a, e]) => b.tube(c, [a, 0.3, 0], [e, 1.05, 0.02], 0.012));
  b.pop();
  b.cyl(br, [1.75, 0.08, zi - 0.55], 0.12, 0.09, 0.16, 14);
  b.cyl(br, [1.75, 0.17, zi - 0.55], 0.06, 0.12, 0.03, 14);
  b.plane(
    M.flat(
      sgn(
        [
          ["NO SPURS", 0.8, "#f2d58a", SERIF],
          ["ON THE TABLES", 0.55, "#f2d58a", SERIF],
        ],
        { w: 420, h: 200, bg: "#3a1c12", border: "#c8703a" },
      ),
    ),
    [-1.38, 2.3, zi - 0.02],
    0.5,
    0.24,
    [0, Math.PI, 0],
  );
}
var SunIn = ({ S }) => {
  const t = React.useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-0.5, 0, S.D / 2 - 3.5);
    return o;
  }, [S.D]);
  return (
    <>
      <primitive object={t} />
      <spotLight
        position={[1.5, 4.2, S.D / 2 + 6]}
        target={t}
        angle={0.6}
        penumbra={0.35}
        intensity={55}
        distance={16}
        decay={1.2}
        color={"#ffd8a0"}
        castShadow
        shadow-bias={-6e-4}
        shadow-normalBias={0.02}
        shadow-radius={3}
        shadow-mapSize={[1024, 1024]}
      />
    </>
  );
};
var SalLights = ({ S, night }) => {
  const zb = -S.D / 2,
    k = night ? 1 : 0.75;
  return (
    <>
      <pointLight
        position={[-1, 3.7, 1]}
        intensity={46 * k}
        distance={10}
        decay={1.5}
        color={"#ffbe6a"}
        castShadow
        shadow-bias={-8e-4}
        shadow-normalBias={0.03}
        shadow-radius={7}
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[1.5, 3.7, 3.6]} intensity={40 * k} distance={10} decay={1.5} color={"#ffbe6a"} />
      <pointLight position={[-3.6, 2.35, zb + 1.6]} intensity={7 * k} distance={5} decay={1.5} color={"#ffc880"} />
      <pointLight position={[-0.4, 2.35, zb + 1.6]} intensity={7 * k} distance={5} decay={1.5} color={"#ffc880"} />
      <pointLight position={[-1, BY + 2, zb + 1.2]} intensity={12 * k} distance={7} decay={1.5} color={"#ffb870"} />
      <pointLight position={[2.6, 0.7, 1.2]} intensity={6} distance={3.5} decay={1.6} color={"#ff7a2a"} />
      <pointLight position={[-S.W / 2 + 1, 3, -0.6]} intensity={night ? 5 : 14} distance={6} decay={1.5} color={night ? "#8a9cf0" : "#cfe0ff"} />
      <pointLight position={[-S.W / 2 + 1, 3, 3.9]} intensity={night ? 5 : 14} distance={6} decay={1.5} color={night ? "#8a9cf0" : "#cfe0ff"} />
      <pointLight position={[S.W / 2 - 1.3, 2.6, -1]} intensity={9 * k} distance={5.5} decay={1.5} color={"#ffc880"} />
      <pointLight position={[S.W / 2 - 1, 3.6, 3.6]} intensity={night ? 4 : 10} distance={6} decay={1.5} color={night ? "#8a9cf0" : "#cfe0ff"} />
      {}
      <StreetSun from={[2.5, 12, S.D / 2 + 1.5]} to={[0, 3, S.D / 2 + 12.25]} night={night} k={1.1} />
      {!night && <SunIn S={S} />}
    </>
  );
};
var SALOON = { spec: salSpec, inside: salIn, outside: () => {}, inLights: SalLights, warm: 0.45, day: 0.3, car: { x: 6.4, col: "#5a3420" } };
export { SALOON };
