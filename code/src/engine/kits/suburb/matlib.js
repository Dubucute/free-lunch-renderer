import * as THREE from "three";
var cv = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
};
var R = (s) => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
var shade = (hex, k) => {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, k);
  return "#" + c.getHexString();
};
var hsl = (hex, dh, ds, dl) => {
  const c = new THREE.Color(hex);
  c.offsetHSL(dh, ds, dl);
  return "#" + c.getHexString();
};
var gray = (v) => {
  const n = Math.max(0, Math.min(255, Math.round(v * 255)));
  return `rgb(${n},${n},${n})`;
};
var seedOf = (s) => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483e3;
  return h + 1;
};
function layers(w, h, height0 = 0.5, rough0 = 0.8) {
  const [c, g] = cv(w, h),
    [hc, hg] = cv(w, h),
    [rc, rg] = cv(w, h);
  hg.fillStyle = gray(height0);
  hg.fillRect(0, 0, w, h);
  rg.fillStyle = gray(rough0);
  rg.fillRect(0, 0, w, h);
  return { w, h, c, hc, rc, g, hg, rg };
}
function wrap(L, x, y, rx, ry, fn) {
  for (const ox of [-L.w, 0, L.w])
    for (const oy of [-L.h, 0, L.h]) {
      if (x + ox + rx < 0 || x + ox - rx > L.w || y + oy + ry < 0 || y + oy - ry > L.h) continue;
      fn(ox, oy);
    }
}
function blotch(L, x, y, rad, col, hcol = null, rcol = null) {
  wrap(L, x, y, rad, rad, (ox, oy) => {
    for (const [g, s] of [
      [L.g, col],
      [L.hg, hcol],
      [L.rg, rcol],
    ]) {
      if (!s) continue;
      const m = s
          .match(/rgba?\(([^)]+)\)/)[1]
          .split(",")
          .map(Number),
        a = m.length > 3 ? m[3] : 1;
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, `rgba(${m[0]},${m[1]},${m[2]},${a})`);
      gr.addColorStop(1, `rgba(${m[0]},${m[1]},${m[2]},0)`);
      g.fillStyle = gr;
      g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  });
}
function specks(L, n, r, size, col, hv = 0, rv = 0) {
  for (let i = 0; i < n; i++) {
    const x = r() * L.w,
      y = r() * L.h,
      s = size * (0.6 + r() * 0.9);
    const cc = col(r);
    wrap(L, x, y, s, s, (ox, oy) => {
      if (cc) {
        L.g.fillStyle = cc;
        L.g.fillRect(x + ox, y + oy, s, s);
      }
      if (hv) {
        L.hg.fillStyle = `rgba(${hv > 0 ? 255 : 0},${hv > 0 ? 255 : 0},${hv > 0 ? 255 : 0},${Math.abs(hv)})`;
        L.hg.fillRect(x + ox, y + oy, s, s);
      }
      if (rv) {
        L.rg.fillStyle = `rgba(${rv > 0 ? 255 : 0},${rv > 0 ? 255 : 0},${rv > 0 ? 255 : 0},${Math.abs(rv)})`;
        L.rg.fillRect(x + ox, y + oy, s, s);
      }
    });
  }
}
function mk(c, srgb, rx, ry) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
function normalFrom(hc, strength) {
  const w = hc.width,
    h = hc.height,
    src = hc.getContext("2d").getImageData(0, 0, w, h).data,
    [nc, ng] = cv(w, h),
    out = ng.createImageData(w, h),
    o = out.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1) - (H(x - 1, y - 1) + 2 * H(x - 1, y) + H(x - 1, y + 1));
      const dy = H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1) - (H(x - 1, y - 1) + 2 * H(x, y - 1) + H(x + 1, y - 1));
      let nx = -dx * strength,
        ny = dy * strength,
        nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l;
      ny /= l;
      nz /= l;
      const i = (y * w + x) * 4;
      o[i] = (nx * 0.5 + 0.5) * 255;
      o[i + 1] = (ny * 0.5 + 0.5) * 255;
      o[i + 2] = (nz * 0.5 + 0.5) * 255;
      o[i + 3] = 255;
    }
  ng.putImageData(out, 0, 0);
  return nc;
}
function pbr(L, nStrength = 2.5, rx = 1, ry = 1) {
  return { map: mk(L.c, true, rx, ry), normalMap: mk(normalFrom(L.hc, nStrength), false, rx, ry), roughnessMap: mk(L.rc, false, rx, ry) };
}
var envCache = {};
function envTex(night) {
  const key = night ? "n" : "d";
  if (envCache[key]) return envCache[key];
  const [c, g] = cv(256, 128),
    r = R(5);
  const grd = g.createLinearGradient(0, 0, 0, 128);
  if (night) {
    grd.addColorStop(0, "#0a1330");
    grd.addColorStop(0.5, "#2b3d6b");
    grd.addColorStop(0.62, "#3c4c78");
    grd.addColorStop(0.66, "#141a28");
    grd.addColorStop(1, "#0b0e16");
  } else {
    grd.addColorStop(0, "#4f93e0");
    grd.addColorStop(0.45, "#bcd8f2");
    grd.addColorStop(0.55, "#f2f6fa");
    grd.addColorStop(0.58, "#8a8f86");
    grd.addColorStop(1, "#4b4f48");
  }
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 128);
  if (night) {
    for (let i = 0; i < 14; i++) {
      const x = r() * 256;
      g.fillStyle = "rgba(255,190,110,0.8)";
      g.fillRect(x, 74 + r() * 5, 3 + r() * 4, 3);
    }
    g.fillStyle = "rgba(235,240,255,0.9)";
    g.beginPath();
    g.arc(150, 40, 6, 0, 7);
    g.fill();
  } else {
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath();
    g.arc(70, 34, 9, 0, 7);
    g.fill();
    for (let i = 0; i < 5; i++) {
      g.fillStyle = "rgba(255,255,255,0.7)";
      g.fillRect(r() * 256, 25 + r() * 35, 20 + r() * 30, 6);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.mapping = THREE.EquirectangularReflectionMapping;
  return (envCache[key] = t);
}
export { R, blotch, envTex, gray, hsl, layers, pbr, seedOf, shade, specks, wrap };
