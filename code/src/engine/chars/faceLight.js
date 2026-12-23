import * as THREE from "three";
import { XV, LOOK_FACE } from "../look/look";
var FACE_LIGHT = {
  day: { lit: [1.02, 1.02, 0.92], rim: [0.68, 0.62, 0.6], cast: [0.78, 0.73, 0.71], castRim: [0.66, 0.6, 0.58], shape: [-0.7, 0.5, 0.5, 0.5] },
  indoor: { lit: [1.02, 1.02, 0.92], rim: [0.68, 0.62, 0.6], cast: [0.78, 0.73, 0.71], castRim: [0.66, 0.6, 0.58], shape: [-0.7, 0.5, 0.5, 0.5] },
  shopin: { lit: [1.02, 1.02, 0.92], rim: [0.68, 0.62, 0.6], cast: [0.78, 0.73, 0.71], castRim: [0.66, 0.6, 0.58], shape: [-0.7, 0.5, 0.5, 0.5] },
  night: { lit: [0.93, 0.92, 0.98], rim: [0.74, 0.72, 0.84], cast: [0.7, 0.68, 0.8], castRim: [0.6, 0.58, 0.72], shape: [-0.7, 0.5, 0.5, 0.5] },
};
var WORKSHOP_LAMP = [11.7, 2.3, -0.4];
var v3 = (a) => new THREE.Vector3(...a);
var FACE_U = {
  fSun: { value: new THREE.Vector3(0.57, 0.59, 0.56) },
  fLamp: { value: new THREE.Vector4(0, 0, 0, 0) },
  fLitMul: { value: new THREE.Vector3(1, 1, 1) },
  fRimMul: { value: v3(FACE_LIGHT.day.rim) },
  fCastMul: { value: v3(FACE_LIGHT.day.cast) },
  fCastRimMul: { value: v3(FACE_LIGHT.day.castRim) },
  fShape: { value: new THREE.Vector4(...FACE_LIGHT.day.shape) },
  fFormK: { value: 0.5 },
  fDirK: { value: 0.6 },
  fCastK: { value: 1 },
  fDbg: { value: 0 },
  fChinK: { value: 0.8 },
};
var sunOffset = (sunOff, sw = 0) =>
  new THREE.Vector3((sunOff[0] + sw * 9) * XV("fsx", 1), (sunOff[1] - Math.abs(sw) * 3) * XV("fsy", 1), sunOff[2] * XV("fsz", 1));
