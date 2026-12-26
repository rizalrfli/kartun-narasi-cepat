// Mesin 2.5D: set 3D bergaris tinta + karakter 2D (canvas) + DOF + dissolve + caption
import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };
export const W = 1080, H = 1920, FPS = 30, INK = '#1c1417';
// tampilan umum; film.js boleh menimpanya lewat `export const tampilan`
export const LOOK = { tinta: .4, bulir: .075, halus: .85, pendar: .55 };

/* ---------- util ---------- */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a || 1e-6)); return k * k * (3 - 2 * k); };
export const io = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const out = k => 1 - Math.pow(1 - clamp(k), 3);
export const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const wob = (t, s = 1, p = 0) => Math.sin(t * s * 1.7 + p) * .6 + Math.sin(t * s * 2.9 + p * 2.3) * .4;
let seed = 7; export const reseed = s => { seed = s; };
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };

/* ---------- tekstur lukis ---------- */
export function paint(w, h, fn, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
export const shadeHex = (hex, k) => { const c = new THREE.Color(hex); const h = {}; c.getHSL(h); c.setHSL(h.h, h.s, clamp(h.l + k)); return '#' + c.getHexString(); };
export const T = {
  bricks: (base, line, cols = 6, rows = 10) => (x, w, h) => {
    x.fillStyle = line; x.fillRect(0, 0, w, h); const bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) {
      const k = rnd(-.05, .05); x.fillStyle = shadeHex(base, k);
      const px = c * bw + (r % 2) * bw / 2; x.beginPath(); x.roundRect(px + 2, r * bh + 2, bw - 4, bh - 4, 4); x.fill();
      if (rnd() < .3) { x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(px + 8, r * bh + 6, bw * .4, 3); }
    }
  },
  planks: (base, n = 6, vertical = true) => (x, w, h) => {
    for (let i = 0; i < n; i++) {
      x.save(); if (!vertical) { x.translate(w, 0); x.rotate(Math.PI / 2);[w, h] = [h, w]; }
      const pw = w / n; x.fillStyle = shadeHex(base, rnd(-.03, .03)); x.fillRect(i * pw, 0, pw + 1, h);
      x.strokeStyle = shadeHex(base, -.09); x.lineWidth = 2.5;
      for (let j = 0; j < 6; j++) { const px = i * pw + rnd(6, pw - 6); x.globalAlpha = .6; x.beginPath(); x.moveTo(px, rnd(0, h)); const L = rnd(60, 260), y0 = rnd(0, h); x.moveTo(px, y0); x.quadraticCurveTo(px + rnd(-7, 7), y0 + L / 2, px, y0 + L); x.stroke(); }
      x.globalAlpha = 1; x.fillStyle = shadeHex(base, -.2); x.fillRect(i * pw - 2, 0, 5, h);
      x.restore(); if (!vertical) [w, h] = [h, w];
    }
  },
  tiles: (a, b, n = 6) => (x, w, h) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = shadeHex((i + j) % 2 ? a : b, rnd(-.02, .02)); x.fillRect(i * s, j * s, s + 1, s + 1); } },
};
export function label(w, h, bg, draw) { return paint(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x, w, h); }); }

