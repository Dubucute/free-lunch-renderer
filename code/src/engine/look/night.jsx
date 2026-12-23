import { useMemo } from "react";
import * as THREE from "three";
import { LOOK_SKY, LOOK_NIGHT, XV } from "./look";
var R = (s) => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
var skyCache = new Map();
function nightSkyTex(tod) {
  if (skyCache.has(tod)) return skyCache.get(tod);
  const SK = LOOK_SKY[tod],
    N = LOOK_NIGHT[tod].sky,
    c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d"),
    r = R(91);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  SK.stops.forEach(([k, col]) => gr.addColorStop(k, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, 2048, 512);
  g.fillStyle = SK.stops[SK.stops.length - 1][1];
  g.fillRect(0, 512, 2048, 512);
  for (let i = 0; i < N.stars; i++) {
    const y = Math.pow(r(), 1.4) * 420,
      a = (0.35 + 0.65 * r()) * (1 - y / 470);
    const s = r() < 0.07 ? 2.6 : r() < 0.3 ? 1.7 : 1.1;
    g.fillStyle = `rgba(255,250,240,${a.toFixed(3)})`;
    g.beginPath();
    g.arc(r() * 2048, y, s, 0, 7);
    g.fill();
  }
  for (let k = 0; k < N.clouds; k++) {
    const x = r() * 2048,
      y = 230 + r() * 200,
      w = 90 + r() * 160;
    for (let j = 0; j < 7; j++) {
      const cx = x + (r() - 0.5) * w * 1.5,
        cy = y + (r() - 0.5) * w * 0.18,
        rr = w * (0.25 + r() * 0.25);
      const rg = g.createRadialGradient(cx, cy, 0, cx, cy, rr);
      rg.addColorStop(0, N.cloud);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = rg;
      g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    }
  }
  if (N.moon) {
    const [u, v, rad] = N.moon,
      mx = u * 2048,
      my = v * 1024;
    for (const [rr, a] of [
      [rad * 7, 0.1],
      [rad * 3.2, 0.22],
      [rad * 1.6, 0.35],
    ]) {
      const rg = g.createRadialGradient(mx, my, rad * 0.8, mx, my, rr);
      rg.addColorStop(0, `rgba(200,205,255,${a})`);
      rg.addColorStop(1, "rgba(200,205,255,0)");
      g.fillStyle = rg;
      g.fillRect(mx - rr, my - rr, rr * 2, rr * 2);
    }
    g.fillStyle = N.moonColor;
    g.beginPath();
    g.arc(mx, my, rad, 0, 7);
    g.fill();
    g.fillStyle = "rgba(170,175,220,0.35)";
    for (const [dx, dy, q] of [
      [-0.3, -0.2, 0.22],
      [0.32, 0.25, 0.17],
      [0.12, -0.4, 0.1],
      [-0.15, 0.38, 0.12],
    ]) {
      g.beginPath();
      g.arc(mx + dx * rad, my + dy * rad, q * rad, 0, 7);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  skyCache.set(tod, t);
  return t;
}
var domeGeo = new THREE.SphereGeometry(1, 48, 24);
var NightSky = ({ tod, cam, r = 260 }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ map: nightSkyTex(tod), side: THREE.BackSide, fog: false, toneMapped: false }), [tod]);
  return <mesh geometry={domeGeo} material={m} position={[cam.x, cam.y * 0.2 - 8, cam.z]} scale={r} renderOrder={-10} frustumCulled={false} />;
};
var glowTex = (() => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.25, "rgba(255,255,255,0.5)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
export { NightSky };