function setFaceLight(tod, k = 0, sun) {
  if (sun) FACE_U.fSun.value.copy(sun).normalize();
  const a = FACE_LIGHT[tod] ?? FACE_LIGHT.day,
    b = FACE_LIGHT.night,
    L = (x, y) => new THREE.Vector3(...x).lerp(new THREE.Vector3(...y), k);
  FACE_U.fLitMul.value.copy(L(a.lit, b.lit)).multiplyScalar(LOOK_FACE.gain[tod] ?? 1);
  FACE_U.fRimMul.value.copy(L(a.rim, b.rim));
  FACE_U.fCastMul.value.copy(L(a.cast, b.cast));
  FACE_U.fCastRimMul.value.copy(L(a.castRim, b.castRim));
  const s = a.shape;
  FACE_U.fShape.value.set(XV("fT0", s[0]), XV("fT1", s[1]), XV("fz", s[2]), XV("fbrim", s[3]));
  FACE_U.fCastK.value = XV(
    "fcast",
    LOOK_FACE.castK[tod] !== void 0 ? LOOK_FACE.castK[tod] : tod === "workshop" ? 0.5 : tod === "rcnight" || tod === "rcnightin" ? 0.4 : 1,
  );
  if (tod === "workshop") FACE_U.fLamp.value.set(...WORKSHOP_LAMP, 1);
  else FACE_U.fLamp.value.set(0, 0, 0, 0);
}
var VERT_PARS = `
uniform vec3 premSunDir;
uniform vec4 fLamp;
varying vec3 vFL;
`;
var VERT_MAIN = `
  {
    vec3 fwp = (modelMatrix * vec4(transformed, 1.0)).xyz;
    vec3 fLw = normalize(mix(premSunDir, normalize(fLamp.xyz - fwp), fLamp.w));
    vec3 fcX = normalize(modelMatrix[0].xyz), fcY = normalize(modelMatrix[1].xyz), fcZ = normalize(cross(modelMatrix[0].xyz, modelMatrix[1].xyz));
    if (dot(fcZ, normalize(modelMatrix[2].xyz)) < 0.0) fcZ = -fcZ;
    vFL = vec3(dot(fLw, fcX), dot(fLw, fcY), dot(fLw, fcZ));
  }
`;
var FRAG_PARS = `
uniform vec3 fLitMul, fRimMul, fCastMul, fCastRimMul;
uniform vec4 fShape, fHead, fR, fBrim;
uniform float fCastK, fChinK, fDbg, fFormK, fDirK;
varying vec3 vFL;
`;
var FRAG_MAIN = `
  {
    vec2 fcm = vec2(vMapUv.x * fHead.x - fHead.z, (1.0 - vMapUv.y) * fHead.y - fHead.w);
    vec2 fhu = vec2(fcm.x / fR.x, -fcm.y / fR.y);
    vec3 fL = normalize(vec3(vFL.xy, max(vFL.z, fShape.z)));
    vec3 fn;
    if (fR.z < 0.5) { float r2 = dot(fhu, fhu); fn = r2 < 1.0 ? vec3(fhu, sqrt(1.0 - r2)) : normalize(vec3(fhu, 0.0)); }
    else { float u = clamp(fhu.x / 1.45, -1.0, 1.0); fn = normalize(vec3(u, 0.45, sqrt(max(1.0 - u * u, 0.0)))); }
    float fLit = 1.0 - fDirK * (1.0 - smoothstep(fShape.x, fShape.y, dot(fn, fL)));
    if (fR.z < 0.5) { float fr = length(fhu - vec2(fL.x, fL.y) * 0.22 - vec2(0.0, 0.12)); fLit = min(fLit, 1.0 - fFormK * smoothstep(0.1, 0.9, fr)); }
    fLit = max(fLit, 0.35);
    if (fR.z < 0.5) fLit = min(fLit, 1.0 - fChinK * (1.0 - smoothstep(-1.0, -0.05, fn.y)));
    float fVis = 1.0;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      DirectionalLightShadow fds = directionalLightShadows[ 0 ];
      fVis = getShadow( directionalShadowMap[ 0 ], fds.shadowMapSize, fds.shadowIntensity, fds.shadowBias, fds.shadowRadius, vDirectionalShadowCoord[ 0 ] );
    #endif
    fVis = mix(1.0, fVis, fCastK);
    float fOcc = 0.0;
    if (fBrim.z > 0.5 && fR.z < 0.5 && fhu.y < fBrim.x && fL.y > 0.05) {
      float r2 = dot(fhu, fhu), fz = sqrt(max(1.0 - r2, 0.0));
      float t = (fBrim.x - fhu.y) / fL.y;
      vec2 fh = vec2(fhu.x + t * fL.x, fz + t * fL.z);
      float pen = 0.06 + 0.22 * t;
      fOcc = 1.0 - smoothstep(fBrim.y - pen, fBrim.y + pen * 0.5, length(fh));
    }
    float fAO = 0.0;
    if (fBrim.z > 0.5 && fR.z < 0.5) fAO = 1.0 - smoothstep(0.12, 0.55, fBrim.x - fhu.y);
    float fSun = fVis * (1.0 - fOcc * fShape.w) * (1.0 - fAO * fBrim.w);
    vec3 fInSun = mix(fRimMul, fLitMul, fLit), fInShade = mix(fCastRimMul, fCastMul, fLit);
    outgoingLight = diffuseColor.rgb * mix(fInShade, fInSun, fSun);
    if (fDbg > 0.5) outgoingLight = fDbg > 1.5 ? normalize(vFL) * 0.5 + 0.5 : vec3(fVis, 1.0 - fOcc, fLit);
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      if (fDbg > 2.5) outgoingLight = fract(vDirectionalShadowCoord[ 0 ].xyz * vec3(20.0, 20.0, 50.0));
    #endif
  }
`;
function faceMaterial(map, d, toneMapped) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped });
  const own = {
    fHead: { value: new THREE.Vector4(d.w, d.h, d.ax, d.ay) },
    fR: { value: new THREE.Vector4(d.rx, d.ry, d.kind === "hat" ? 1 : 0, 0) },
    fBrim: { value: new THREE.Vector4(d.brim?.y ?? 0, d.brim?.R ?? 0, d.brim ? 1 : 0, XV("fao", 0.3)) },
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own, {
      premSunDir: FACE_U.fSun,
      fLamp: FACE_U.fLamp,
      fLitMul: FACE_U.fLitMul,
      fRimMul: FACE_U.fRimMul,
      fCastMul: FACE_U.fCastMul,
      fCastRimMul: FACE_U.fCastRimMul,
      fShape: FACE_U.fShape,
      fCastK: FACE_U.fCastK,
      fChinK: FACE_U.fChinK,
      fFormK: FACE_U.fFormK,
      fDirK: FACE_U.fDirK,
      fDbg: FACE_U.fDbg,
    });
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\n" + VERT_PARS)
      .replace("#include <project_vertex>", "#include <project_vertex>\n" + VERT_MAIN);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\n" + FRAG_PARS)
      .replace("#include <opaque_fragment>", FRAG_MAIN + "\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "faceLight1";
  return m;
}
export { faceMaterial, setFaceLight, sunOffset };
