import * as THREE from "three";
import { Pass, Effect, BlendFunction } from "postprocessing";
var R = (s) => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
function noiseTex() {
  if (typeof document === "undefined") return null;
  const N = 256,
    c = document.createElement("canvas");
  c.width = c.height = N;
  const g = c.getContext("2d"),
    img = g.createImageData(N, N);
  const rnd = R(77),
    lat = (p) => {
      const a = new Float32Array(p * p);
      for (let i = 0; i < a.length; i++) a[i] = rnd();
      return a;
    };
  const oct = [4, 8, 16, 32].map((p) => ({ p, v: lat(p) }));
  const blob = { p: 6, v: lat(6) },
    blob2 = { p: 13, v: lat(13) };
  const s = (t2) => t2 * t2 * (3 - 2 * t2);
  const vn = (o, x, y) => {
    const fx = x * o.p,
      fy = y * o.p,
      x0 = Math.floor(fx),
      y0 = Math.floor(fy),
      tx = s(fx - x0),
      ty = s(fy - y0);
    const q = (i, j) => o.v[(((j % o.p) + o.p) % o.p) * o.p + (((i % o.p) + o.p) % o.p)];
    return (q(x0, y0) * (1 - tx) + q(x0 + 1, y0) * tx) * (1 - ty) + (q(x0, y0 + 1) * (1 - tx) + q(x0 + 1, y0 + 1) * tx) * ty;
  };
  const F = new Float32Array(N * N),
    B = new Float32Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = x / N,
        v = y / N;
      let f = 0,
        w = 0,
        a = 1;
      for (const o of oct) {
        f += vn(o, u, v) * a;
        w += a;
        a *= 0.55;
      }
      F[y * N + x] = f / w;
      B[y * N + x] = vn(blob, u, v) * 0.65 + vn(blob2, u, v) * 0.35;
    }
  const st = (A) => {
    const s2 = Array.from(A).sort((p, q) => p - q),
      lo = s2[Math.floor(A.length * 0.02)],
      hi = s2[Math.floor(A.length * 0.98)];
    for (let i = 0; i < A.length; i++) A[i] = Math.min(1, Math.max(0, (A[i] - lo) / (hi - lo)));
  };
  st(F);
  st(B);
  for (let i = 0; i < N * N; i++) {
    img.data[i * 4] = Math.round(F[i] * 255);
    img.data[i * 4 + 1] = Math.round(B[i] * 255);
    img.data[i * 4 + 2] = 0;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}