/* ---------- material & garis tinta ---------- */
const mcache = {};
export const GN = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export function detail(m, amt = .2, sc = 3.2) { m.onBeforeCompile = sh => { sh.uniforms.dA = { value: amt }; sh.uniforms.dS = { value: sc };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;uniform float dA,dS;\n' + GN).replace('#include <color_fragment>', '#include <color_fragment>\nfloat nn=vn(vLp*dS)*.55+vn(vLp*dS*5.1+7.)*.3+vn(vLp*dS*21.)*.15;diffuseColor.rgb*=1.+dA*(nn-.5)*2.;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.72+.56*nn),.04,1.);'); }; m.customProgramCacheKey = () => 'det'; return m; }
export function mat(c, o = {}) {
  if (c && c.isMaterial) return c;
  if (c && c.isTexture) return detail(new THREE.MeshStandardMaterial({ map: c, roughness: .85, ...o }), .12, 1.6);
  const k = c + JSON.stringify(o); return mcache[k] ||= detail(new THREE.MeshStandardMaterial({ color: c, roughness: .78, ...o }));
}
export const glow = (c, k = 1) => new THREE.MeshBasicMaterial(c.isTexture ? { map: c } : { color: new THREE.Color(c).multiplyScalar(k) });
const inkMat = new THREE.MeshBasicMaterial({ color: INK });
const inkBack = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
function inkGeo(geo, w, ang) {
  const e = new THREE.EdgesGeometry(geo, ang).attributes.position, S = 5, pos = [], idx = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < e.count; i += 2) {
    a.fromBufferAttribute(e, i); b.fromBufferAttribute(e, i + 1); d.subVectors(b, a); if (d.length() < 1e-5) continue; d.normalize();
    u.set(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(); v.crossVectors(d, u);
    a.addScaledVector(d, -w * .4); b.addScaledVector(d, w * .4);
    const n = pos.length / 3, wa = w * rnd(.4, .62), wb = w * rnd(.4, .62);
    for (const [p, r] of [[a, wa], [b, wb]]) for (let s = 0; s < S; s++) { const t = s / S * 6.2832; q.copy(p).addScaledVector(u, Math.cos(t) * r).addScaledVector(v, Math.sin(t) * r); pos.push(q.x, q.y, q.z); }
    for (let s = 0; s < S; s++) { const s2 = (s + 1) % S; idx.push(n + s, n + s2, n + S + s, n + s2, n + S + s2, n + S + s); }
    for (let s = 1; s < S - 1; s++) idx.push(n, n + s + 1, n + s, n + S, n + S + s, n + S + s + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
function hullGeo(geo, w) {
  let g = geo.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g = mergeVertices(g, 1e-4); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w);
  return g;
}
// o: ink (tebal garis, 0 = tanpa), hull, ang, pos, rot, shadow
export function M(geo, m, o = {}) {
  const me = new THREE.Mesh(geo, Array.isArray(m) ? m.map(q => mat(q)) : mat(m)); const w = (o.ink ?? .022) * LOOK.tinta;
  if (w) { const e = new THREE.Mesh(inkGeo(geo, w, o.ang ?? 28), inkMat); e.userData.ink = 1; me.add(e); if (o.hull) me.add(new THREE.Mesh(hullGeo(geo, w * .55), inkBack)); }
  else if (o.hull) me.add(new THREE.Mesh(hullGeo(geo, (o.hw ?? .013) * LOOK.tinta), inkBack));
  if (o.pos) me.position.set(...o.pos); if (o.rot) me.rotation.set(...o.rot);
  me.castShadow = o.shadow !== false; me.receiveShadow = true; if (o.to) o.to.add(me); return me;
}
export const box = (w, h, d, m, o) => M(new THREE.BoxGeometry(w, h, d), m, o);
export const cyl = (rt, rb, h, m, o = {}) => M(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 28, 1, !!o.open), m, { hull: true, ...o });
export const ball = (r, m, o = {}) => M(new THREE.SphereGeometry(r, 28, 18), m, { hull: true, ...o });
export const plane = (w, h, m, o) => M(new THREE.PlaneGeometry(w, h), m, { shadow: false, ...o });
export const tube = (pts, r, m, o = {}) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), o.n ?? 24, r, 8), m, { hull: true, ang: 80, ...o });
export const group = (to, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to && to.add(g); return g; };
export const P2 = (x, y) => new THREE.Vector2(x, y);
export function merged(list) { return mergeGeometries(list); }

