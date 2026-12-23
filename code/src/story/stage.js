import { TOTAL, shotAt } from "../engine/core/clock";
import { seq } from "../engine/chars/rig";
import { shotByName } from "./shots";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const POS = {
  cow: [-1.95, 0, -3.15],
  cow2: [-0.57, 0.3, -3.18],
  bar: [0.9, 0.32, -4.4],
  till: [0.38, 0.32, -4.4],
  spread: [-2.3, 1.12, -3.78],
  sign: [-2.35, 1.12, -4.12],
  regi: [0.35, 1.12, -3.96],
};
function stage(f) {
  const sh = shotAt(f),
    s = shotByName(sh.name),
    lf = sh.lf,
    t = f / 30,
    T = (sec) => Math.round((sec - s.start) * 30);
  const P = [],
    add = (p) => P.push({ seed: P.length + 1, ...p });
  switch (sh.name) {
    case "enter": {
      const k = cl((t - 0.05) / 2.9),
        p = lerp3([-0.05, 0, 5], [0.15, 0, 3], k);
      add({ who: "cowboy", p, act: k < 1 ? "tiredWalk" : "idle", expr: t < 1.9 ? "tired" : "shock", dir: 1 });
      break;
    }
    case "free":
      add({
        who: "cowboy",
        p: [-1.95, 0, -3.15],
        ...seq(lf, [
          [0, "idle", "shock"],
          [T(3.6), "idle", "grin"],
        ]),
        look: 0.15,
        gaze: [POS.spread[0], 1.2, POS.spread[2]],
      });
      break;
    case "beer":
      add({
        who: "bartender",
        p: POS.bar,
        view: "back",
        ...seq(lf, [
          [0, "idle", "smirk"],
          [T(4.3), "serve", "smirk"],
          [T(4.9), "idle", "smug"],
        ]),
        talk: t < 6.1,
        gaze: POS.cow,
      });
      add({
        who: "cowboy",
        p: POS.cow2,
        sit: true,
        ...seq(lf, [
          [0, "idle", "happy"],
          [T(5.34), "nod", "grin"],
        ]),
        gaze: [-0.12, 1.2, -3.62],
      });
      break;
    case "eat":
      add({ who: "cowboy2", p: [-2.41, 0.3, -2.97], sit: true, ...seq(lf, [[0, "eat", "happy"]]), item: "fork", gaze: "cam" });
      break;
    case "salty":
      add({ who: "bartender", p: [-3, 0.6, -4.38], ...seq(lf, [[0, "salt", "smirk"]]), item: "salt", gaze: [POS.spread[0], 1.15, POS.spread[2]] });
      break;
    case "purpose":
      add({
        who: "bartender",
        p: [-0.45, 0.55, -4.6],
        ...seq(lf, [
          [0, "idle", "smirk"],
          [T(11.5), "idle", "wink"],
        ]),
        gaze: "cam",
      });
      break;
    case "thirsty":
      add({
        who: "cowboy",
        p: POS.cow2,
        sit: true,
        ...seq(lf, [
          [0, "idle", "worried"],
          [T(13.2), "tired", "shock"],
        ]),
        sweat: true,
        gaze: "cam",
      });
      break;
    case "beers":
      add({ who: "cowboy2", p: POS.cow2, sit: true, ...seq(lf, [[0, "drink", "closed"]]), item: "mug", sweat: t < 14.9, gaze: POS.bar });
      add({ who: "bartender", p: POS.till, view: "back", ...seq(lf, [[0, "idle", "grin"]]), gaze: POS.cow2 });
      break;
    case "broke":
      add({
        who: "cowboy",
        p: POS.cow2,
        sit: true,
        ...seq(lf, [
          [0, "shakeOut", "shock"],
          [T(17), "shakeOut", "sad"],
        ]),
        item: "purse",
        sweat: true,
        gaze: [POS.cow2[0] + 0.4, 1.4, POS.cow2[2]],
      });
      add({ who: "bartender", p: POS.till, view: "back", ...seq(lf, [[0, "idle", "grin"]]), gaze: POS.cow2 });
      break;
    case "out": {
      const W = [
          [0.2, 0, -1],
          [0.3, 0, 1.2],
          [-0.15, 0, 2.6],
          [-0.05, 0, 4.2],
        ],
        k = cl((t - 17.95) / 2.3) * (W.length - 1),
        i = Math.min(W.length - 2, Math.floor(k));
      add({ who: "cowboy", p: lerp3(W[i], W[i + 1], k - i), act: k < W.length - 1 ? "walk" : "idle", pace: 1.05, expr: "sad", view: "back" });
      break;
    }
  }
  return { people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0 };
}
export { POS, TOTAL, shotAt, stage };