var PREM = {
  premNoise: { value: noiseTex() },
  premSunDir: { value: new THREE.Vector3(0.5, 0.6, 0.6).normalize() },
  premCookie: { value: new THREE.Vector4(0, 34, 0.42, 0.62) },
  premMacro: { value: new THREE.Vector4(0, 9, 3.2, 1.6) },
  premGround: { value: new THREE.Vector3(0, 0, 0.7) },
  premSky: { value: new THREE.Color("#bcd2f0") },
};
var VERT_DECL = "varying vec3 vPremW;\n";
var VERT_BODY = `
  { vec4 pw = vec4(transformed, 1.0);
  #ifdef USE_BATCHING
    pw = batchingMatrix * pw;
  #endif
  #ifdef USE_INSTANCING
    pw = instanceMatrix * pw;
  #endif
    vPremW = (modelMatrix * pw).xyz; }
`;
var FRAG_DECL = `
varying vec3 vPremW;
uniform sampler2D premNoise;
uniform vec3 premSunDir;
uniform vec4 premCookie;
uniform vec4 premMacro;
uniform vec3 premGround;
uniform vec3 premSky;
uniform float premGloss;
float premCookieAt(vec3 p) {
  if (premCookie.x <= 0.0) return 1.0;
  vec3 t1 = normalize(cross(premSunDir, vec3(0.0, 1.0, 0.0)));
  vec3 t2 = cross(t1, premSunDir);
  vec2 q = vec2(dot(p, t1), dot(p, t2)) / premCookie.y;
  float b = texture2D(premNoise, q).g * 0.75 + texture2D(premNoise, q * 2.7 + 0.31).r * 0.25;
  return 1.0 - premCookie.x * (1.0 - smoothstep(premCookie.z, premCookie.w, b));
}
`;
function patchToon(m, gloss = 0) {
  if (m.userData.premium) return m;
  m.userData.premium = true;
  m.userData.gloss = gloss;
  const gU = { value: gloss };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, PREM, { premGloss: gU });
    sh.vertexShader = VERT_DECL + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n" + VERT_BODY);
    sh.fragmentShader =
      FRAG_DECL +
      sh.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
  { vec3 wn = normalize((vec4(normalize(cross(dFdx(vPremW), dFdy(vPremW))), 0.0)).xyz);
    vec2 mq = abs(wn.y) > 0.7 ? vPremW.xz : vec2(vPremW.x + vPremW.z, vPremW.y);
    if (premMacro.x > 0.0) {
      float n = texture2D(premNoise, mq / premMacro.y).r * 0.65 + texture2D(premNoise, mq / premMacro.z + 0.5).r * 0.35;
      diffuseColor.rgb *= 1.0 + premMacro.x * (abs(wn.y) > 0.7 ? premMacro.w : 1.0) * (n - 0.5) * 2.0;
    }
    if (premGround.x > 0.0 && abs(wn.y) < 0.7) diffuseColor.rgb *= 1.0 - premGround.x * (1.0 - smoothstep(premGround.y, premGround.y + premGround.z, vPremW.y));
  }`,
        )
        .replace(
          "#include <lights_fragment_begin>",
          `vec3 premSpec = vec3(0.0); float premSunK = premCookieAt(vPremW);
