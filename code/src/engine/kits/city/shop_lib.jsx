import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three-stdlib";
import { layers, blotch, specks, R, shade, gray, pbr, envTex } from "../suburb/matlib";
import { cobbleLayers3, brickLayers3, slabLayers, asphaltLayers3 } from "./mat_lib";
import { woodGrain, paintTex, marbleTex, brushedTex, oakFloorTex, fabricTex, leatherTex, boxUV } from "../suburb/houseMats";
var ML = { cobbleLayers3, brickLayers3, slabLayers, asphaltLayers3 };
var FONT = '"Archivo Black", Impact, sans-serif';
var SERIF = 'Georgia, "Bitter", "Lora", "DejaVu Serif", serif';
var V = (x, y, z) => new THREE.Vector3(x, y, z);
var TC = {};
var once = (k, f) => (TC[k] ??= f());
var fin = (L, n) => {
  const p = pbr(L, n, 1, 1);
  p.map.userData.pbr = { n: p.normalMap, r: p.roughnessMap };
  return p.map;
};
var cv = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
};
var ctex = (c, wrapR = false) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (wrapR) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
var rnd = (s) => {
  s = (Math.abs(Math.round(s)) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};
var rr = (r, a, b) => a + (b - a) * r();
function paperTex(base, stripe, motif, kind = "stripe") {
  return once("pap" + base + stripe + motif + kind, () => {
    const S = 512,
      L = layers(S, S, 0.5, 0.85),
      { g, hg } = L,
      r = R(9);
    g.fillStyle = base;
    g.fillRect(0, 0, S, S);
    if (kind !== "flower")
      for (let x = 0; x < S; x += 64) {
        g.fillStyle = stripe;
        g.fillRect(x, 0, kind === "stripe" ? 26 : 6, S);
        g.fillRect(x + 32, 0, 3, S);
      }
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const px = x * 64 + (kind === "stripe" ? 48 : 32) + (y % 2) * (kind === "stripe" ? 0 : 32),
          py = y * 64 + 32;
        g.fillStyle = motif;
        if (kind === "flower") {
          for (let k = 0; k < 5; k++) {
            const a = k * 1.256;
            g.beginPath();
            g.arc(px + Math.cos(a) * 6, py + Math.sin(a) * 6, 5, 0, 7);
            g.fill();
          }
          g.fillStyle = stripe;
          g.beginPath();
          g.arc(px, py, 3.5, 0, 7);
          g.fill();
        } else if (kind === "damask") {
          g.beginPath();
          g.moveTo(px, py - 14);
          g.quadraticCurveTo(px + 11, py, px, py + 14);
          g.quadraticCurveTo(px - 11, py, px, py - 14);
          g.fill();
        } else {
          g.beginPath();
          g.arc(px, py, 3, 0, 7);
          g.fill();
        }
        hg.fillStyle = "rgba(255,255,255,0.25)";
        hg.beginPath();
        hg.arc(px, py, 8, 0, 7);
        hg.fill();
      }
    specks(L, 6e3, r, 1.3, (q) => `rgba(${q() > 0.5 ? "255,255,255" : "0,0,0"},0.03)`, 0.1);
    for (let i = 0; i < 6; i++) blotch(L, r() * S, r() * S, rr(r, 60, 140), "rgba(120,90,50,0.05)");
    return fin(L, 0.8);
  });
}
function cobbleTex() {
  return once("cob3", () => fin(ML.cobbleLayers3(1024, 8, 11), 3.6));
}
var brickTex = (base, mortar = "#cdbfa6") => once("brk3" + base + mortar, () => fin(ML.brickLayers3(base, mortar), 2.4));
var concTex = () => once("conc3", () => fin(ML.slabLayers(1024, 1, 9), 1.8));
function boardTex(c, vertical = false, n = 6) {
  return once("brd" + c + vertical + n, () => {
    const S = 512,
      L = layers(S, S, 0.5, 0.6),
      { g, hg } = L,
      r = R(seedC(c)),
      bw = S / n;
    for (let i = 0; i < n; i++) {
      const col = shade(c, (r() - 0.5) * 0.05),
        gr = vertical ? g.createLinearGradient(i * bw, 0, i * bw + bw, 0) : g.createLinearGradient(0, i * bw, 0, i * bw + bw);
      gr.addColorStop(0, shade(col, -0.08));
      gr.addColorStop(0.15, col);
      gr.addColorStop(0.9, shade(col, 0.03));
      gr.addColorStop(1, shade(col, -0.12));
      g.fillStyle = gr;
      if (vertical) g.fillRect(i * bw, 0, bw, S);
      else g.fillRect(0, i * bw, S, bw);
      hg.fillStyle = gray(0.2);
      if (vertical) hg.fillRect(i * bw, 0, 4, S);
      else hg.fillRect(0, i * bw, S, 4);
      for (let k = 0; k < 30; k++) {
        g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},0.035)`;
        if (vertical) g.fillRect(i * bw + r() * bw, r() * S, 1.5, rr(r, 30, 200));
        else g.fillRect(r() * S, i * bw + r() * bw, rr(r, 30, 200), 1.5);
      }
    }
    for (let i = 0; i < 8; i++) blotch(L, r() * S, r() * S, rr(r, 40, 100), `rgba(${r() > 0.5 ? "40,30,20" : "255,250,240"},0.06)`);
    return fin(L, 1.5);
  });
}
var seedC = (s) => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483e3;
  return h + 1;
};
function signTex(lines, o = {}) {
  return once("sign" + JSON.stringify(lines) + JSON.stringify(o), () => {
    const W = o.w ?? 1024,
      H = o.h ?? 256,
      [c, g] = cv(W, H),
      r = rnd(seedC(lines[0][0]));
    if (!o.alpha) {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, o.bg2 ?? shade(o.bg ?? "#2a4a3f", 0.06));
      gr.addColorStop(1, shade(o.bg ?? "#2a4a3f", -0.05));
      g.fillStyle = gr;
      if (o.round) {
        g.beginPath();
        g.roundRect(0, 0, W, H, H * 0.18);
        g.fill();
      } else g.fillRect(0, 0, W, H);
      for (let k = 0; k < 120; k++) {
        g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},0.04)`;
        g.fillRect(r() * W, r() * H, rr(r, 20, 120), 2);
      }
      const bw = Math.min(W, H) * 0.07;
      if (o.border) {
        g.strokeStyle = o.border;
        g.lineWidth = bw;
        if (o.round) {
          g.beginPath();
          g.roundRect(bw / 2, bw / 2, W - bw, H - bw, H * 0.16);
          g.stroke();
        } else g.strokeRect(bw / 2, bw / 2, W - bw, H - bw);
      }
      if (o.inner) {
        g.strokeStyle = o.inner;
        g.lineWidth = bw * 0.3;
        g.strokeRect(bw * 1.7, bw * 1.7, W - bw * 3.4, H - bw * 3.4);
      }
      if (o.rivets) {
        g.fillStyle = o.inner ?? "#e9c46a";
        for (const [x, y2] of [
          [bw * 2.8, bw * 2.8],
          [W - bw * 2.8, bw * 2.8],
          [bw * 2.8, H - bw * 2.8],
          [W - bw * 2.8, H - bw * 2.8],
        ]) {
          g.beginPath();
          g.arc(x, y2, bw * 0.4, 0, 7);
          g.fill();
        }
      }
    }
    const tot = lines.reduce((s, l) => s + l[1], 0),
      avail = H * (o.alpha ? 0.92 : 0.7);
    let y = (H - avail) / 2;
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (const [t, k, col, font] of lines) {
      const lh = (avail * k) / tot;
      let fs = lh * 0.86;
      const f = font ?? FONT;
      g.font = `900 ${fs}px ${f}`;
      while (g.measureText(t).width > W * 0.86 && fs > 8) {
        fs -= 2;
        g.font = `900 ${fs}px ${f}`;
      }
      g.fillStyle = o.shadow ?? "rgba(20,12,10,0.45)";
      g.fillText(t, W / 2 + fs * 0.05, y + lh / 2 + fs * 0.06);
      if (col.startsWith("gold")) {
        const gg = g.createLinearGradient(0, y, 0, y + lh);
        gg.addColorStop(0, "#fff3c0");
        gg.addColorStop(0.5, "#f0c050");
        gg.addColorStop(1, "#b07a20");
        g.fillStyle = gg;
      } else g.fillStyle = col;
      g.fillText(t, W / 2, y + lh / 2);
      y += lh;
    }
    return ctex(c);
  });
}
function chalkTex(title, items, w = 512, h = 640, frame = true) {
  return once("chalk" + title + items.join(), () => {
    const [c, g] = cv(w, h),
      r = rnd(seedC(title));
    g.fillStyle = "#2b3a33";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const x = r() * w,
        y = r() * h,
        gr = g.createRadialGradient(x, y, 0, x, y, rr(r, 30, 90));
      gr.addColorStop(0, "rgba(255,255,255,0.05)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    if (frame) {
      g.strokeStyle = "#8a5a32";
      g.lineWidth = 22;
      g.strokeRect(11, 11, w - 22, h - 22);
      g.strokeStyle = "#5e3a1e";
      g.lineWidth = 4;
      g.strokeRect(22, 22, w - 44, h - 44);
    }
    g.textAlign = "center";
    g.fillStyle = "#f4efe0";
    g.font = `900 ${w * 0.11}px ${SERIF}`;
    g.fillText(title, w / 2, h * 0.15);
    g.strokeStyle = "#f2c26b";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(w * 0.2, h * 0.19);
    g.quadraticCurveTo(w / 2, h * 0.22, w * 0.8, h * 0.19);
    g.stroke();
    const n = items.length,
      lh = (h * 0.68) / Math.max(n, 1);
    items.forEach(([t, p], i) => {
      const y = h * 0.28 + i * lh + lh * 0.5;
      g.font = `${w * 0.068}px ${FONT}`;
      g.textAlign = "left";
      g.fillStyle = ["#f4efe0", "#f6c6d0", "#cfe8c0", "#f2d58a"][i % 4];
      g.fillText(t, w * 0.1, y);
      g.textAlign = "right";
      g.fillStyle = "#f4efe0";
      g.fillText(p, w * 0.9, y);
      g.fillStyle = "rgba(244,239,224,0.35)";
      for (let x = w * 0.12 + g.measureText(t).width * 0; x < w * 0.88; x += 14) g.fillRect(x, y + 8, 5, 2);
    });
    g.globalAlpha = 0.85;
    g.strokeStyle = "#f6c6d0";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(w * 0.85, h * 0.92, 16, 0, 7);
    g.stroke();
    g.globalAlpha = 1;
    return ctex(c);
  });
}
var POSTERS = [
  ["#c8432a", "#f6e7b4", "COCA", "DRINK ICE COLD", "cola"],
  ["#2f6f73", "#f6e7b4", "FRESH", "MILK DAILY", "milk"],
  ["#e9b64a", "#3a1f14", "BUY", "WAR BONDS", "star"],
  ["#f0b8c8", "#6a2a3a", "CAKES", "FOR EVERY PARTY", "cake"],
  ["#2a5f9a", "#f6e7b4", "COFFEE", "HOT 5¢ CUP", "cup"],
  ["#7aa04a", "#f6f1e0", "FRUIT", "FROM THE FARM", "apple"],
  ["#3a2a4a", "#f2c26b", "BIJOU", "TONIGHT 8 PM", "star"],
  ["#f6e7b4", "#b2391f", "BREAD", "BAKED DAILY", "loaf"],
];
function posterTex(k) {
  return once("post" + k, () => {
    const [bg, fg, t1, t2, ic] = POSTERS[k % POSTERS.length],
      [c, g] = cv(512, 704),
      r = rnd(k + 3);
    g.scale(2, 2);
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 352);
    g.strokeStyle = fg;
    g.lineWidth = 8;
    g.strokeRect(12, 12, 232, 328);
    g.fillStyle = fg;
    g.textAlign = "center";
    g.font = `900 58px ${FONT}`;
    g.fillText(t1, 128, 86);
    g.font = `900 24px ${FONT}`;
    g.fillText(t2, 128, 312);
    g.beginPath();
    if (ic === "star") {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2,
          q = i % 2 ? 26 : 62;
        g.lineTo(128 + Math.cos(a) * q, 190 + Math.sin(a) * q);
      }
    } else if (ic === "cup") {
      g.rect(88, 160, 80, 70);
      g.arc(176, 192, 18, -1.5, 1.5);
    } else if (ic === "loaf") {
      g.ellipse(128, 195, 78, 42, 0, 0, 7);
    } else if (ic === "cake") {
      g.rect(74, 180, 108, 60);
      g.rect(92, 140, 72, 40);
    } else {
      g.arc(128, 195, 56, 0, 7);
    }
    g.fill();
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},0.05)`;
      g.fillRect(r() * 256, r() * 352, 3, 3);
    }
    return ctex(c);
  });
}
function tagTex(i) {
  return once("tag" + i, () => {
    const [c, g] = cv(256, 144),
      P = ["5¢", "10¢", "2 for 25¢", "3¢", "15¢", "1 lb 9¢", "25¢", "50¢"];
    g.scale(2, 2);
    g.fillStyle = i % 3 === 2 ? "#f6d36b" : "#fbf3df";
    g.fillRect(0, 0, 128, 72);
    g.strokeStyle = "#b2391f";
    g.lineWidth = 5;
    g.strokeRect(4, 4, 120, 64);
    g.fillStyle = "#2a1a14";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let fs = 40;
    g.font = `900 ${fs}px ${FONT}`;
    const t = P[i % P.length];
    while (g.measureText(t).width > 108) {
      fs -= 2;
      g.font = `900 ${fs}px ${FONT}`;
    }
    g.fillText(t, 64, 38);
    return ctex(c);
  });
}
function labelTex(kind) {
  return once("lab" + kind, () => {
    const [c, g] = cv(128, 128);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 128, 128);
    if (kind === "can") {
      g.fillStyle = "#c9c9c9";
      g.fillRect(0, 0, 128, 12);
      g.fillRect(0, 116, 128, 12);
      g.fillStyle = "#fbf6e8";
      g.fillRect(0, 44, 128, 40);
      g.fillStyle = "#3a2a2a";
      g.fillRect(14, 56, 100, 6);
      g.fillRect(30, 68, 68, 5);
      g.fillStyle = "rgba(0,0,0,0.25)";
      g.fillRect(0, 34, 128, 4);
    } else if (kind === "box") {
      g.fillStyle = "#fbf6e8";
      g.beginPath();
      g.ellipse(64, 60, 46, 26, 0, 0, 7);
      g.fill();
      g.fillStyle = "#3a2a2a";
      g.fillRect(28, 54, 72, 8);
      g.fillStyle = "rgba(0,0,0,0.3)";
      g.fillRect(0, 100, 128, 10);
      g.fillRect(0, 0, 128, 6);
    } else if (kind === "jar") {
      g.fillStyle = "#fbf3df";
      g.fillRect(0, 50, 128, 44);
      g.fillStyle = "#b2391f";
      g.fillRect(20, 64, 88, 6);
      g.fillStyle = "rgba(255,255,255,0.6)";
      g.fillRect(14, 0, 10, 128);
    } else if (kind === "sack") {
      g.fillStyle = "#e9dcc0";
      g.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 3) {
        g.fillStyle = "rgba(80,60,30,0.1)";
        g.fillRect(0, y, 128, 1);
      }
      for (let x = 0; x < 128; x += 3) {
        g.fillStyle = "rgba(80,60,30,0.08)";
        g.fillRect(x, 0, 1, 128);
      }
      g.fillStyle = "#2f5a8a";
      g.font = `900 22px ${FONT}`;
      g.textAlign = "center";
      g.fillText("FLOUR", 64, 70);
      g.fillStyle = "#b2391f";
      g.fillRect(20, 80, 88, 5);
    } else {
      g.fillStyle = "rgba(255,255,255,0.0)";
      g.fillStyle = "#fbf3df";
      g.fillRect(0, 60, 128, 34);
      g.fillStyle = "#b2391f";
      g.fillRect(24, 72, 80, 6);
      g.fillStyle = "rgba(255,255,255,0.55)";
      g.fillRect(18, 0, 8, 128);
    }
    const t = ctex(c);
    return t;
  });
}
function stripeTex(a, b, scallop = false) {
  return once("str" + a + b + scallop, () => {
    const [c, g] = cv(256, scallop ? 64 : 256),
      H = scallop ? 64 : 256;
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k % 2 ? b : a;
      g.fillRect(k * 64, 0, 64, H);
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = "rgba(0,0,0,0.04)";
      g.fillRect(0, Math.random() * H, 256, 2);
    }
    for (let k = 0; k < 4; k++) {
      g.fillStyle = "rgba(0,0,0,0.10)";
      g.fillRect(k * 64, 0, 3, H);
      g.fillStyle = "rgba(255,255,255,0.10)";
      g.fillRect(k * 64 + 32, 0, 6, H);
    }
    if (scallop) {
      g.globalCompositeOperation = "destination-out";
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.arc(k * 64 + 64, 64, 30, Math.PI, 0);
        g.lineTo(k * 64 + 64 + 34, 64);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";
      g.fillStyle = "rgba(0,0,0,0.25)";
      g.fillRect(0, 0, 256, 6);
    }
    const t = ctex(c, true);
    return t;
  });
}
function streetViewTex(night) {
  return once("sv" + night, () => {
    const W = 1024,
      H = 512,
      [c, g] = cv(W, H),
      r = rnd(night ? 77 : 11);
    const sk = g.createLinearGradient(0, 0, 0, 260);
    if (night) {
      sk.addColorStop(0, "#0d1638");
      sk.addColorStop(1, "#3a4a86");
    } else {
      sk.addColorStop(0, "#5ea6ec");
      sk.addColorStop(1, "#d6ecfb");
    }
    g.fillStyle = sk;
    g.fillRect(0, 0, W, H);
    if (!night)
      for (let k = 0; k < 6; k++) {
        const x2 = r() * W,
          y = 30 + r() * 70;
        g.fillStyle = "rgba(255,255,255,0.92)";
        for (let q = 0; q < 5; q++) {
          g.beginPath();
          g.arc(x2 + q * 26, y + Math.sin(q * 2) * 9, 20 + r() * 14, 0, 7);
          g.fill();
        }
      }
    else
      for (let k = 0; k < 90; k++) {
        g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`;
        g.fillRect(r() * W, r() * 150, 2, 2);
      }
    const pal = ["#b9552f", "#e0b04a", "#6f9a8a", "#c77a5a", "#8a5a8a", "#d9c7a0", "#a8402f", "#4f7a9a"];
    let x = -20;
    while (x < W) {
      const w = 120 + r() * 90,
        h = 190 + r() * 120,
        col = pal[Math.floor(r() * pal.length)],
        top = 400 - h;
      g.fillStyle = night ? shade(col, -0.32) : col;
      g.fillRect(x, top, w, h);
      g.fillStyle = night ? "#1a1a2a" : shade(col, -0.2);
      g.fillRect(x - 4, top - 10, w + 8, 14);
      for (let fy = top + 24; fy < 300; fy += 52)
        for (let fx = x + 14; fx < x + w - 30; fx += 38) {
          g.fillStyle = night ? (r() > 0.35 ? "#ffcf70" : "#22263a") : "#9cc6e6";
          g.fillRect(fx, fy, 22, 32);
          g.fillStyle = night ? "#000" : "#f3ead6";
          g.fillRect(fx - 3, fy + 32, 28, 4);
        }
      g.fillStyle = night ? "#ffd890" : "#e8eef2";
      g.fillRect(x + 10, 318, w - 20, 64);
      g.fillStyle = night ? "rgba(80,50,20,0.5)" : "rgba(60,40,30,0.35)";
      for (let k = 0; k < 6; k++) g.fillRect(x + 14 + (k * (w - 28)) / 6, 330 + (k % 2) * 20, (w - 40) / 7, 30);
      const ac = pal[Math.floor(r() * pal.length)];
      for (let k = 0; k < 8; k++) {
        g.fillStyle = k % 2 ? "#f6efe0" : ac;
        g.fillRect(x + 6 + (k * (w - 12)) / 8, 300, (w - 12) / 8, 18);
      }
      g.fillStyle = night ? "#f2c26b" : "#2a3a33";
      g.fillRect(x + w * 0.2, 286, w * 0.6, 12);
      x += w + 4;
    }
    g.fillStyle = night ? "#3a3a4a" : "#b8b2a6";
    g.fillRect(0, 382, W, 24);
    g.fillStyle = night ? "#222433" : "#6b6560";
    g.fillRect(0, 406, W, 106);
    for (let k = 0; k < 40; k++) {
      g.fillStyle = "rgba(0,0,0,0.1)";
      g.fillRect(r() * W, 410 + r() * 100, 30 + r() * 60, 3);
    }
    for (const px of [160, 620, 980]) {
      g.fillStyle = "#26232a";
      g.fillRect(px, 230, 7, 160);
      g.fillStyle = night ? "#ffe2a0" : "#f7f1d8";
      g.beginPath();
      g.arc(px + 3, 226, 11, 0, 7);
      g.fill();
    }
    g.strokeStyle = "rgba(30,26,30,0.6)";
    g.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.moveTo(0, 120 + k * 12);
      g.quadraticCurveTo(W / 2, 170 + k * 12, W, 110 + k * 12);
      g.stroke();
    }
    g.fillStyle = night ? "#4a2a3a" : "#2f6f73";
    g.beginPath();
    g.roundRect(380, 400, 180, 70, 20);
    g.fill();
    g.fillStyle = night ? "#ffe2a0" : "#bfe0f0";
    g.fillRect(400, 410, 140, 24);
    g.fillStyle = "#1a1a1a";
    g.beginPath();
    g.arc(410, 470, 18, 0, 7);
    g.arc(530, 470, 18, 0, 7);
    g.fill();
    return ctex(c);
  });
}
function winShopTex(kind, night) {
  return once("ws" + kind + night, () => {
    const W = 512,
      H = 384,
      [c, g] = cv(W, H),
      r = rnd(kind * 17 + 3),
      wall = ["#e9d8b4", "#cfe0d8", "#f0d0c8", "#e0d4ec", "#f2e6c0"][kind % 5];
    g.fillStyle = night ? "#ffcf86" : shade(wall, -0.18);
    g.fillRect(0, 0, W, H);
    g.fillStyle = night ? "rgba(255,240,200,0.7)" : "rgba(255,255,255,0.12)";
    for (let x = 60; x < W; x += 160) {
      g.beginPath();
      g.ellipse(x, 30, 36, 12, 0, 0, 7);
      g.fill();
    }
    for (let s = 0; s < 3; s++) {
      const y = 120 + s * 80;
      g.fillStyle = night ? "#7a4a28" : "#5a3a22";
      g.fillRect(0, y, W, 10);
      for (let x = 8; x < W - 20; x += 16 + r() * 14) {
        const h = 22 + r() * 36,
          cc = ["#c8432a", "#e9b64a", "#2f6f73", "#f2e3c0", "#7aa04a", "#5b7fb5", "#d06a8a"][Math.floor(r() * 7)];
        g.fillStyle = night ? shade(cc, 0.05) : shade(cc, -0.15);
        g.fillRect(x, y - h, 12 + r() * 10, h);
      }
    }
    g.fillStyle = night ? "#8a5a32" : "#4a3020";
    g.fillRect(0, 330, W, 54);
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.beginPath();
    g.moveTo(40, 0);
    g.lineTo(140, 0);
    g.lineTo(40, H);
    g.lineTo(0, H);
    g.fill();
    return ctex(c);
  });
}
function winUpTex(night, k = 0) {
  return once("wu" + night + k, () => {
    const [c, g] = cv(128, 192),
      cur = ["#c8432a", "#2f6f73", "#e9b64a", "#8a4a6a"][k % 4];
    g.fillStyle = night ? (k % 3 === 2 ? "#2a2f4a" : "#ffcd7a") : "#33465c";
    g.fillRect(0, 0, 128, 192);
    if (!night) {
      g.fillStyle = "rgba(190,220,245,0.45)";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(70, 0);
      g.lineTo(0, 120);
      g.fill();
    }
    g.fillStyle = night ? shade(cur, -0.1) : cur;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(40, 0);
    g.quadraticCurveTo(22, 100, 30, 192);
    g.lineTo(0, 192);
    g.fill();
    g.beginPath();
    g.moveTo(128, 0);
    g.lineTo(88, 0);
    g.quadraticCurveTo(106, 100, 98, 192);
    g.lineTo(128, 192);
    g.fill();
    g.fillStyle = "#f3ead6";
    g.fillRect(0, 92, 128, 8);
    g.fillRect(60, 0, 8, 192);
    return ctex(c);
  });
}
function mirrorTex() {
  return once("mirror4", () => {
    const S = 512,
      [c, g] = cv(S, S),
      r = rnd(31);
    const gr = g.createLinearGradient(0, 0, 0, S);
    gr.addColorStop(0, "#d3e0e0");
    gr.addColorStop(0.35, "#b4c9cc");
    gr.addColorStop(0.62, "#93adb3");
    gr.addColorStop(0.78, "#7b959c");
    gr.addColorStop(1, "#69848b");
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    for (const [x, y, q, col] of [
      [120, 70, 150, "255,236,190"],
      [400, 50, 130, "255,240,205"],
      [270, 150, 190, "255,250,235"],
    ]) {
      const gl = g.createRadialGradient(x, y, 0, x, y, q);
      gl.addColorStop(0, `rgba(${col},0.5)`);
      gl.addColorStop(0.4, `rgba(${col},0.18)`);
      gl.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gl;
      g.fillRect(0, 0, S, S);
    }
    for (let i = 0; i < 7; i++) {
      const x = r() * S,
        w = 40 + r() * 90,
        y = 300 + r() * 40,
        h = 120 + r() * 120,
        gl = g.createRadialGradient(x, y + h / 2, 0, x, y + h / 2, Math.max(w, h) * 0.7);
      gl.addColorStop(0, "rgba(70,84,92,0.20)");
      gl.addColorStop(1, "rgba(70,84,92,0)");
      g.fillStyle = gl;
      g.fillRect(0, 0, S, S);
    }
    const streak = (x, w, a) => {
      const sg = g.createLinearGradient(x, 0, x + w, 0);
      sg.addColorStop(0, "rgba(255,255,255,0)");
      sg.addColorStop(0.5, `rgba(255,255,255,${a})`);
      sg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = sg;
      g.fillRect(x, -S, w, S * 3);
    };
    g.save();
    g.translate(S / 2, S / 2);
    g.rotate(0.42);
    g.translate(-S / 2, -S / 2);
    streak(120, 70, 0.5);
    streak(215, 26, 0.38);
    streak(390, 110, 0.22);
    g.restore();
    const vg = g.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(30,44,52,0.32)");
    g.fillStyle = vg;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = "rgba(255,255,255,0.55)";
    g.lineWidth = 5;
    g.strokeRect(13, 13, S - 26, S - 26);
    g.strokeStyle = "rgba(40,60,70,0.35)";
    g.lineWidth = 3;
    g.strokeRect(19, 19, S - 38, S - 38);
    return ctex(c);
  });
}
function stuccoTex(c) {
  return once("stc" + c, () => {
    const S = 512,
      L = layers(S, S, 0.5, 0.9),
      { g } = L,
      r = R(seedC(c));
    g.fillStyle = c;
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 40; i++)
      blotch(
        L,
        r() * S,
        r() * S,
        rr(r, 30, 90),
        `rgba(${r() > 0.5 ? "120,90,60" : "255,250,240"},${rr(r, 0.04, 0.08)})`,
        `rgba(${r() > 0.5 ? "0,0,0" : "255,255,255"},0.15)`,
      );
    specks(L, 3e3, r, 1.4, (q) => `rgba(${q() > 0.5 ? "90,70,50" : "255,255,255"},${0.05 + q() * 0.06})`, 0.15);
    g.fillStyle = "rgba(80,60,40,0.10)";
    g.fillRect(0, S - 30, S, 30);
    return fin(L, 0.9);
  });
}
function stoneTex(c) {
  return once("stn" + c, () => {
    const S = 512,
      L = layers(S, S, 0.3, 0.9),
      { g, hg } = L,
      r = R(seedC(c) + 5),
      rows = 5,
      rh = S / rows;
    g.fillStyle = shade(c, -0.25);
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < rows; y++) {
      let x = (y % 2) * -64;
      while (x < S) {
        const w = [128, 160, 96, 128][Math.floor(r() * 4)];
        for (const ox of [0, S]) {
          const px = x + ox - (x + w > S ? S : 0) * 0,
            col = shade(c, (r() - 0.5) * 0.1);
          g.fillStyle = col;
          g.fillRect(px + 3, y * rh + 3, w - 6, rh - 6);
          g.fillStyle = "rgba(255,255,255,0.10)";
          g.fillRect(px + 3, y * rh + 3, w - 6, 4);
          g.fillStyle = "rgba(0,0,0,0.10)";
          g.fillRect(px + 3, y * rh + rh - 7, w - 6, 4);
          hg.fillStyle = gray(0.8);
          hg.fillRect(px + 4, y * rh + 4, w - 8, rh - 8);
        }
        x += w;
      }
    }
    specks(L, 5e3, r, 1.6, (q) => `rgba(${q() > 0.5 ? "0,0,0" : "255,255,255"},${0.04 + q() * 0.06})`, 0.2);
    for (let i = 0; i < 12; i++) blotch(L, r() * S, r() * S, rr(r, 40, 110), "rgba(90,80,60,0.07)");
    return fin(L, 1.4);
  });
}
function poolTex() {
  return once("pool", () => {
    const [c, g] = cv(256, 256),
      gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,200,120,1)");
    gr.addColorStop(0.35, "rgba(255,180,100,0.55)");
    gr.addColorStop(0.7, "rgba(255,160,90,0.18)");
    gr.addColorStop(1, "rgba(255,150,80,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return ctex(c);
  });
}
function plaqueTex(name, o) {
  return once("plq" + name.join("|") + JSON.stringify(o), () => {
    const W = 1024,
      H = 420,
      [c, g] = cv(W, H),
      f = o.font ?? FONT;
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, shade(o.bg, 0.08));
    gr.addColorStop(1, shade(o.bg, -0.08));
    g.fillStyle = gr;
    g.beginPath();
    g.roundRect(0, 0, W, H, 60);
    g.fill();
    g.strokeStyle = o.acc;
    g.lineWidth = 22;
    g.beginPath();
    g.roundRect(16, 16, W - 32, H - 32, 48);
    g.stroke();
    g.strokeStyle = shade(o.acc, -0.15);
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(42, 42, W - 84, H - 84, 34);
    g.stroke();
    g.textAlign = "center";
    g.textBaseline = "middle";
    const two = !!name[1];
    const draw = (t, y, maxH, font) => {
      let fs = maxH;
      g.font = `900 ${fs}px ${font}`;
      while (g.measureText(t).width > W * 0.84 && fs > 10) {
        fs -= 3;
        g.font = `900 ${fs}px ${font}`;
      }
      g.fillStyle = "rgba(15,8,5,0.5)";
      g.fillText(t, W / 2 + fs * 0.05, y + fs * 0.06);
      if (o.fg.startsWith("gold")) {
        const gg = g.createLinearGradient(0, y - fs / 2, 0, y + fs / 2);
        gg.addColorStop(0, "#fff3c0");
        gg.addColorStop(0.5, "#f0c050");
        gg.addColorStop(1, "#b07a20");
        g.fillStyle = gg;
      } else g.fillStyle = o.fg;
      g.fillText(t, W / 2, y);
    };
    if (two) {
      draw(name[0], H * 0.38, 170, f);
      draw(name[1], H * 0.74, 92, o.font2 ?? FONT);
    } else draw(name[0], H / 2, 200, f);
    return ctex(c);
  });
}
function sidePanelTex(t, o) {
  return signTex([[t, 1, o.fg]], { w: 1024, h: 200, bg: o.bg, border: o.acc });
}
var icon = (g, kind, cx, cy, q) => {
  g.save();
  g.translate(cx, cy);
  g.scale(q / 20, q / 20);
  const disc = (x, y, rx, ry, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 7);
    g.fill();
  };
  if (kind === "tomato") {
    disc(0, 2, 17, 15, "#d8362a");
    disc(-6, -4, 5, 3, "rgba(255,255,255,0.45)");
    g.fillStyle = "#3f7a3a";
    for (let i = 0; i < 5; i++) {
      g.save();
      g.translate(0, -11);
      g.rotate(i * 1.256);
      g.beginPath();
      g.ellipse(0, -5, 2.4, 6, 0, 0, 7);
      g.fill();
      g.restore();
    }
  } else if (kind === "peas") {
    g.fillStyle = "#3f7a3a";
    g.beginPath();
    g.ellipse(0, 2, 19, 8, -0.25, 0, 7);
    g.fill();
    for (let i = -1; i <= 1; i++) disc(i * 10, 2 - i * 2.6, 5.5, 5.5, "#9fd04a");
  } else if (kind === "corn") {
    disc(0, 0, 8, 17, "#f5cf3a");
    g.strokeStyle = "#c99a20";
    g.lineWidth = 1.2;
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(-7, i * 6);
      g.lineTo(7, i * 6);
      g.stroke();
    }
    g.fillStyle = "#4f9a3a";
    g.beginPath();
    g.ellipse(-9, 8, 5, 13, 0.4, 0, 7);
    g.ellipse(9, 8, 5, 13, -0.4, 0, 7);
    g.fill();
  } else if (kind === "fish") {
    disc(-2, 0, 15, 8, "#dfe8f0");
    g.fillStyle = "#dfe8f0";
    g.beginPath();
    g.moveTo(11, 0);
    g.lineTo(20, -8);
    g.lineTo(20, 8);
    g.fill();
    disc(-10, -2, 1.8, 1.8, "#1a2a3a");
  } else if (kind === "bowl") {
    g.fillStyle = "#fbf3df";
    g.beginPath();
    g.arc(0, 2, 16, 0, Math.PI);
    g.fill();
    disc(0, 2, 16, 4, "#e0752a");
    g.strokeStyle = "#fbf3df";
    g.lineWidth = 2;
    for (const x of [-6, 0, 6]) {
      g.beginPath();
      g.moveTo(x, -4);
      g.quadraticCurveTo(x + 4, -9, x, -15);
      g.stroke();
    }
  } else if (kind === "bean") {
    for (const [x, y, a] of [
      [-8, -4, 0.5],
      [7, -2, -0.6],
      [-1, 8, 0.2],
    ]) {
      g.fillStyle = "#8a4a2a";
      g.beginPath();
      g.ellipse(x, y, 8, 5, a, 0, 7);
      g.fill();
    }
  } else if (kind === "peach") {
    disc(0, 2, 15, 14, "#f4a05a");
    disc(5, 4, 7, 8, "#e8683a");
    g.fillStyle = "#4f9a3a";
    g.beginPath();
    g.ellipse(7, -12, 8, 3.5, -0.5, 0, 7);
    g.fill();
  } else if (kind === "sun") {
    disc(0, 0, 10, 10, "#f5cf3a");
    g.strokeStyle = "#f5cf3a";
    g.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const a = i * 0.628;
      g.beginPath();
      g.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
      g.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
      g.stroke();
    }
  } else if (kind === "leaf") {
    g.fillStyle = "#4f9a3a";
    g.beginPath();
    g.moveTo(-16, 10);
    g.quadraticCurveTo(-4, -22, 16, -12);
    g.quadraticCurveTo(10, 14, -16, 10);
    g.fill();
    g.strokeStyle = "#2a5a2a";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-14, 9);
    g.lineTo(12, -10);
    g.stroke();
  } else if (kind === "bubble") {
    for (const [x, y, q2] of [
      [-7, 3, 9],
      [8, -2, 7],
      [1, -11, 5],
    ]) {
      g.strokeStyle = "#ffffff";
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(x, y, q2, 0, 7);
      g.stroke();
      disc(x - q2 * 0.35, y - q2 * 0.35, q2 * 0.2, q2 * 0.2, "#ffffff");
    }
  } else if (kind === "cup") {
    g.fillStyle = "#fbf3df";
    g.fillRect(-11, -6, 20, 16);
    g.strokeStyle = "#fbf3df";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(11, 2, 6, -1.4, 1.4);
    g.stroke();
    disc(-1, -6, 10, 3, "#5a2e1e");
  } else if (kind === "star") {
    g.fillStyle = "#f6d36b";
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        q2 = i % 2 ? 7 : 17;
      g.lineTo(Math.cos(a) * q2, Math.sin(a) * q2);
    }
    g.fill();
  } else if (kind === "wheat") {
    g.strokeStyle = "#c99a20";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, 16);
    g.lineTo(0, -14);
    g.stroke();
    for (let i = 0; i < 5; i++) for (const s2 of [-1, 1]) disc(s2 * 5, -12 + i * 6, 5, 2.6, "#e9b64a");
  } else disc(0, 0, 14, 14, "#fbf3df");
  g.restore();
};
var CAN_D = [
  ["#c8302a", "#fbf3df", "#7a1a14", "TOMATO", "tomato"],
  ["#2f7a4a", "#fbf3df", "#1e4a2a", "PEAS", "peas"],
  ["#e9b030", "#fff6da", "#7a2a1a", "CORN", "corn"],
  ["#2a5a9a", "#2a5a9a", "#fbf3df", "SARDINES", "fish"],
  ["#f2e6c8", "#c8302a", "#fbf3df", "SOUP", "bowl"],
  ["#7a3a2a", "#f6e7b4", "#5a2416", "BEANS", "bean"],
  ["#e8909a", "#fff3ea", "#8a2a3a", "PEACHES", "peach"],
  ["#3f8a86", "#f6e7b4", "#1e4a48", "COFFEE", "cup"],
];
var N_CAN = CAN_D.length;
function canLabelTex(k) {
  return once("canL" + (k % N_CAN), () => {
    const [bg, em, ink, word, ic] = CAN_D[k % N_CAN],
      W = 512,
      H = 256,
      [c, g] = cv(W, H);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.fillStyle = shade(bg, -0.14);
    g.fillRect(0, 34, W, 10);
    g.fillRect(0, 212, W, 10);
    g.fillStyle = shade(bg, 0.12);
    g.fillRect(0, 46, W, 4);
    for (const cx of [0, 256, 512]) {
      g.fillStyle = em;
      g.beginPath();
      g.ellipse(cx, 112, 74, 58, 0, 0, 7);
      g.fill();
      g.strokeStyle = shade(em, -0.3);
      g.lineWidth = 4;
      g.beginPath();
      g.ellipse(cx, 112, 66, 50, 0, 0, 7);
      g.stroke();
      icon(g, ic, cx, 104, 40);
      g.fillStyle = bg === "#f2e6c8" ? "#c8302a" : "#fbf3df";
      g.fillRect(cx - 84, 166, 168, 40);
      g.fillStyle = bg === "#f2e6c8" ? "#fbf3df" : ink === "#fbf3df" ? "#1e3a6a" : ink;
      g.textAlign = "center";
      g.textBaseline = "middle";
      let fs = 34;
      g.font = `900 ${fs}px ${FONT}`;
      while (g.measureText(word).width > 156) {
        fs -= 2;
        g.font = `900 ${fs}px ${FONT}`;
      }
      g.fillText(word, cx, 188);
      g.fillStyle = "rgba(255,255,255,0.5)";
      for (const dx of [-128]) {
        g.fillRect(cx + dx - 20, 100, 40, 4);
        g.fillRect(cx + dx - 14, 112, 28, 4);
        g.fillRect(cx + dx - 20, 124, 40, 4);
      }
    }
    for (const y of [0, H - 22]) {
      const mg = g.createLinearGradient(0, y, 0, y + 22);
      mg.addColorStop(0, "#f2f2ee");
      mg.addColorStop(0.5, "#a9adb0");
      mg.addColorStop(1, "#dcdcd8");
      g.fillStyle = mg;
      g.fillRect(0, y, W, 22);
      g.fillStyle = "rgba(60,60,70,0.35)";
      g.fillRect(0, y + 10, W, 2);
    }
    return ctex(c);
  });
}
var BOX_D = [
  ["#f2e6c8", "#c8302a", "#fbf3df", "OATS", "ROLLED", "wheat"],
  ["#2a5a9a", "#fbf3df", "#2a5a9a", "SOAP", "FLAKES", "bubble"],
  ["#2f6a4a", "#f6d36b", "#2a3a20", "TEA", "CEYLON", "leaf"],
  ["#f5cf3a", "#c8302a", "#fbf3df", "CORN", "FLAKES", "sun"],
  ["#5a2e1e", "#f6e7b4", "#5a2e1e", "COCOA", "DUTCH", "cup"],
  ["#e8909a", "#fbf3df", "#a8304a", "SUGAR", "FINE", "star"],
  ["#1e3a6a", "#fbf3df", "#1e3a6a", "SALT", "TABLE", "star"],
  ["#e07a2a", "#fbf3df", "#7a2a1a", "RICE", "LONG GRAIN", "wheat"],
  ["#3f8a86", "#fbf3df", "#1e4a48", "STARCH", "LAUNDRY", "bubble"],
];
var N_BOX = BOX_D.length;
function boxLabelTex(k) {
  return once("boxL" + (k % N_BOX), () => {
    const [bg, pn, ink, word, sub, ic] = BOX_D[k % N_BOX],
      S = 256,
      [c, g] = cv(S, S);
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = pn;
    g.lineWidth = 8;
    g.strokeRect(12, 12, S - 24, S - 24);
    g.fillStyle = shade(bg, -0.12);
    g.fillRect(0, S - 10, S, 10);
    g.fillRect(S - 6, 0, 6, S);
    g.fillStyle = shade(bg, 0.1);
    g.fillRect(0, 0, S, 5);
    g.fillStyle = shade(bg, k % 2 ? 0.1 : -0.1);
    g.beginPath();
    g.arc(128, 86, 54, 0, 7);
    g.fill();
    icon(g, ic, 128, 86, 50);
    g.fillStyle = pn;
    g.fillRect(20, 150, S - 40, 58);
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    let fs = 52;
    g.font = `900 ${fs}px ${FONT}`;
    while (g.measureText(word).width > S - 56) {
      fs -= 2;
      g.font = `900 ${fs}px ${FONT}`;
    }
    g.fillText(word, 128, 181);
    g.fillStyle = pn;
    g.font = `900 20px ${FONT}`;
    g.fillText(sub, 128, 228);
    return ctex(c);
  });
}
var RING_D = [
  ["#fbf3df", "#b2391f", "TONIC"],
  ["#c8302a", "#fbf3df", "COLA"],
  ["#f6e7b4", "#2f5a3a", "VIN"],
  ["#fbf3df", "#2a3a6a", "BAY RUM"],
  ["#f2c26b", "#5a2416", "SIROP"],
  ["#fbf3df", "#7a2a4a", "JAM"],
  ["#f6e7b4", "#7a4a1a", "HONEY"],
  ["#e8f0e0", "#2f6a3a", "PICKLES"],
];
var N_RING = RING_D.length;
function ringLabelTex(k) {
  return once("ringL" + (k % N_RING), () => {
    const [bg, ink, word] = RING_D[k % N_RING],
      W = 512,
      H = 128,
      [c, g] = cv(W, H);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.fillStyle = ink;
    g.fillRect(0, 0, W, 10);
    g.fillRect(0, H - 10, W, 10);
    g.fillRect(0, 16, W, 3);
    g.fillRect(0, H - 19, W, 3);
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (const cx of [0, 256, 512]) {
      let fs = 58;
      g.font = `900 ${fs}px ${SERIF}`;
      while (g.measureText(word).width > 190) {
        fs -= 2;
        g.font = `900 ${fs}px ${SERIF}`;
      }
      g.fillText(word, cx, 66);
      g.beginPath();
      g.arc(cx + 128, 64, 12, 0, 7);
      g.fill();
    }
    return ctex(c);
  });
}
function meridianTex() {
  return once("merid", () => {
    const [c, g] = cv(256, 64);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 10; i++) {
      const x = i * 25.6;
      const gr = g.createLinearGradient(x, 0, x + 25.6, 0);
      gr.addColorStop(0, "rgba(0,0,0,0.42)");
      gr.addColorStop(0.28, "rgba(0,0,0,0.05)");
      gr.addColorStop(0.72, "rgba(0,0,0,0)");
      gr.addColorStop(1, "rgba(0,0,0,0.42)");
      g.fillStyle = gr;
      g.fillRect(x, 0, 25.6, 64);
    }
    return ctex(c, true);
  });
}
function dialTex() {
  return once("dial", () => {
    const [c, g] = cv(256, 192);
    g.clearRect(0, 0, 256, 192);
    g.fillStyle = "#fbf6e8";
    g.beginPath();
    g.moveTo(128, 186);
    g.arc(128, 186, 176, Math.PI * 1.2, Math.PI * 1.8);
    g.closePath();
    g.fill();
    g.strokeStyle = "#b2391f";
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = "#2a1a14";
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * (1.23 + (i * 0.54) / 24),
        q0 = i % 4 ? 150 : 138;
      g.lineWidth = i % 4 ? 2 : 4;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * q0, 186 + Math.sin(a) * q0);
      g.lineTo(128 + Math.cos(a) * 164, 186 + Math.sin(a) * 164);
      g.stroke();
    }
    g.fillStyle = "#2a1a14";
    g.font = `900 20px ${FONT}`;
    g.textAlign = "center";
    ["0", "1", "2", "3", "4", "5", "6"].forEach((t, i) => {
      const a = Math.PI * (1.23 + (i * 0.54) / 6);
      g.fillText(t, 128 + Math.cos(a) * 120, 192 + Math.sin(a) * 120);
    });
    g.font = `900 17px ${FONT}`;
    g.fillStyle = "#b2391f";
    g.fillText("HONEST WEIGHT", 128, 118);
    g.strokeStyle = "#c8302a";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(128, 184);
    g.lineTo(86, 44);
    g.stroke();
    g.fillStyle = "#2a1a14";
    g.beginPath();
    g.arc(128, 182, 9, 0, 7);
    g.fill();
    return ctex(c);
  });
}
function cardTex(t1, t2 = "", bg = "#fbf3df", ink = "#2a1a14", acc = "#b2391f") {
  return once("card" + t1 + t2 + bg + ink, () => {
    const [c, g] = cv(256, 160);
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 160);
    g.strokeStyle = acc;
    g.lineWidth = 8;
    g.strokeRect(6, 6, 244, 148);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = ink;
    let fs = t2 ? 54 : 78;
    g.font = `900 ${fs}px ${FONT}`;
    while (g.measureText(t1).width > 216) {
      fs -= 2;
      g.font = `900 ${fs}px ${FONT}`;
    }
    g.fillText(t1, 128, t2 ? 56 : 84);
    if (t2) {
      g.fillStyle = acc;
      fs = 52;
      g.font = `900 ${fs}px ${FONT}`;
      while (g.measureText(t2).width > 216) {
        fs -= 2;
        g.font = `900 ${fs}px ${FONT}`;
      }
      g.fillText(t2, 128, 114);
    }
    return ctex(c);
  });
}
var MC = {};
function std(key, o, uv = 1) {
  if (MC[key]) return MC[key];
  const m = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, ...o }),
    p = o.map?.userData?.pbr;
  if (p) {
    m.normalMap = p.n;
    m.roughnessMap = p.r;
    m.roughness = 1;
  }
  if ((o.metalness ?? 0) >= 0.5) {
    m.envMap = envTex(false);
    m.envMapIntensity = 1;
  } else if ((o.roughness ?? 0.6) <= 0.3) {
    m.envMap = envTex(false);
    m.envMapIntensity = 0.5;
  }
  m.userData.uv = uv;
  return (MC[key] = m);
}
var M = {
  wood: (tone, fig = "oak", uv = 0.9) => std("wd" + tone + fig + uv, { map: woodGrain(tone, fig) }, uv),
  paint: (c, uv = 0.7) => std("pt" + c, { map: paintTex(c) }, uv),
  col: (c, rough = 0.6, metal = 0) => std("c" + c + rough + metal, { color: c, roughness: rough, metalness: metal }, 0),
  tex: (t, uv = 1, o = {}) => std("t" + t.uuid + uv + JSON.stringify(o), { map: t, ...o }, uv),
  flat: (t, o = {}) => std("f" + t.uuid + JSON.stringify(o), { map: t, roughness: 0.7, ...o }, 0),
  decal: (t, o = {}) => std("d" + t.uuid + JSON.stringify(o), { map: t, transparent: true, alphaTest: 0.3, roughness: 0.6, ...o }, 0),
  glow: (c, k = 1.6) => (MC["g" + c + k] ??= new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: true })),
  basic: (t, k = 1) => (MC["b" + t.uuid + k] ??= new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(k, k, k), fog: false })),
  emis: (t, k = 1.2) => std("e" + t.uuid + k, { map: t, emissiveMap: t, emissive: new THREE.Color(k, k * 0.95, k * 0.85), roughness: 0.6 }, 0),
  pool: () =>
    (MC.pool ??= Object.assign(
      new THREE.MeshBasicMaterial({ map: poolTex(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true }),
      { userData: { uv: 0 } },
    )),
  mirror: () => std("mirror4", { map: mirrorTex(), emissiveMap: mirrorTex(), emissive: new THREE.Color(0.08, 0.09, 0.1), roughness: 0.22, metalness: 0.15 }, 0),
  neon: (t, k = 1.5) =>
    (MC["n" + t.uuid + k] ??= Object.assign(
      new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.2, color: new THREE.Color(k, k, k), toneMapped: true }),
      { userData: { uv: 0 } },
    )),
  chrome: () => std("chrome", { color: "#e8ecf2", metalness: 1, roughness: 0.18 }, 0),
  brass: () => std("brass", { color: "#d9a94a", metalness: 1, roughness: 0.3 }, 0),
  iron: () => std("iron", { color: "#2b2830", roughness: 0.55, metalness: 0.3 }, 0),
  glass: () =>
    (MC.glass ??= Object.assign(
      new THREE.MeshStandardMaterial({
        color: "#cfe6f2",
        transparent: true,
        opacity: 0.16,
        roughness: 0.05,
        metalness: 0.1,
        envMap: envTex(false),
        envMapIntensity: 1.2,
        depthWrite: false,
      }),
      { userData: { uv: 0 } },
    )),
  glassCase: () =>
    (MC.glassC ??= Object.assign(
      new THREE.MeshStandardMaterial({
        color: "#e6f4f6",
        transparent: true,
        opacity: 0.1,
        roughness: 0.05,
        envMap: envTex(false),
        envMapIntensity: 0.45,
        depthWrite: false,
      }),
      { userData: { uv: 0 } },
    )),
  marble: (b = "#f1eee8", v = "#9a948c") => std("mb" + b + v, { map: marbleTex(b, v) }, 1.2),
  steel: () => std("steel", { map: brushedTex("#c9ced6"), metalness: 0.6, roughness: 0.35 }, 0.6),
  fabric: (c) => std("fb" + c, { map: fabricTex(c, "linen") }, 0.5),
  leather: (c) => std("lt" + c, { map: leatherTex(c) }, 0.5),
  floorOak: (tone) => std("fo" + tone, { map: oakFloorTex(tone) }, 2.2),
};
var BOX = new THREE.BoxGeometry(1, 1, 1);
var PLANE = new THREE.PlaneGeometry(1, 1);
var SPH = new THREE.SphereGeometry(0.5, 14, 10);
var GC = {};
var geoC = (k, f) => (GC[k] ??= f());
var clean = (g) => {
  let c = g.index ? g.toNonIndexed() : g.clone();
  for (const k of Object.keys(c.attributes)) if (!["position", "normal", "uv"].includes(k)) c.deleteAttribute(k);
  if (!c.attributes.uv) c.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(c.attributes.position.count * 2), 2));
  c.clearGroups();
  return c;
};
var _q = new THREE.Quaternion();
var _e = new THREE.Euler();
var _m = new THREE.Matrix4();
var Bag = class {
  parts = new Map();
  noShadow = new Set();
  sets = new Map();
  extra = [];
  stack = [new THREE.Matrix4()];
  get T() {
    return this.stack[this.stack.length - 1];
  }
  push(p, ry = 0, s = 1) {
    this.stack.push(this.T.clone().multiply(new THREE.Matrix4().compose(V(...p), _q.setFromEuler(_e.set(0, ry, 0)), V(s, s, s))));
    return this;
  }
  pop() {
    this.stack.pop();
    return this;
  }
  local(p, s, r = [0, 0, 0]) {
    return this.T.clone().multiply(_m.compose(V(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2])), V(...s)));
  }
  geo(m, g, p, s = [1, 1, 1], r = [0, 0, 0]) {
    const c = clean(g);
    c.applyMatrix4(this.local(p, s, r));
    const uv = m.userData.uv;
    if (uv) boxUV(c, uv);
    if (!this.parts.has(m)) this.parts.set(m, []);
    this.parts.get(m).push(c);
    return this;
  }
  box(m, p, s, r) {
    return this.geo(m, BOX, p, s, r);
  }
  rbox(m, p, s, rad = 0.02, r) {
    const k = s.map((v) => v.toFixed(3)).join(",") + rad;
    return this.geo(
      m,
      geoC("rb" + k, () => new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(rad, Math.min(...s) / 2 - 0.001))),
      p,
      [1, 1, 1],
      r,
    );
  }
  cyl(m, p, rt, rb, h, seg = 16, r) {
    const k = (rt / Math.max(rb, 1e-4)).toFixed(3) + "_" + seg;
    return this.geo(
      m,
      geoC("cy" + k, () => new THREE.CylinderGeometry(rt / Math.max(rb, 1e-4), 1, 1, seg)),
      p,
      [rb, h, rb],
      r,
    );
  }
  sph(m, p, s, r) {
    return this.geo(m, SPH, p, typeof s === "number" ? [s, s, s] : s, r);
  }
  plane(m, p, w, h, r) {
    return this.geo(m, PLANE, p, [w, h, 1], r);
  }
  tube(m, a, b, rad, seg = 8) {
    const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      len = d.length(),
      q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()),
      e = new THREE.Euler().setFromQuaternion(q);
    return this.geo(
      m,
      geoC("tb" + seg, () => new THREE.CylinderGeometry(1, 1, 1, seg)),
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      [rad, len, rad],
      [e.x, e.y, e.z],
    );
  }
  flat(m) {
    this.noShadow.add(m);
    return this;
  }
  inst(g, m, p, s, r = [0, 0, 0], col = "#ffffff", shadow = false) {
    const k = g.uuid + m.uuid;
    let S = this.sets.get(k);
    if (!S) this.sets.set(k, (S = { g, m, mats: [], cols: [], shadow }));
    if (S.mats.length > 6e4) throw new Error("Bag.inst: runaway instance count");
    S.mats.push(this.local(p, typeof s === "number" ? [s, s, s] : s, r));
    S.cols.push(new THREE.Color(col));
    return this;
  }
  add(o) {
    o.applyMatrix4(this.T);
    this.extra.push(o);
    return this;
  }
  build() {
    const G = new THREE.Group();
    for (const [m, gs] of this.parts) {
      const g = mergeGeometries(gs, false);
      if (!g) continue;
      g.computeBoundingSphere();
      const me = new THREE.Mesh(g, m);
      const sh = !this.noShadow.has(m) && !m.transparent && !(m instanceof THREE.MeshBasicMaterial);
      me.castShadow = sh;
      me.receiveShadow = !(m instanceof THREE.MeshBasicMaterial);
      if (m.transparent) me.renderOrder = 2;
      G.add(me);
    }
    for (const S of this.sets.values()) {
      const im = new THREE.InstancedMesh(S.g, S.m, S.mats.length);
      S.mats.forEach((mm, i) => {
        im.setMatrixAt(i, mm);
        im.setColorAt(i, S.cols[i]);
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = S.shadow;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      G.add(im);
    }
    for (const o of this.extra) G.add(o);
    return G;
  }
};
export {
  Bag,
  FONT,
  M,
  N_BOX,
  N_CAN,
  N_RING,
  SERIF,
  boardTex,
  boxLabelTex,
  brickTex,
  canLabelTex,
  cardTex,
  chalkTex,
  cobbleTex,
  concTex,
  ctex,
  cv,
  dialTex,
  geoC,
  labelTex,
  meridianTex,
  mirrorTex,
  once,
  paperTex,
  plaqueTex,
  posterTex,
  ringLabelTex,
  rnd,
  sidePanelTex,
  signTex,
  stoneTex,
  streetViewTex,
  stripeTex,
  stuccoTex,
  tagTex,
  winShopTex,
  winUpTex,
};
