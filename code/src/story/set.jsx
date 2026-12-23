import { useMats } from "../engine/kits/grocery/store";
import { Place } from "../engine/kits/city";
import { shotAt } from "../engine/core/clock";
import { POS } from "./stage";
import { shotByName } from "./shots";
import { lunchSpread, barSign, mug, plate, SaltRain, Coins, popIn, Sparkle } from "./props";
const AUDIO = { voice: null, bed: null };
const useSetData = () => useMats();
const SetBefore = ({ f, tod }) => <Place id="saloon_in" f={f} tod={tod} night={0} />;
const SALT_AT = [-2.6, 1.42, -3.98];
const MUGS = [
  [-0.85, -3.72],
  [-0.98, -3.8],
  [-1.11, -3.72],
  [-0.915, -3.72],
  [-1.045, -3.72],
  [-0.98, -3.72],
];
function nMugs(n, t) {
  if (n === "beers") return 1 + [14.4, 14.75, 15.1, 15.45].filter((a) => t > a).length;
  if (n === "broke" || n === "out") return 6;
  if (n === "thirsty") return 1;
  return 0;
}
const SetAfter = ({ f }) => {
  const t = f / 30,
    n = shotAt(f).name,
    s = shotByName(n);
  if (!s) return null;
  const m = nMugs(n, t);
  return (
    <>
      {n !== "eat" && <primitive object={lunchSpread()} position={POS.spread} />}
      {n !== "eat" && n !== "salty" && <primitive object={barSign()} position={POS.sign} />}
      {n === "beer" && <primitive object={mug(true)} position={[0.3 - 0.75 * Math.min(1, Math.max(0, (t - 4.36) / 0.4)) ** 0.6, 1.12, -3.62]} />} {}
      {MUGS.slice(0, m).map(([x, z], i) => (
        <primitive
          key={i}
          object={mug(false)}
          position={[x, 1.12 + (i >= 3 ? 0.17 : 0), z]}
          scale={n === "beers" && i > 0 ? popIn(t, [14.4, 14.75, 15.1, 15.45][i - 1] ?? 0) : 1}
        />
      ))}
      {n === "free" && <Sparkle p={[POS.sign[0], 1.5, POS.sign[2] + 0.1]} t={t} t0={3.25} s={0.35} />}
      {n === "eat" && (
        <>
          <primitive object={plate()} position={[-2.38, 1.12, -3.66]} />
          <primitive object={mug(true)} position={[-2.66, 1.12, -3.78]} />
        </>
      )}
      {n === "salty" && <SaltRain p={[SALT_AT[0], SALT_AT[1], SALT_AT[2]]} t={t} t0={8.95} />}
      {n === "beers" && [14.4, 14.75, 15.1, 15.45].map((a, i) => <Sparkle key={i} p={[POS.regi[0], 1.75, POS.regi[2] + 0.1]} t={t} t0={a} s={0.14} />)}
      {n === "broke" && <Coins p={[POS.regi[0], 1.25, POS.regi[2] + 0.15]} t={t} t0={15.9} />}
    </>
  );
};
export { AUDIO, SetAfter, SetBefore, useSetData };
