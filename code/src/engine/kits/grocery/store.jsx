import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LOOK_RAMP as ramp, lookToon, LOOK_PREM } from "../../look/look";
import {
  drawTiles,
  drawWallpaper,
  drawWire,
  drawAwning,
  drawValance,
  drawCalendar,
  drawCoin,
  drawBulb,
  drawWood,
  drawBrick,
  drawMatcap,
  drawTin,
  drawAsphalt,
  drawSidewalk,
  drawBurlap,
  drawCanLabel,
  drawBoxLabel,
  drawPrices,
  drawPlaque,
  drawChalk,
  drawDay,
  drawDisplay,
  drawInterior,
  drawSkyBack,
  drawPegboard,
  drawRegister,
  drawTag,
  drawDial,
  drawClock,
  drawBarrelEnd,
} from "../../look/draw";
import { shotAt, ease, pop, V } from "../../core/clock";
import { CART_K } from "../../chars/charparts";
import { MOOD } from "@story/look";
var moodAt = MOOD;
var cylS = new THREE.CylinderGeometry(1, 1, 1, 10);
var sph = new THREE.SphereGeometry(1, 10, 8);
var cyl16 = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
var sph12 = new THREE.SphereGeometry(0.5, 12, 9);
var cone = new THREE.CylinderGeometry(0.3, 1, 1, 18, 1, true);
var _m4 = new THREE.Matrix4();
var _q4 = new THREE.Quaternion();
var _e4 = new THREE.Euler();
var toon = lookToon;
var useMats = () =>
  useMemo(() => {
    const wp = drawWallpaper(1.333);
    wp.repeat.set(6, 1);
    const wpS = drawWallpaper(2);
    wpS.repeat.set(9, 1);
    const tiles = drawTiles();
    tiles.repeat.set(8, 18);
    const wireT = drawWire(),
      brick = drawBrick();
    brick.repeat.set(8.2, 4.6);
    const mc = (k) => new THREE.MeshMatcapMaterial({ matcap: drawMatcap(k) });
    const wd = (c, o = {}, rx = 1, ry = 1) => {
      const t = drawWood(c, o);
      t.repeat.set(rx, ry);
      return toon({ map: t });
    };
    const plq = (l, o = {}) => toon({ map: drawPlaque(l, o), emissive: "#3a2410" });
    const planks = drawWood("#a87a48", { planks: 5, seed: 8 });
    planks.repeat.set(3, 3.6);
    const workWall = drawWood("#8a6a48", { planks: 6, vertical: true, seed: 17 });
    workWall.repeat.set(3, 1);
    const asphalt = drawAsphalt(LOOK_PREM.asphalt);
    asphalt.repeat.set(10, 4);
    const walk = drawSidewalk();
    walk.repeat.set(10, 3);
    const tin = drawTin();
    tin.repeat.set(8, 18);
    const prices = drawPrices();
    const mats = {
      floor: toon({ map: tiles }),
      wall: toon({ map: wp }),
      wallS: toon({ map: wpS }),
      wood: wd("#a86f3e", { planks: 4, seed: 1 }),
      woodD: wd("#6e3b22", { planks: 3, seed: 2 }),
      shelf: wd("#c98a4a", { planks: 4, vertical: true, seed: 3 }, 4, 1),
      shelfBoard: wd("#d29a58", { planks: 2, vertical: true, seed: 5 }, 1, 6),
      crate: wd("#c79a5c", { planks: 3, seed: 14 }),
      woodFrame: wd("#9a6a3c", { planks: 2, seed: 7 }),
      woodFloor: toon({ map: planks }),
      workWall: toon({ map: workWall }),
      chrome: mc("chrome"),
      brass: mc("brass"),
      rubber: toon({ color: "#2a2430" }),
      tire: toon({ color: "#1f1a26" }),
      wire: new THREE.MeshToonMaterial({ gradientMap: ramp, map: wireT, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: "#ffffff" }),
      facade: toon({ map: brick }),
      brickS: toon({ map: drawBrick("#a84a2a", "#cdbb98") }),
      trim: toon({ color: "#f2e3c0" }),
      stone: toon({ color: "#d8cdb4" }),
      green: toon({ color: "#2e5a4a" }),
      greenD: toon({ color: "#234639" }),
      iron: toon({ color: "#2e2a33" }),
      glass: new THREE.MeshBasicMaterial({ map: drawInterior(), color: new THREE.Color(0.9, 0.85, 0.8) }),
      street: toon({ map: asphalt }),
      walk: toon({ map: walk }),
      curb: toon({ color: "#b8ad98" }),
      roof: toon({ color: "#4a4650" }),
      counter: wd("#7a3b22", { planks: 3, seed: 21 }),
      counterTop: toon({ color: "#4a2416" }),
      counterP: wd("#8d4a2a", { planks: 2, seed: 22 }),
      register: toon({ color: "#b8b0a0" }),
      lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.5, 0.9), toneMapped: true }),
      shade: toon({ color: "#2f6f73", side: THREE.DoubleSide }),
      cloth: toon({ color: "#b2391f" }),
      cream: toon({ color: "#f4ecd2" }),
      red: toon({ color: "#c8432a" }),
      tin: toon({ map: tin }),
      blob: new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.28, depthWrite: false }),
      dust: new THREE.MeshBasicMaterial({ color: "#f6ead0", transparent: true, opacity: 0.7, depthWrite: false }),
      awning: toon({ map: drawAwning(), side: THREE.DoubleSide }),
      valance: toon({ map: drawValance(), side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 }),
      sign: plq(
        [
          ["GROCERY", 3, "#f6e7b4"],
          ["FRESH  ·  CANNED  ·  DRY GOODS", 0.8, "#e9b64a"],
        ],
        { w: 1024, h: 288, bg: "#27493f", border: "#c8432a", inner: "#e9b64a", rivets: true },
      ),
      sign2: plq(
        [
          ["OKLAHOMA CITY", 1.2, "#f2e3c0"],
          ["1937", 1.6, "#f2e3c0"],
        ],
        { w: 512, h: 640, bg: "#2f6f73", border: "#f2e3c0" },
      ),
      chalk: toon({ map: drawChalk() }),
      open: plq([["OPEN", 1, "#f6e7b4"]], { w: 256, h: 128, bg: "#b2391f", border: "#f6e7b4" }),
      help: toon({
        map: drawPlaque(
          [
            ["HELP WANTED", 1, "#b2391f"],
            ["CART PUSHERS", 1, "#b2391f"],
            ["APPLY WITHIN", 0.6, "#241726"],
          ],
          { w: 1024, h: 512, bg: "#f2e3c0", border: "#b2391f", inner: "#241726" },
        ),
      }),
      doormat: plq([["WELCOME", 1, "#f2e3c0"]], { w: 512, h: 256, bg: "#7a2a22", border: "#f2e3c0" }),
      ad: [
        plq(
          [
            ["COFFEE", 2, "#f6e7b4"],
            ["FRESH ROASTED  25¢ LB", 0.8, "#f6e7b4"],
          ],
          { w: 1024, h: 384, bg: "#b2391f", border: "#f6e7b4", rivets: true },
        ),
        plq(
          [
            ["FRESH BREAD", 1.6, "#b2391f"],
            ["BAKED DAILY", 1, "#241726"],
          ],
          { w: 1024, h: 384, bg: "#f2e3c0", border: "#b2391f", inner: "#b2391f" },
        ),
        plq(
          [
            ["IN GOD WE TRUST", 1, "#f6e7b4"],
            ["ALL OTHERS PAY CASH", 1, "#e9b64a"],
          ],
          { w: 1024, h: 384, bg: "#27493f", border: "#e9b64a" },
        ),
        plq(
          [
            ["ICE COLD", 1, "#f6e7b4"],
            ["SODA  5¢", 1.5, "#f6e7b4"],
          ],
          { w: 1024, h: 384, bg: "#2a5f9a", border: "#f6e7b4", rivets: true },
        ),
        plq(
          [
            ["FLOUR · SUGAR", 1, "#241726"],
            ["SALT · LARD", 1, "#b2391f"],
          ],
          { w: 1024, h: 384, bg: "#e9b64a", border: "#241726" },
        ),
        plq(
          [
            ["TEA", 2, "#f6e7b4"],
            ["ORANGE PEKOE", 0.8, "#f6e7b4"],
          ],
          { w: 1024, h: 384, bg: "#2f6f73", border: "#f6e7b4" },
        ),
      ],
      day: new THREE.MeshBasicMaterial({ map: drawDay(), color: new THREE.Color(1.25, 1.2, 1.1) }),
      disp: new THREE.MeshBasicMaterial({ map: drawDisplay(), color: new THREE.Color(0.95, 0.9, 0.85) }),
      sky: new THREE.MeshBasicMaterial({ map: drawSkyBack(), fog: false }),
      peg: toon({ map: drawPegboard() }),
      dial: toon({ map: drawDial() }),
      clock: toon({ map: drawClock() }),
      regKeys: toon({ map: drawRegister() }),
      regTag: new THREE.MeshBasicMaterial({ map: drawTag() }),
      barrel: toon({ map: drawBarrelEnd() }),
      burlap: toon({ map: drawBurlap() }),
      canLab: toon({ map: drawCanLabel() }),
      boxLab: toon({ map: drawBoxLabel() }),
      plain: toon({ color: "#fff" }),
      prices: toon({ map: prices, transparent: true, alphaTest: 0.5 }),
      apple: toon({ color: "#d83a2a" }),
      orange: toon({ color: "#f2992a" }),
      cabbage: toon({ color: "#7aa04a" }),
      bread: toon({ color: "#d9a04a" }),
      bottle: toon({ color: "#5b9aa0" }),
      paint: toon({ color: "#2f6f73" }),
      weed: new THREE.MeshToonMaterial({ gradientMap: ramp, color: "#a8783a", wireframe: true }),
      weedS: toon({ color: "#8a5a28" }),
      coin: new THREE.MeshBasicMaterial({ map: drawCoin(), transparent: true, alphaTest: 0.5 }),
      bulb: new THREE.MeshBasicMaterial({ map: drawBulb(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }),
      cal: [1, 2, 3].map((d) => toon({ map: drawCalendar(d) })),
    };
    return mats;
  }, []);
var box = new THREE.BoxGeometry(1, 1, 1);
var cyl = new THREE.CylinderGeometry(1, 1, 1, 14);
var plane = new THREE.PlaneGeometry(1, 1);
var circ = new THREE.CircleGeometry(1, 24);
var weedG = [
  new THREE.IcosahedronGeometry(0.2, 1),
  new THREE.TorusGeometry(0.2, 0.012, 4, 14),
  new THREE.TorusGeometry(0.19, 0.012, 4, 14),
  new THREE.TorusGeometry(0.21, 0.012, 4, 14),
];
export { moodAt, useMats };
