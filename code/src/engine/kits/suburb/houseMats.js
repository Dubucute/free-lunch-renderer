import * as THREE from "three";
import { layers, blotch, specks, wrap, R, shade, gray, pbr } from "./matlib";
var rr = (r, a, b) => a + (b - a) * r();
var fin = (L, n) => {
  const p = pbr(L, n, 1, 1);
  p.map.userData.pbr = { n: p.normalMap, r: p.roughnessMap };
  return p.map;
};
var cache = {};
var once = (k, f) => (cache[k] ??= f());
function woodGrain(tone, figure = "oak", seed = 3) {
  return once("wood" + tone + figure + seed, () => {
    const L = layers(512, 512, 0.55, 0.45),
      { g, hg, rg } = L,
      r = R(seed + tone.length * 7);
    g.fillStyle = tone;
    g.fillRect(0, 0, 512, 512);
    const nb = figure === "pine" ? 3 : 4,
      bw = 512 / nb;
    for (let b = 0; b < nb; b++) {
      const k = (r() - 0.5) * 0.09;
      g.fillStyle = shade(tone, k);
      g.fillRect(b * bw, 0, bw, 512);
      const lines = figure === "walnut" ? 60 : figure === "oak" ? 48 : 34,
        dark = shade(tone, figure === "pine" ? -0.16 : -0.12),
        light = shade(tone, 0.07);
      for (let i = 0; i < lines; i++) {
        const x0 = b * bw + r() * bw,
          amp = rr(r, 2, figure === "walnut" ? 14 : 9),
          fr = rr(r, 0.006, 0.02),
          ph = r() * 7;
        g.strokeStyle = r() > 0.35 ? dark : light;
        g.globalAlpha = rr(r, 0.12, figure === "pine" ? 0.5 : 0.32);
        g.lineWidth = rr(r, 0.6, figure === "pine" ? 3.5 : 2);
        g.beginPath();
        for (let y = 0; y <= 512; y += 8) {
          const x = x0 + Math.sin(y * fr + ph) * amp + Math.sin(y * fr * 3.1 + ph) * amp * 0.25;
          y ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
        hg.strokeStyle = "rgb(70,70,70)";
        hg.globalAlpha = 0.25;
        hg.lineWidth = 1;
        hg.beginPath();
        for (let y = 0; y <= 512; y += 8) {
          const x = x0 + Math.sin(y * fr + ph) * amp;
          y ? hg.lineTo(x, y) : hg.moveTo(x, y);
        }
        hg.stroke();
      }
      g.globalAlpha = 1;
      hg.globalAlpha = 1;
      if (figure === "oak")
        for (let i = 0; i < 30; i++) {
          g.fillStyle = `rgba(255,235,200,${rr(r, 0.05, 0.14)})`;
          g.fillRect(b * bw + r() * bw, r() * 512, rr(r, 2, 5), rr(r, 8, 22));
        }
      if (r() < (figure === "pine" ? 0.9 : 0.4)) {
        const kx = b * bw + rr(r, 15, bw - 15),
          ky = r() * 512,
          kr = rr(r, 5, figure === "pine" ? 12 : 7);
        for (let q = 5; q > 0; q--) {
          g.strokeStyle = shade(tone, -0.05 * q);
          g.lineWidth = 1.5;
          g.beginPath();
          g.ellipse(kx, ky, kr + q * 3, kr * 1.8 + q * 5, 0, 0, 7);
          g.stroke();
        }
        g.fillStyle = shade(tone, -0.28);
        g.beginPath();
        g.ellipse(kx, ky, kr, kr * 1.5, 0, 0, 7);
        g.fill();
      }
      g.fillStyle = "rgba(20,10,4,0.45)";
      g.fillRect(b * bw, 0, 1.5, 512);
      hg.fillStyle = "rgb(30,30,30)";
      hg.fillRect(b * bw, 0, 2, 512);
      rg.fillStyle = gray(figure === "walnut" ? 0.32 : 0.4 + r() * 0.1);
      rg.fillRect(b * bw + 2, 0, bw - 2, 512);
    }
    for (let i = 0; i < 10; i++)
      blotch(L, r() * 512, r() * 512, rr(r, 60, 140), `rgba(${r() > 0.5 ? "255,240,215" : "40,20,8"},${rr(r, 0.04, 0.08)})`, null, "rgba(255,255,255,0.06)");
    specks(L, 2500, r, 1.2, () => "rgba(30,14,5,0.18)", -0.2);
    return fin(L, 1.6);
  });
}
function paintTex(c, seed = 5) {
  return once("paint" + c + seed, () => {
    const L = layers(256, 256, 0.5, 0.42),
      r = R(seed);
    L.g.fillStyle = c;
    L.g.fillRect(0, 0, 256, 256);
    specks(L, 9e3, r, 1.4, (q) => `rgba(${q() > 0.5 ? "255,255,255" : "0,0,0"},0.025)`, 0.06, 0.05);
    for (let i = 0; i < 8; i++)
      blotch(L, r() * 256, r() * 256, rr(r, 30, 80), `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},0.03)`, null, "rgba(255,255,255,0.05)");
    return fin(L, 0.6);
  });
}
function fabricTex(c, kind = "linen", seed = 7) {
  return once("fab" + c + kind + seed, () => {
    const L = layers(256, 256, 0.5, kind === "velvet" ? 0.7 : 0.95),
      { g, hg } = L,
      r = R(seed);
    g.fillStyle = c;
    g.fillRect(0, 0, 256, 256);
    if (kind === "boucle") specks(L, 7e3, r, 3.2, (q) => `rgba(${q() > 0.5 ? "255,255,255" : "0,0,0"},${0.05 + q() * 0.08})`, 0.5);
    else
      for (let y = 0; y < 256; y += 2)
        for (let x = 0; x < 256; x += 4) {
          const on = (x / 4 + y / 2) % 4 < 2;
          g.fillStyle = on ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";
          g.fillRect(x, y, 4, 2);
          hg.fillStyle = on ? "rgb(142,142,142)" : "rgb(118,118,118)";
          hg.fillRect(x, y, 4, 2);
        }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},0.05)`;
      g.fillRect(0, r() * 256, 256, rr(r, 1, 2));
    }
    if (kind === "velvet") for (let i = 0; i < 6; i++) blotch(L, r() * 256, r() * 256, rr(r, 40, 90), "rgba(255,255,255,0.07)", null, "rgba(0,0,0,0.12)");
    return fin(L, kind === "boucle" ? 2.2 : 1.2);
  });
}
function marbleTex(base = "#f1eee8", vein = "#9a948c", seed = 11) {
  return once("marble" + base + vein, () => {
    const L = layers(512, 512, 0.5, 0.18),
      { g } = L,
      r = R(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9; i++) {
      let x = r() * 512,
        y = 0;
      g.strokeStyle = vein;
      g.globalAlpha = rr(r, 0.15, 0.45);
      g.lineWidth = rr(r, 0.8, 3);
      g.beginPath();
      g.moveTo(x, y);
      while (y < 512) {
        x += (r() - 0.5) * 40;
        y += rr(r, 10, 30);
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 14; i++) blotch(L, r() * 512, r() * 512, rr(r, 40, 120), "rgba(200,195,188,0.12)");
    specks(L, 3e3, r, 1.2, () => "rgba(120,115,108,0.12)");
    return fin(L, 0.3);
  });
}
function brushedTex(c = "#c9ced6") {
  return once("brush" + c, () => {
    const L = layers(256, 256, 0.5, 0.3),
      { g, hg } = L,
      r = R(17);
    g.fillStyle = c;
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = r();
      g.fillStyle = `rgba(${v > 0.5 ? "255,255,255" : "0,0,0"},${0.04 + r() * 0.05})`;
      g.fillRect(0, y, 256, 1);
      hg.fillStyle = gray(0.45 + v * 0.1);
      hg.fillRect(0, y, 256, 1);
    }
    return fin(L, 0.4);
  });
}
function leatherTex(c) {
  return once("leather" + c, () => {
    const L = layers(256, 256, 0.5, 0.5),
      r = R(19);
    L.g.fillStyle = c;
    L.g.fillRect(0, 0, 256, 256);
    specks(L, 5e3, r, 2.4, (q) => `rgba(0,0,0,${0.03 + q() * 0.05})`, -0.4, 0.1);
    for (let i = 0; i < 10; i++) blotch(L, r() * 256, r() * 256, rr(r, 30, 70), "rgba(255,240,220,0.07)", null, "rgba(0,0,0,0.15)");
    return fin(L, 1.4);
  });
}
function boxUV(geo, size = 1, grainAlongLongest = true) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox,
    dx = bb.max.x - bb.min.x,
    dy = bb.max.y - bb.min.y,
    dz = bb.max.z - bb.min.z;
  const p = geo.attributes.position,
    n = geo.attributes.normal,
    uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      ax = Math.abs(n.getX(i)),
      ay = Math.abs(n.getY(i)),
      az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) {
      if (grainAlongLongest && dx > dz) {
        u = z;
        v = x;
      } else {
        u = x;
        v = z;
      }
    } else if (ax >= az) {
      if (grainAlongLongest && dz > dy) {
        u = y;
        v = z;
      } else {
        u = z;
        v = y;
      }
    } else {
      if (grainAlongLongest && dx > dy) {
        u = y;
        v = x;
      } else {
        u = x;
        v = y;
      }
    }
    uv[i * 2] = u / size;
    uv[i * 2 + 1] = v / size;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}
function oakFloorTex(tone = "#b48a5e", seed = 21) {
  return once("oakf" + tone + seed, () => {
    const S = 1024,
      L = layers(S, S, 0.62, 0.42),
      { g, hg, rg } = L,
      r = R(seed),
      nb = 10,
      bw = S / nb;
    for (let b = 0; b < nb; b++) {
      let y = -r() * 500;
      const x0 = b * bw;
      while (y < S) {
        const len = rr(r, 320, 760),
          k = (r() - 0.5) * 0.11,
          hue = (r() - 0.5) * 0.015;
        const c = new THREE.Color(tone);
        c.offsetHSL(hue, (r() - 0.5) * 0.06, k);
        const cs = "#" + c.getHexString();
        const seg = (yy, hh) => {
          g.fillStyle = cs;
          g.fillRect(x0, yy, bw, hh);
          rg.fillStyle = gray(rr(r, 0.34, 0.5));
          rg.fillRect(x0, yy, bw, hh);
        };
        seg(y, len);
        if (y + len > S) seg(y - S, len);
        if (y < 0) seg(y + S, len);
        const cat = r() < 0.4;
        for (let i = 0; i < 22; i++) {
          const gx = x0 + 3 + r() * (bw - 6),
            amp = rr(r, 0.5, 2.5),
            fr2 = rr(r, 0.004, 0.012),
            ph = r() * 7;
          g.strokeStyle = r() > 0.3 ? "rgba(70,40,18,1)" : "rgba(255,236,205,1)";
          g.globalAlpha = rr(r, 0.06, 0.16);
          g.lineWidth = rr(r, 0.6, 1.8);
          for (const off of [0, -S, S]) {
            g.beginPath();
            for (let yy = y; yy <= y + len; yy += 10) {
              const xx = gx + Math.sin(yy * fr2 + ph) * amp;
              yy === y ? g.moveTo(xx, yy + off) : g.lineTo(xx, yy + off);
            }
            g.stroke();
          }
        }
        if (cat) {
          const cx = x0 + bw / 2 + rr(r, -8, 8),
            cy = y + len * rr(r, 0.3, 0.7);
          g.globalAlpha = 0.13;
          g.strokeStyle = "rgba(80,45,20,1)";
          g.lineWidth = 1.2;
          for (let q = 1; q < 6; q++) {
            g.beginPath();
            g.ellipse(cx, cy, q * 7, q * 34, 0, 0, 7);
            g.stroke();
          }
        }
        g.globalAlpha = 1;
        for (const yy of [y, y + S, y - S]) {
          g.fillStyle = "rgba(40,22,10,0.55)";
          g.fillRect(x0, yy, bw, 2);
          hg.fillStyle = "rgb(25,25,25)";
          hg.fillRect(x0, yy, bw, 3);
        }
        y += len;
      }
      g.fillStyle = "rgba(35,18,8,0.5)";
      g.fillRect(x0, 0, 2, S);
      g.fillStyle = "rgba(255,240,215,0.12)";
      g.fillRect(x0 + 2, 0, 1.5, S);
      hg.fillStyle = "rgb(30,30,30)";
      hg.fillRect(x0, 0, 3, S);
      rg.fillStyle = gray(0.75);
      rg.fillRect(x0, 0, 3, S);
    }
    for (let i = 0; i < 10; i++)
      blotch(
        L,
        r() * S,
        r() * S,
        rr(r, 90, 220),
        `rgba(${r() > 0.5 ? "255,240,215" : "50,28,10"},0.05)`,
        null,
        r() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
      );
    specks(L, 1600, r, 1.3, () => "rgba(40,20,8,0.16)");
    return fin(L, 1.4);
  });
}
export { boxUV, brushedTex, fabricTex, leatherTex, marbleTex, oakFloorTex, paintTex, woodGrain };
