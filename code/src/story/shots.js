const c = (x, y, z, r, az, el, fov, size = "FS") => ({ sub: `pos:${x},${y},${z},${r}`, size, az, el, fov });
const B = [
  ["enter", "sal", c(0.1, 1.2, 3.4, 1.3, 180, 3, 58), 0, 1.03, 3, 0],
  ["free", "sal", c(-2.1, 1.12, -3.65, 0.8, 14, 6, 46), 3.15, 1.1, 4, 0],
  ["beer", "sal", c(-0.35, 1.35, -3.4, 0.62, 180, 3, 68), 4.36, 1.05, -4, 0],
  ["eat", "sal", c(-2.38, 1.34, -3.2, 0.42, 180, 5, 52), 6.55, 1.07, 4, 0],
  ["salty", "sal", c(-2.65, 1.25, -4, 0.52, 6, 8, 46), 8.88, 1.1, -5, 0],
  ["purpose", "sal", c(-0.45, 1.27, -4.55, 0.62, -4, 9, 44), 11.42, 1.08, 3, 0],
  ["thirsty", "sal", c(-0.57, 1.45, -3.18, 0.42, 180, 3, 52), 12.68, 1.1, -3, 0],
  ["beers", "sal", c(-0.35, 1.35, -3.4, 0.62, 180, 3, 68), 14.27, 1.05, 4, 0],
  ["broke", "sal", c(-0.35, 1.35, -3.4, 0.62, 180, 3, 68), 15.72, 1.04, -4, 0],
  ["out", "sal", c(0.15, 1.15, 2.6, 1.3, 180, 3, 58), 17.95, 1.03, 3, 0],
];
const END = 20.3;
const PLACE_TOD = { sal: "shopin" };
const NIGHT = { sal: 0 };
const INTERIOR_P = { sal: true };
const SHOTS = B.map(([name, place, cam, start, push, arc, crane], i) => ({
  name,
  place,
  cam,
  start,
  len: (i + 1 < B.length ? B[i + 1][3] : END) - start,
  push,
  arc,
  crane,
}));
const shotByName = (n) => SHOTS.find((s) => s.name === n);
export { END, INTERIOR_P, NIGHT, PLACE_TOD, SHOTS, shotByName };
