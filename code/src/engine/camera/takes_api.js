var U = (at, sub, size, az, el, fov, o = {}) => ({ at, sub: Array.isArray(sub) ? sub : [sub], size, az, el, fov, ...o });
var K = U;
export { K };