#include <lights_fragment_begin>`,
        )
        .replace(
          "#include <lights_fragment_end>",
          `#include <lights_fragment_end>
  if (premGloss > 0.0) {
    float fr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 4.0);
    reflectedLight.directDiffuse += premSpec * premGloss + premSky * fr * 0.22 * premGloss;
  }`,
        );
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <lights_fragment_begin>",
      THREE.ShaderChunk.lights_fragment_begin.replace(
        "vDirectionalShadowCoord[ i ] ) : 1.0;",
        `vDirectionalShadowCoord[ i ] ) : 1.0;
		directLight.color *= premSunK;
		if (premGloss > 0.0) { vec3 hh = normalize(directLight.direction + geometryViewDir); float sp = pow(saturate(dot(geometryNormal, hh)), 40.0); premSpec += directLight.color * smoothstep(0.35, 0.6, sp) * 0.55; }`,
      ),
    );
  };
  m.customProgramCacheKey = () => "prem1";
  m.needsUpdate = true;
  return m;
}
var FS_VERT = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
var DEPTH_FNS = `
#include <packing>
uniform sampler2D tDepth; uniform float cNear; uniform float cFar; uniform float p00; uniform float p11;
float zAt(vec2 uv) { return -perspectiveDepthToViewZ(textureLod(tDepth, uv, 0.0).x, cNear, cFar); }
vec3 vpos(vec2 uv, float z) { vec2 n = uv * 2.0 - 1.0; return vec3(n.x * z / p00, n.y * z / p11, -z); }
`;
var AO_FRAG =
  DEPTH_FNS +
  `
uniform vec2 texel;
uniform vec2 resAO;
uniform float radius; uniform float bias; uniform float mode; uniform float gain; uniform float rej;
varying vec2 vUv;
#define TAPS 14
void main() {
  float d = textureLod(tDepth, vUv, 0.0).x;
  if (d >= 0.9999) { gl_FragColor = vec4(1.0); return; }
  float z = zAt(vUv); vec3 P = vpos(vUv, z);
  vec2 dx = vec2(texel.x * 2.0, 0.0), dy = vec2(0.0, texel.y * 2.0);
  vec3 r1 = vpos(vUv + dx, zAt(vUv + dx)) - P, l1 = P - vpos(vUv - dx, zAt(vUv - dx));
  vec3 u1 = vpos(vUv + dy, zAt(vUv + dy)) - P, d1 = P - vpos(vUv - dy, zAt(vUv - dy));
  vec3 N = normalize(cross(dot(r1, r1) < dot(l1, l1) ? r1 : l1, dot(u1, u1) < dot(d1, d1) ? u1 : d1));
  if (dot(N, P) > 0.0) N = -N;
  if (mode > 1.5 && mode < 2.5) { gl_FragColor = vec4(vec3(fract(z / 4.0)), 1.0); return; }
  if (mode > 0.5 && mode < 1.5) { gl_FragColor = vec4(N * 0.5 + 0.5, 1.0); return; }
  float rpx = clamp(radius * p11 * 0.5 / z * resAO.y, 3.0, 90.0);
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float occ = 0.0, nv = 0.0;
  for (int i = 0; i < TAPS; i++) {
    float rr = sqrt((float(i) + 0.5) / float(TAPS)) * rpx;
    float a = (float(i) + ign) * 2.39996323;
    vec2 suv = vUv + vec2(cos(a), sin(a)) * rr / resAO;
    float zs = zAt(suv); vec3 v = vpos(suv, zs) - P;
    float vv = dot(v, v), vn = dot(v, N);
    if (rej > 0.5 && zs < z - radius) continue;
    nv += 1.0;
    occ += max(0.0, vn - bias * z) * inversesqrt(vv + 1e-4) * max(0.0, 1.0 - vv / (radius * radius));
  }
  if (rej > 0.5) occ *= float(TAPS) / max(nv, 3.0);
  gl_FragColor = vec4(vec3(clamp(1.0 - occ / float(TAPS) * (mode > 2.5 ? 12.0 : gain), 0.0, 1.0)), 1.0);
}`;
var BLUR_FRAG =
  DEPTH_FNS +
  `
uniform sampler2D tAO; uniform vec2 dir; varying vec2 vUv;
void main() {
  float z0 = zAt(vUv), s = 0.0, w = 0.0;
  for (int i = -4; i <= 4; i++) { vec2 uv = vUv + dir * float(i); float zz = zAt(uv);
    float k = exp(-float(i * i) / 10.0) * max(0.0, 1.0 - abs(zz - z0) / (0.04 * z0 + 0.02)); s += texture2D(tAO, uv).r * k; w += k; }
  gl_FragColor = vec4(vec3(s / max(w, 1e-4)), 1.0);
}`;
var COMP_FRAG =
  DEPTH_FNS +
  `
uniform sampler2D inputBuffer; uniform sampler2D tAO;
uniform float aoK; uniform vec3 aoCol;
uniform vec2 subj; uniform vec3 pool;
uniform vec3 fg; uniform mat3 v2w; uniform float aspect;
uniform float focus; uniform float dbg;
uniform vec2 aoTx; uniform float bilat;
varying vec2 vUv;
float aoAt(vec2 uv) {
  if (bilat < 0.5) return texture2D(tAO, uv).r;
  float z0 = zAt(uv), s = 0.0, w = 0.0; vec2 base = floor(uv / aoTx - 0.5);
  for (int j = 0; j <= 1; j++) for (int i = 0; i <= 1; i++) {
    vec2 uc = (base + vec2(float(i), float(j)) + 0.5) * aoTx; float zz = zAt(uc);
    vec2 f = abs(uv / aoTx - 0.5 - (base + vec2(float(i), float(j)))); float bw = max(0.0, 1.0 - f.x) * max(0.0, 1.0 - f.y);
    float dk = max(0.0, 1.0 - abs(zz - z0) / (0.02 * z0 + 0.015)); float k = bw * dk * dk + 1e-5 * bw;
    s += texture2D(tAO, uc).r * k; w += k; }
  return s / max(w, 1e-6);
}
void main() {
  vec4 c = texture2D(inputBuffer, vUv);
  if (dbg > 0.5) { gl_FragColor = vec4(vec3(texture2D(tAO, vUv).r), 1.0); return; }
  float d = textureLod(tDepth, vUv, 0.0).x;
  vec3 col = c.rgb;
  if (d < 0.9999) {
    float ao = aoAt(vUv);
    float mxc = max(c.r, max(c.g, c.b)), mnc = min(c.r, min(c.g, c.b));
    ao = mix(ao, 1.0, smoothstep(0.72, 0.85, mxc) * (1.0 - smoothstep(0.08, 0.18, mxc - mnc)));
    col *= mix(aoCol, vec3(1.0), mix(1.0, ao, aoK));
    if (fg.x > 0.0) {
      float z = zAt(vUv); vec3 P = vpos(vUv, z);
      vec3 N = normalize(cross(dFdx(P), dFdy(P))); vec3 wn = v2w * N;
      float ground = smoothstep(0.75, 0.95, abs(wn.y));
      col *= 1.0 - fg.x * ground * (1.0 - smoothstep(fg.y * focus, fg.z * focus, z));
    }
  }
  vec2 q = (vUv - subj) * vec2(aspect, 1.0);
  float e = exp(-dot(q, q) / (pool.z * pool.z));
  col *= (1.0 - pool.y) + (pool.x + pool.y) * e;
  gl_FragColor = vec4(col, c.a);
}`;
var COPY_FRAG = "uniform sampler2D tSrc; varying vec2 vUv; void main() { gl_FragColor = texture2D(tSrc, vUv); }";
var AOPass = class extends Pass {
  cam;
  aoRT;
  blurRT;
  tmpRT;
  aoMat;
  blurMat;
  compMat;
  copyMat;
  fsScene = new THREE.Scene();
  fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad;
  scaleK;
  enabledAO = true;
  constructor(camera, o) {
    super("AOPass");
    this.cam = camera;
    this.needsSwap = false;
    this.needsDepthTexture = true;
    this.scaleK = o.scale;
    const rt = (lin) =>
      new THREE.WebGLRenderTarget(1, 1, {
        type: THREE.HalfFloatType,
        minFilter: lin ? THREE.LinearFilter : THREE.NearestFilter,
        magFilter: lin ? THREE.LinearFilter : THREE.NearestFilter,
        depthBuffer: false,
        generateMipmaps: false,
      });
    this.aoRT = rt(true);
    this.blurRT = rt(true);
    this.tmpRT = rt(true);
    const dU = () => ({ tDepth: { value: null }, cNear: { value: 0.1 }, cFar: { value: 100 }, p00: { value: 1 }, p11: { value: 1 } });
    const fs = (frag, u) => new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: frag, uniforms: u, depthTest: false, depthWrite: false });
    this.aoMat = fs(AO_FRAG, {
      ...dU(),
      texel: { value: new THREE.Vector2() },
      resAO: { value: new THREE.Vector2() },
      radius: { value: o.radius },
      bias: { value: o.bias },
      mode: { value: 0 },
      gain: { value: o.gain },
      rej: { value: 0 },
    });
    this.blurMat = fs(BLUR_FRAG, { ...dU(), tAO: { value: null }, dir: { value: new THREE.Vector2() } });
    this.compMat = fs(COMP_FRAG, {
      ...dU(),
      inputBuffer: { value: null },
      tAO: { value: this.aoRT.texture },
      aoK: { value: o.strength },
      aoCol: { value: new THREE.Color(o.color) },
      subj: { value: new THREE.Vector2(0.5, 0.5) },
      pool: { value: new THREE.Vector3(0, 0, 0.5) },
      fg: { value: new THREE.Vector3(0, 0.3, 0.8) },
      v2w: { value: new THREE.Matrix3() },
      aspect: { value: 0.5625 },
      focus: { value: 5 },
      dbg: { value: 0 },
      aoTx: { value: new THREE.Vector2(1, 1) },
      bilat: { value: 0 },
    });
    this.copyMat = fs(COPY_FRAG, { tSrc: { value: this.tmpRT.texture } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.aoMat);
    this.quad.frustumCulled = false;
    this.fsScene.add(this.quad);
  }
  set debug(v) {
    this.compMat.uniforms.dbg.value = v > 0 ? 1 : 0;
    this.aoMat.uniforms.mode.value = Math.max(0, v - 1);
  }
  set(o) {
    const u = this.compMat.uniforms;
    if (o.strength !== void 0) u.aoK.value = o.strength;
    if (o.bilat !== void 0) {
      u.bilat.value = o.bilat;
      this.aoMat.uniforms.rej.value = o.bilat;
    }
    if (o.subj) u.subj.value.copy(o.subj);
    if (o.pool) u.pool.value.set(...o.pool);
    if (o.fg) u.fg.value.set(...o.fg);
    if (o.focus !== void 0) u.focus.value = o.focus;
    if (o.radius !== void 0) this.aoMat.uniforms.radius.value = o.radius;
  }
  setDepthTexture(t) {
    for (const m of [this.aoMat, this.blurMat, this.compMat]) m.uniforms.tDepth.value = t;
  }
  setSize(w, h) {
    const aw = Math.max(1, Math.round(w * this.scaleK)),
      ah = Math.max(1, Math.round(h * this.scaleK));
    this.aoRT.setSize(aw, ah);
    this.blurRT.setSize(aw, ah);
    this.tmpRT.setSize(w, h);
    this.aoMat.uniforms.texel.value.set(1 / w, 1 / h);
    this.aoMat.uniforms.resAO.value.set(aw, ah);
    this.compMat.uniforms.aspect.value = w / h;
    this.compMat.uniforms.aoTx.value.set(1 / aw, 1 / ah);
  }
  render(renderer, inputBuffer) {
    const cam = this.cam,
      e = cam.projectionMatrix.elements,
      ac = renderer.autoClear;
    renderer.autoClear = false;
    for (const m of [this.aoMat, this.blurMat, this.compMat]) {
      const u = m.uniforms;
      u.cNear.value = cam.near;
      u.cFar.value = cam.far;
      u.p00.value = e[0];
      u.p11.value = e[5];
    }
    this.compMat.uniforms.v2w.value.setFromMatrix4(cam.matrixWorld);
    const draw = (m, t) => {
      this.quad.material = m;
      renderer.setRenderTarget(t);
      renderer.render(this.fsScene, this.fsCam);
    };
    if (this.enabledAO) {
      draw(this.aoMat, this.aoRT);
      if (this.aoMat.uniforms.mode.value > 0) {
        this.compMat.uniforms.inputBuffer.value = inputBuffer.texture;
        draw(this.compMat, this.tmpRT);
        draw(this.copyMat, inputBuffer);
        renderer.autoClear = ac;
        return;
      }
      const aw = this.aoRT.width,
        ah = this.aoRT.height;
      this.blurMat.uniforms.tAO.value = this.aoRT.texture;
      this.blurMat.uniforms.dir.value.set(1.5 / aw, 0);
      draw(this.blurMat, this.blurRT);
      this.blurMat.uniforms.tAO.value = this.blurRT.texture;
      this.blurMat.uniforms.dir.value.set(0, 1.5 / ah);
      draw(this.blurMat, this.aoRT);
    }
    const k = this.compMat.uniforms.aoK.value;
    if (!this.enabledAO) this.compMat.uniforms.aoK.value = 0;
    this.compMat.uniforms.inputBuffer.value = inputBuffer.texture;
    draw(this.compMat, this.tmpRT);
    draw(this.copyMat, this.renderToScreen ? null : inputBuffer);
    this.compMat.uniforms.aoK.value = k;
    renderer.autoClear = ac;
  }
  dispose() {
    this.aoRT.dispose();
    this.blurRT.dispose();
    this.tmpRT.dispose();
    for (const m of [this.aoMat, this.blurMat, this.compMat, this.copyMat]) m.dispose();
  }
};
var COLOUR_FRAG = `
uniform vec4 cvVib;
uniform vec4 cvHue;
uniform vec4 cvHue2;
uniform vec2 cvSoft;
vec3 cvGamut(vec3 c) {
  if (cvSoft.x <= 0.0) return c;
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722)), mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), k = 1.0;
  if (mx > cvSoft.x && mx > y + 1e-4) { float w = cvSoft.y - cvSoft.x, m2 = cvSoft.x + w * (1.0 - exp(-(mx - cvSoft.x) / w)); k = clamp((m2 - y) / (mx - y), 0.0, 1.0); }
  const float lo = 0.05;
  if (mn < lo && y > mn + 1e-4) { float n2 = lo * exp((mn - lo) / lo); k = min(k, clamp((y - n2) / (y - mn), 0.0, 1.0)); }
  k = mix(1.0, k, smoothstep(0.12, 0.45, (mx - mn) / max(mx, 1e-3)));
  return vec3(y) + (c - vec3(y)) * k;
}
vec3 cvEnc(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
vec3 cvDec(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
float cvWin(float h, float c, float w) { float d = abs(mod(h - c + 540.0, 360.0) - 180.0); return 1.0 - smoothstep(0.0, w, d); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 s = cvEnc(inputColor.rgb);
  float y = dot(s, vec3(0.2126, 0.7152, 0.0722));
  float cb = (s.b - y) / 1.8556, cr = (s.r - y) / 1.5748;
  float ch = length(vec2(cb, cr));
  float h = mod(degrees(atan(cr, cb)) + 360.0, 360.0);
  float wc = smoothstep(0.012, cvVib.y, ch) * (1.0 - smoothstep(cvVib.z, cvVib.w, ch));
  float hl = 1.0 - smoothstep(cvHue2.y, 1.0, y);
  float g = cvVib.x;
  g += cvHue.x * cvWin(h, 318.0, 62.0);
  g += cvHue.y * cvWin(h, 148.0, 40.0);
  g += cvHue.z * cvWin(h, 104.0, 26.0);
  g += cvHue.w * cvWin(h, 50.0, 38.0);
  g += cvHue2.x * cvWin(h, 228.0, 40.0);
  vec3 o = vec3(y) + (s - vec3(y)) * (1.0 + g * wc * hl);
  outputColor = vec4(cvDec(clamp(cvGamut(o), 0.0, 1.0)), inputColor.a);
}`;
var ColourEffect = class extends Effect {
  constructor(o) {
    super("ColourEffect", COLOUR_FRAG, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([
        ["cvVib", new THREE.Uniform(new THREE.Vector4(...o.vib))],
        ["cvHue", new THREE.Uniform(new THREE.Vector4(...o.hue))],
        ["cvHue2", new THREE.Uniform(new THREE.Vector4(o.hue2[0], o.hue2[1], 0, 0))],
        ["cvSoft", new THREE.Uniform(new THREE.Vector2(0, 0.97))],
      ]),
    });
  }
  set(o) {
    this.uniforms.get("cvVib").value.set(...o.vib);
    this.uniforms.get("cvHue").value.set(...o.hue);
    this.uniforms.get("cvHue2").value.set(o.hue2[0], o.hue2[1], 0, 0);
  }
  set soft(v) {
    this.uniforms.get("cvSoft").value.set(...v);
  }
};
export { AOPass, ColourEffect, PREM, patchToon };
