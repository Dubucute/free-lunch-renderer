import React from "react";
import { Bag } from "./shop_lib";
import { shellInterior, InLights } from "./shop_shell";
import { SALOON } from "./shop_saloon";
var built = (k, f) => React.useMemo(f, [k]);
function makeIn(d, id) {
  return ({ night }) => {
    const n = night > 0.5;
    const [S, g] = built(id + "_in" + n, () => {
      const S2 = d.spec(),
        b = new Bag();
      shellInterior(b, S2, { backdrop: true, night: n });
      d.inside(b, S2, n);
      return [S2, b.build()];
    });
    const X = d.inLights;
    return (
      <group>
        <primitive object={g} />
        <InLights S={S} warm={d.warm ?? 1} day={d.day ?? 1} />
        {X && <X S={S} night={n} />}
      </group>
    );
  };
}
var PLACES = { saloon_in: makeIn(SALOON, "saloon") };
export { PLACES };