/* ---------- papan 2D (karakter) : selalu digambar 1:1 dengan piksel layar ---------- */
const _v = new THREE.Vector3(), _c = new THREE.Vector3(), _m = new THREE.Matrix4();
export class Bill {
  constructor(bounds, draw, o = {}) {
    this.b = bounds; this.draw = draw; this.o = o; this.g = new THREE.Group(); this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 256;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; this.tex.premultiplyAlpha = true;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, premultipliedAlpha: true, alphaTest: .04, side: THREE.DoubleSide });
    const lu = this.lu = { uL: { value: P2(0, 0) }, uRd: { value: P2(0, 0) }, uK: { value: new THREE.Color(1, 1, 1) }, uS: { value: new THREE.Color(1, 1, 1) }, uR: { value: new THREE.Color(0, 0, 0) } }; this.ld = { dir: [.5, .8], rd: [-.5, .6] };
    this.mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, lu); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uL,uRd;uniform vec3 uK,uS,uR;').replace('#include <map_fragment>', `vec4 tc=texture2D(map,vMapUv);if(tc.a<.02)discard;float a1=0.,a2=0.,jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<7;i++){float k=(float(i)+jt+.1)/7.;a1+=texture2D(map,vMapUv+uL*k).a;a2+=texture2D(map,vMapUv-uL*k).a;}
      float sh=(a2-a1)/7.;float vv=vMapUv.y;tc.rgb*=mix(uS,uK,smoothstep(-.75,.55,sh));float rm=(1.-texture2D(map,vMapUv+uRd).a)*.65+(1.-texture2D(map,vMapUv+uRd*.5).a)*.35;tc.rgb+=uR*rm*tc.a*smoothstep(.012,.11,dot(tc.rgb,vec3(.333)));diffuseColor*=tc;`); }; this.mat.customProgramCacheKey = () => 'bill';
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = o.order ?? 5; this.g.add(this.mesh);
    if (o.proxy) { const pm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); for (const [geo, y] of o.proxy) { const s = new THREE.Mesh(geo, pm); s.position.y = y; s.castShadow = true; this.g.add(s); } }
    if (o.blob) { this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat()); this.blob.rotation.x = -Math.PI / 2; this.blob.scale.set(o.blob, o.blob * .5, 1); this.blob.position.y = .012; this.blob.renderOrder = 1; this.g.add(this.blob); }
    this.pose = {}; this.roll = 0;
  }
  at(x, y, z, s = 1) { this.g.position.set(x, y, z); this.g.scale.setScalar(s); this.g.visible = true; return this; }
  tint(c) { this.mat.color.set(c); return this; }
  light(o) { if (o.dir) this.ld.dir = o.dir; if (o.rd) this.ld.rd = o.rd; if (o.key) this.lu.uK.value.setRGB(...o.key); if (o.sh) this.lu.uS.value.setRGB(...o.sh); if (o.rim) this.lu.uR.value.setRGB(...o.rim); return this; }
  refresh(cam) {
    if (!this.g.visible) return; const g = this.g, b = this.b;
    if (this.o.face !== false) g.rotation.set(0, Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z), 0);
    g.updateMatrixWorld(true); _m.copy(g.matrixWorld).invert(); _c.copy(cam.position).applyMatrix4(_m);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, full = false;
    for (const [a, d] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      _v.set(a * 1.04, d * 1.04, .5).unproject(cam).applyMatrix4(_m).sub(_c); const t = -_c.z / _v.z; if (!(t > 0) || t > 1e4) { full = true; break; }
      const X = _c.x + _v.x * t, Y = _c.y + _v.y * t; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    if (full) [x0, x1, y0, y1] = b; else { x0 = Math.max(x0, b[0]); x1 = Math.min(x1, b[1]); y0 = Math.max(y0, b[2]); y1 = Math.min(y1, b[3]); }
    if (x1 <= x0 || y1 <= y0) { this.mesh.visible = false; return; } this.mesh.visible = true;
    _v.set((x0 + x1) / 2, (y0 + y1) / 2, 0).applyMatrix4(g.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
    let ppu = Bill.resH / (2 * Math.tan(cam.fov * Math.PI / 360) * Math.max(.2, -_v.z)) * g.scale.x; ppu = Math.min(ppu, 2040 / (x1 - x0), 2040 / (y1 - y0));
    const cw = Math.max(64, Math.ceil((x1 - x0) * ppu / 128) * 128), ch = Math.max(64, Math.ceil((y1 - y0) * ppu / 128) * 128);
    if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; this.tex.dispose(); }
    const rw = cw / ppu, rh = ch / ppu, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, x = this.cv.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cw, ch); x.setTransform(ppu, 0, 0, -ppu, -(cx - rw / 2) * ppu, (cy + rh / 2) * ppu);
    x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; this.draw(x, this.pose); this.tex.needsUpdate = true;
    this.mesh.position.set(cx, cy, 0); this.mesh.scale.set(rw, rh, 1); const { dir, rd } = this.ld, R = .2; this.lu.uL.value.set(dir[0] * R / rw, dir[1] * R / rh); this.lu.uRd.value.set(rd[0] * .036 / rw, rd[1] * .036 / rh);
  }
}
Bill.resH = H;
let _blob; function blobMat() { return _blob ||= new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paint(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 8, 64, 64, 62); g.addColorStop(0, 'rgba(12,8,30,.62)'); g.addColorStop(.6, 'rgba(12,8,30,.35)'); g.addColorStop(1, 'rgba(12,8,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) }); }

/* ---------- kamera ---------- */
// keys: [[k(0..1), {p:[x,y,z], l:[x,y,z], roll, fov, f(fokus), a(bukaan)}], ...]
export function camPath(keys, k) {
  k = clamp(k); let i = 0; while (i < keys.length - 2 && k > keys[i + 1][0]) i++;
  const [ka, A] = keys[i], [kb, B] = keys[Math.min(i + 1, keys.length - 1)], e = io((k - ka) / ((kb - ka) || 1));
  // campur ease dengan laju linear supaya kamera tak pernah benar-benar berhenti
  const m = lerp(clamp((k - ka) / ((kb - ka) || 1)), e, .72), L = (a, b) => a.map((v, j) => lerp(v, b[j], m));
  const G = (n, d) => lerp(A[n] ?? d, B[n] ?? A[n] ?? d, m);
  return { p: L(A.p, B.p), l: L(A.l, B.l), roll: G('roll', 0), fov: G('fov', 46), f: G('f', 0), a: G('a', 0) };
}

/* ---------- renderer ---------- */
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Renderer {
  constructor(canvas, scale = 1) {
    this.w = Math.round(W * scale / 2) * 2; this.h = Math.round(H * scale / 2) * 2; Bill.resH = this.h;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(this.w, this.h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.rt = new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, samples: 4 }); this.rt.depthTexture = new THREE.DepthTexture(this.w, this.h, THREE.UnsignedIntType);
    const q = (d) => new THREE.WebGLRenderTarget(Math.round(this.w / d), Math.round(this.h / d), { type: THREE.HalfFloatType, depthBuffer: false });
    this.a1 = q(3); this.a2 = q(3); this.b1 = q(6); this.b2 = q(6); this.o1 = q(2); this.o2 = q(2); this.h1 = q(8); this.h2 = q(8); this.gt = 0;
    this.cam = new THREE.PerspectiveCamera(46, W / H, .08, 260); this.ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qm.frustumCulled = false; this.qs.add(this.qm);
    const sm = (fs, u, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + fs, uniforms: u, depthTest: false, depthWrite: false, ...o });
    const coc = `uniform sampler2D dT;uniform float f,ap;float coc(vec2 p){float d=texture2D(dT,p).x;float z=.08*260./(260.-d*(260.-.08));float c=(z-f)/z*ap;return clamp(c,-1.,1.);}`;
    this.down = sm(coc + `uniform sampler2D t;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(min(c.rgb,vec3(6.)),abs(coc(v)));}`, { t: { value: null }, dT: { value: null }, f: { value: 1 }, ap: { value: 0 } });
    this.blur = sm(`uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/18.);s+=texture2D(t,v+d*float(i))*g;w+=g;}gl_FragColor=s/w;}`, { t: { value: null }, d: { value: P2(0, 0) } });
    this.ao = sm(`uniform sampler2D dT;uniform float tf,asp,gt;float Z(vec2 p){return .08*260./(260.-texture2D(dT,p).x*(260.-.08));}vec3 P(vec2 p){float z=Z(p);return vec3((p*2.-1.)*vec2(tf*asp,tf)*z,-z);}
      void main(){vec3 p=P(v);float z=-p.z;vec3 n=normalize(cross(dFdx(p),dFdy(p)));float R=.34+z*.02;float r=clamp(R/(z*tf)*.5,.004,.13);float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;float o=0.;
      for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float t=a+k*14.*2.4;vec2 s=vec2(cos(t)/asp,sin(t))*r*sqrt(k);vec3 q=P(clamp(v+s,.001,.999))-p;float d=length(q)+1e-4;o+=max(0.,dot(n,q)/d-.1)*(1.-smoothstep(R*.6,R*1.6,d));}
      o=clamp(1.-o/14.*2.6,0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(16.,40.,z)));}`, { dT: { value: null }, tf: { value: .4 }, asp: { value: W / H }, gt: { value: 0 } });
    this.hot = sm('uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.7,l),1.);}', { t: { value: null } });
    this.comp = sm(coc + `uniform sampler2D t,b1,b2,oT,hT;uniform float al,vig,sat,ex,flash,gt,gr,aoK,blm;uniform vec2 whip;uniform vec3 tint;uniform float zoomB,HH;
      vec3 g(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
      vec3 aces(vec3 x){x*=.74;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      vec3 smp(vec2 p){vec3 s=texture2D(t,p).rgb;{vec2 cd=(p-.5)*dot(p-.5,p-.5)*.011;s.r=texture2D(t,p+cd).r;s.b=texture2D(t,p-cd).b;}s*=mix(vec3(1.),mix(vec3(.13,.1,.15),vec3(1.),texture2D(oT,p).r),aoK);if(ap>0.){vec4 a=texture2D(b1,p),b=texture2D(b2,p);float c=max(abs(coc(p)),b.a*.85*step(.02,b.a));s=mix(s,a.rgb,smoothstep(.06,.4,c));s=mix(s,b.rgb,smoothstep(.4,1.,c));}return s;}
      void main(){vec3 c;float m=length(whip)+zoomB;if(m>.002){c=vec3(0.);for(int i=0;i<10;i++){float k=float(i)/9.-.5;c+=smp(clamp(v+whip*k+(v-.5)*zoomB*k,.001,.999));}c/=10.;}else c=smp(v);
      vec3 bl=texture2D(hT,v).rgb;c+=bl*blm*vec3(1.05,.96,.88);c+=max(texture2D(b2,v).rgb-.9,0.)*.12;c*=ex*tint;float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,sat),0.);c=g(aces(c));l=dot(c,vec3(.3,.59,.11));c=mix(c,c*mix(vec3(.88,.98,1.13),vec3(1.03,1.,.96),smoothstep(.12,.7,l)),.6);
      vec2 q=v-.5;c*=1.-vig*smoothstep(.28,.85,length(q*vec2(.95,1.)));c=mix(c,vec3(1.),flash);{vec2 gp=gl_FragCoord.xy*(1920./HH);vec2 so=vec2(hh(vec2(gt,3.1)),hh(vec2(gt,8.7)))*977.;float n=(gn(gp/1.7+so)-.5)*.75+(gn(gp/3.6+so.yx)-.5)*.45;float l2=dot(c,vec3(.3,.59,.11));float w=mix(.55,1.,smoothstep(.0,.25,l2))*(1.-.62*smoothstep(.5,1.,l2));vec3 cn=vec3(gn(gp/2.2+so+31.),gn(gp/2.2+so+67.),gn(gp/2.2+so+97.))-.5;c+=(n+cn*.28)*gr*w;}gl_FragColor=vec4(clamp(c,0.,1.),al);}`,
      { t: { value: null }, dT: { value: null }, b1: { value: null }, b2: { value: null }, f: { value: 1 }, ap: { value: 0 }, al: { value: 1 }, vig: { value: .4 }, sat: { value: 1.08 }, ex: { value: 1 }, flash: { value: 0 }, whip: { value: P2(0, 0) }, tint: { value: new THREE.Color(1, 1, 1) }, zoomB: { value: 0 }, oT: { value: null }, hT: { value: null }, gt: { value: 0 }, gr: { value: .1 }, aoK: { value: 1 }, blm: { value: .6 }, HH: { value: this.h } }, { transparent: true });
    // caption
    this.cc = document.createElement('canvas'); this.cc.width = this.w; this.cc.height = Math.round(this.h * .16); this.ct = new THREE.CanvasTexture(this.cc); this.ct.generateMipmaps = false; this.ct.minFilter = THREE.LinearFilter; this.ct.premultiplyAlpha = true;
    this.capM = sm('uniform sampler2D t;uniform vec2 r;void main(){float y=(v.y-r.x)/r.y;if(y<0.||y>1.)discard;gl_FragColor=texture2D(t,vec2(v.x,y));}', { t: { value: this.ct }, r: { value: P2(.22, .16) } }, { transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  }
  pass(m, to) { this.qm.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.ortho); }
  shot(scene, bills, c, al) {
    const r = this.r, cam = this.cam; cam.fov = c.fov; cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.l); cam.rotateZ(c.roll || 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    for (const b of bills) b.refresh(cam);
    r.setRenderTarget(this.rt); r.setClearColor(c.bg || '#000', 1); r.clear(); r.render(scene, cam);
    const U = this.comp.uniforms, D = this.down.uniforms, ap = c.a || 0, f = c.f || new THREE.Vector3(...c.p).distanceTo(new THREE.Vector3(...c.l));
    D.t.value = this.rt.texture; D.dT.value = this.rt.depthTexture; D.f.value = f; D.ap.value = ap; this.pass(this.down, this.a1);
    const B = this.blur.uniforms, bl = (s, d, dx, dy) => { B.t.value = s.texture; B.d.value.set(dx, dy); this.pass(this.blur, d); };
    bl(this.a1, this.a2, .0012, 0); bl(this.a2, this.a1, 0, .0012 * W / H); bl(this.a1, this.b1, .0042, 0); bl(this.b1, this.b2, 0, .0042 * W / H); bl(this.b2, this.b1, .0034, 0); bl(this.b1, this.b2, 0, .0034 * W / H);
    { const O = this.ao.uniforms; O.dT.value = this.rt.depthTexture; O.tf.value = Math.tan(c.fov * Math.PI / 360); this.pass(this.ao, this.o1); bl(this.o1, this.o2, .0009, 0); bl(this.o2, this.o1, 0, .0009 * W / H); }
    this.hot.uniforms.t.value = this.a1.texture; this.pass(this.hot, this.h1); bl(this.h1, this.h2, .004, 0); bl(this.h2, this.h1, 0, .004 * W / H); bl(this.h1, this.h2, .011, 0); bl(this.h2, this.h1, 0, .011 * W / H);
    U.oT.value = this.o1.texture; U.hT.value = this.h1.texture; U.gt.value = Math.round(this.gt * FPS) % 977 + 1; U.gr.value = c.gr ?? LOOK.bulir; U.aoK.value = c.ao ?? LOOK.halus; U.blm.value = c.blm ?? LOOK.pendar;
    U.t.value = this.rt.texture; U.dT.value = this.rt.depthTexture; U.b1.value = this.a1.texture; U.b2.value = this.b2.texture; U.f.value = f; U.ap.value = ap; U.al.value = al;
    U.vig.value = c.vig ?? .42; U.sat.value = (c.sat ?? 1) * .96; U.ex.value = c.ex ?? 1; U.flash.value = c.flash || 0; U.whip.value.set(...(c.whip || [0, 0])); U.zoomB.value = c.zoomB || 0; U.tint.value.set(...(c.tint || [1, 1, 1]));
    this.pass(this.comp, null);
  }
  caption(txt, k) {
    if (!txt) return; const x = this.cc.getContext('2d'), w = this.cc.width, h = this.cc.height, s = this.w / W;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); let fs = 74; x.font = `400 ${fs}px "Archivo Black"`; const tw = x.measureText(txt).width; if (tw > 900) fs *= 900 / tw;
    const p = lerp(.86, 1, back(k / .09)); x.translate(w / 2, h / 2); x.scale(s * p, s * p); x.font = `400 ${fs}px "Archivo Black"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.fillStyle = x.strokeStyle = '#0d0a12'; x.lineWidth = 17; x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 14 * s; x.shadowOffsetY = 7 * s; x.strokeText(txt, 0, 0); x.restore(); x.strokeText(txt, 0, 3); x.fillStyle = '#fff'; x.fillText(txt, 0, 0);
    this.ct.needsUpdate = true; this.pass(this.capM, null);
  }
}

