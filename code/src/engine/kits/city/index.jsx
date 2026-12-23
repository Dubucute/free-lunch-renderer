import { PLACES } from "./shops";
var Place = ({ id, ...p }) => {
  const C = PLACES[id];
  return C ? <C {...p} /> : null;
};
export { Place };
