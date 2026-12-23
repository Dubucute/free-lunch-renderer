import { K } from "../engine/camera/takes_api";
import { SHOTS } from "./shots";
import { SPEED } from "./timeline";
const PROPS = {};
const TAKES = SHOTS.map((s) => ({
  name: s.name,
  why: s.place + " / " + s.name,
  keys: [
    K(s.start / SPEED, [s.cam.sub], s.cam.size ?? "FS", s.cam.az, s.cam.el, s.cam.fov, { push: s.push, arc: s.arc, crane: s.crane, ease: "io", hand: 0.3 }),
  ],
}));
const KICKS = [
  { t: 2.2, a: 0.5, z: 0.012 },
  { t: 3.3, a: 0.6, z: 0.015 },
  { t: 4.75, a: 0.5, z: 0.01 },
  { t: 9.95, a: 0.6, z: 0.015 },
  { t: 11.55, a: 0.5, z: 0.012 },
  { t: 13.3, a: 0.5, z: 0.012 },
  { t: 14.45, a: 0.35, z: 0.006 },
  { t: 14.8, a: 0.35, z: 0.006 },
  { t: 15.15, a: 0.35, z: 0.006 },
].map((k) => ({ ...k, t: k.t / SPEED }));
const WHIPS = [];
const FLASHES = [];
export { FLASHES, KICKS, PROPS, TAKES, WHIPS };