/* ---------- lini masa ---------- */
// lines:[{id,text}]  words(VO asli):[{w,s,e}] | null => perkiraan
export function schedule(lines, vo, total = 60, tail = .9) {
  const L = lines.map(l => ({ ...l, words: l.text.split(/\s+/).map(w => ({ w })) }));
  if (vo && vo.words && vo.words.length === L.reduce((a, l) => a + l.words.length, 0)) { let i = 0; for (const l of L) for (const w of l.words) { const v = vo.words[i++]; w.s = v.s; w.e = v.e; } }
  else {
    let t = .12; for (const l of L) { for (const w of l.words) { const n = w.w.replace(/[^\p{L}\p{N}]/gu, '').length; w.s = t; t += .075 + n * .058; w.e = t; if (/[.!?]$/.test(w.w)) t += .3; else if (/[:,]$|\.\.\.$/.test(w.w)) t += .16; } t += l.gap || 0; }
    const k = (total - tail) / t; for (const l of L) for (const w of l.words) { w.s *= k; w.e *= k; }
  }
  for (const l of L) { l.s = l.words[0].s; l.e = l.words[l.words.length - 1].e; }
  // caption: 1-2 kata (gabung kata pendek)
  const caps = []; for (const l of L) { let i = 0; while (i < l.words.length) { const a = l.words[i], b = l.words[i + 1]; const j = b && !/[.,:!?]$/.test(a.w) && (a.w + b.w).length <= 10 && Math.min(a.w.length, b.w.length) <= 4; caps.push({ s: a.s, t: j ? a.w + ' ' + b.w : a.w, e: j ? b.e : a.e }); i += j ? 2 : 1; } }
  caps.forEach((c, i) => { const n = caps[i + 1]; c.x = n ? (n.s - c.e < .5 ? n.s : c.e + .25) : c.e + .35; });
  return { L, caps };
}
const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export class Film {
  constructor(def, vo, total = 60) {
    this.def = def; this.total = total; const { L, caps } = schedule(def.lines, vo, total); this.caps = caps; this.L = L; const by = Object.fromEntries(L.map(l => [l.id, l]));
    this.time = (id, word) => { const l = by[id]; if (word === undefined) return l.s; if (typeof word === 'number') return l.words[word].s; const w = l.words.find(q => norm(q.w) === norm(word)); if (!w) throw new Error('kata tidak ada: ' + id + '/' + word); return w.s; };
    this.shots = def.shots.map(s => ({ ...s, s: Math.max(0, this.time(...[].concat(s.at)) + (s.off ?? -.1)) })); this.shots[0].s = 0;
    this.shots.forEach((s, i) => { s.e = this.shots[i + 1] ? this.shots[i + 1].s : total; s.d = s.e - s.s; s.x = s.cut ? 0 : Math.min(.22, s.d * .3); });
    this.sfx = []; for (const s of this.shots) for (const [a, n, o] of s.sfx || []) this.sfx.push({ t: typeof a === 'number' ? s.s + a : this.time([].concat(s.line || s.at)[0], a), n, o: o || {} });
  }
  drawShot(R, s, T, al) {
    const t = T - s.s, set = this.def.sets[s.set], cue = (w, id) => this.time(id || [].concat(s.line || s.at)[0], w) - s.s;
    set.reset && set.reset(); const c = s.run(t, s.d, cue, set, T) || {}; const cp = c.p ? c : camPath(c.keys, t / s.d), sw = c.sway ?? 1;
    const cam = { ...c, ...cp }; const ds = Math.hypot(cp.p[0] - cp.l[0], cp.p[1] - cp.l[1], cp.p[2] - cp.l[2]) * .006 * sw;
    cam.p = [cp.p[0] + wob(T, .9, 1) * ds, cp.p[1] + wob(T, .8, 4) * ds, cp.p[2]]; cam.roll = (cp.roll || 0) + wob(T, .6, 2) * .004 * sw;
    if (c.shake) { const q = c.shake; cam.p = cam.p.map((v, i) => v + Math.sin(T * (71 + i * 13)) * q); cam.roll += Math.sin(T * 83) * q * .25; }
    R.gt = T; R.shot(set.scene, set.bills, cam, al);
  }
  frame(R, T) {
    T = clamp(T, 0, this.total - 1e-3); let i = this.shots.findIndex(s => T < s.e); if (i < 0) i = this.shots.length - 1; const s = this.shots[i];
    R.r.setRenderTarget(null); const k = i && s.x ? (T - s.s) / s.x : 1; if (k < 1) this.drawShot(R, this.shots[i - 1], T, 1); this.drawShot(R, s, T, k < 1 ? ss(0, 1, k) : 1);
    const c = this.caps.find(c => T >= c.s - .02 && T < c.x - .02); if (c) R.caption(c.t, T - c.s + .02);
    R.r.setRenderTarget(null);
  }
}
