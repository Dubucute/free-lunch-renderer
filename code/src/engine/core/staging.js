import * as THREE from "three";
import { shotAt, TOTAL, sm01 } from "./clock";
import { LEG_DROP } from "../chars/charparts";
import { stage } from "@story/stage";
var SEAT_Y = -0.07 + LEG_DROP;
function velocities(f, st) {
  const name = shotAt(f).name,
    nf = shotAt(f + 1).name === name && f + 1 < TOTAL ? f + 1 : f - 1,
    o = stage(nf),
    sgn = nf > f ? 1 : -1;
  return st.people.map((p, i) => {
    const q = o.people[i];
    if (!q || q.who !== p.who) return null;
    const v = new THREE.Vector3((q.p[0] - p.p[0]) * sgn, 0, (q.p[2] - p.p[2]) * sgn);
    return v.length() > 1 ? new THREE.Vector3() : v;
  });
}
export { stage, velocities };
