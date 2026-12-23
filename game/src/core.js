// Moteur : rendu, lumière du jour, caméra, coupe, qualité automatique.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export const doux = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export function hasard(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const HEURES = [ // heure, ciel haut, horizon, soleil, force, ambiance ciel, ambiance sol, force ambiance
  [0, 0x0b1626, 0x24344a, 0x8fb0e0, .5, 0x4c6690, 0x2c2a30, 1.0],
  [5, 0x2b4664, 0xb98f86, 0xe8b8a0, 1.2, 0x9fb4d0, 0x6e6058, 1.75],
  [6.2, 0x5d86a8, 0xf3c79a, 0xffb673, 2.2, 0xb2c6da, 0x9a826c, 1.7],
  [8, 0x7fb0cc, 0xf2e2c6, 0xffe2b8, 2.9, 0xcfe0ea, 0xbba380, 1.8],
  [12, 0x86b9d4, 0xf4ecda, 0xfff6e6, 3.3, 0xdce9f0, 0xcdb795, 1.8],
  [16, 0x82adc6, 0xf4e0c2, 0xffe6bf, 3.0, 0xd3e0e8, 0xc0a27c, 1.75],
  [18, 0x6f8dA6, 0xf0bd92, 0xffbd8a, 2.5, 0xc6c4d0, 0xb39880, 1.8],
  [19.2, 0x22344e, 0x9a6a62, 0xff8a5a, .7, 0x66769a, 0x4a3a3c, 1.1],
  [21, 0x0d1a2c, 0x2a3850, 0x8fb0e0, .5, 0x4c6690, 0x2c2a30, 1.0],
  [24, 0x0b1626, 0x24344a, 0x8fb0e0, .5, 0x4c6690, 0x2c2a30, 1.0]];
const NIVEAUX = { bas: { pr: .8, ombre: 0 }, moyen: { pr: 1.25, ombre: 1024 }, haut: { pr: 2, ombre: 2048 } };

export class Core {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; r.localClippingEnabled = true;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(36, .5, .05, 260);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .03;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xccaa88, 1.4); this.scene.add(this.sun, this.sun.target, this.hemi);
    this.uCiel = { haut: { value: new THREE.Color() }, bas: { value: new THREE.Color() } };
    this.ciel = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.uCiel,
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 haut; uniform vec3 bas; varying vec3 p; void main(){ float t = smoothstep(-.12,.55,p.y); vec3 c = mix(bas,haut,t); c = mix(c, bas*.78, smoothstep(-.05,-.7,p.y)); gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
    this.ciel.renderOrder = -10; this.scene.add(this.ciel); this.scene.fog = new THREE.Fog(0xffffff, 60, 190);
    this.coupe = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e4); this.uCoupe = { value: new THREE.Vector4(0, 0, -1, 1e4) }; this.uJour = { value: 1 };
    this.orbite = { t: V(0, 0, 0), d: 40, az: .6, el: .6, min: 6, max: 70, elMin: .08, elMax: 1.45 }; this.vue = null; this.libre = true;
    this.inset = { haut: 0, bas: 0 }; this.insetVu = { haut: 0, bas: 0 }; this.secousse = 0;
    this.maj = new Set(); this.t = 0; this.jeu = null; this.niveau = 'moyen'; this.auto = true; this.mesure = { n: 0, t: 0 };
    this.portee = 34; this.setHeure(9); this.setNiveau('moyen'); this.taille();
    addEventListener('resize', () => this.taille()); this._pointeurs(canvas);
    let avant = performance.now(); const tick = (now) => { requestAnimationFrame(tick); const brut = (now - avant) / 1000; avant = now; if (this.pause) return; this.image(Math.min(brut, .1), brut); }; requestAnimationFrame(tick);
  }
  setNiveau(n) { this.niveau = n; const q = NIVEAUX[n]; this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.pr)); this.sun.castShadow = q.ombre > 0; if (q.ombre) { this.sun.shadow.mapSize.set(q.ombre, q.ombre); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } this.taille(); }
  taille() { const w = innerWidth, h = innerHeight; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  setHeure(h) {
    this.heure = h = ((h % 24) + 24) % 24; let i = 0; while (HEURES[i + 1][0] < h) i++;
    const a = HEURES[i], b = HEURES[i + 1], t = (h - a[0]) / (b[0] - a[0]), c = (k) => new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), t);
    this.uCiel.haut.value.copy(c(1)); this.uCiel.bas.value.copy(c(2)); this.scene.fog.color.copy(c(2)); this.sun.color.copy(c(3)); this.sun.intensity = lerp(a[4], b[4], t); this.hemi.color.copy(c(5)); this.hemi.groundColor.copy(c(6)); this.hemi.intensity = lerp(a[7], b[7], t);
    this.uJour.value = clamp(this.sun.intensity / 3.4, .25, 1);
    const jour = h > 5.4 && h < 19.2, k = jour ? (h - 5.4) / 13.8 : ((h + 24 - 19.2) % 24) / 10.2, an = Math.PI * clamp(k, .06, .94);
    this.dirSoleil = V(Math.cos(an) * 1, Math.sin(an) * .95 + .12, .42).normalize();
  }
  cadrer(portee) { this.portee = portee; }
  couper(z) { // plan de coupe parallèle à la façade ; null : pas de coupe
    this.coupe.constant = z == null ? 1e4 : z; this.uCoupe.value.set(0, 0, -1, this.coupe.constant);
  }
  regarder(v, duree = 1.4) { // v : {t,d,az,el}
    const o = this.orbite; for (const k of ['min', 'max', 'elMin', 'elMax']) if (v[k] != null) o[k] = v[k];
    const b = this.vue?.a ?? o; let az = v.az ?? b.az; while (az - o.az > Math.PI) az -= 2 * Math.PI; while (az - o.az < -Math.PI) az += 2 * Math.PI;
    const but = { t: v.t ?? b.t.clone(), d: v.d ?? b.d, az, el: v.el ?? b.el }; // ce qui n'est pas demandé garde la destination en cours, pas le milieu du trajet
    if (!duree) { o.t.copy(but.t); o.d = but.d; o.az = but.az; o.el = but.el; this.vue?.ok(); this.vue = null; return Promise.resolve(); }
    return new Promise((ok) => { this.vue?.ok(); this.vue = { de: { t: o.t.clone(), d: o.d, az: o.az, el: o.el }, a: but, k: 0, duree, ok }; });
  }
  image(dt, brut) {
    this.t += dt; const o = this.orbite;
    if (this.vue) { const v = this.vue; v.k = Math.min(1, v.k + dt / v.duree); const e = ease(v.k); o.t.lerpVectors(v.de.t, v.a.t, e); o.d = lerp(v.de.d, v.a.d, e); o.az = lerp(v.de.az, v.a.az, e); o.el = lerp(v.de.el, v.a.el, e); if (v.k >= 1) { this.vue = null; v.ok(); } }
    for (const f of [...this.maj]) f(dt, this.t);
    const c = this.camera, el = o.el; c.position.set(o.t.x + o.d * Math.cos(el) * Math.sin(o.az), o.t.y + o.d * Math.sin(el), o.t.z + o.d * Math.cos(el) * Math.cos(o.az));
    if (this.secousse > .001) { const s = this.secousse * o.d * .01; c.position.x += (Math.random() - .5) * s; c.position.y += (Math.random() - .5) * s; this.secousse *= Math.exp(-dt * 5); }
    c.lookAt(o.t); const iv = this.insetVu, f = 1 - Math.exp(-dt * 7); iv.haut = lerp(iv.haut, this.inset.haut, f); iv.bas = lerp(iv.bas, this.inset.bas, f);
    const w = innerWidth, h = innerHeight; const libre = Math.max(.3, (h - iv.bas - iv.haut) / h); c.fov = 2 * Math.atan(Math.tan(18 * Math.PI / 180) / Math.pow(libre, .75)) * 180 / Math.PI; c.near = Math.max(.02, o.d * .02); c.setViewOffset(w, h, 0, (iv.bas - iv.haut) / 2, w, h);
    const P = this.portee; this.sun.target.position.copy(o.t); this.sun.position.copy(o.t).addScaledVector(this.dirSoleil, P * 2); const sc = this.sun.shadow.camera; if (sc.right !== P) { sc.left = -P; sc.right = P; sc.top = P; sc.bottom = -P; sc.near = P * .2; sc.far = P * 4.2; sc.updateProjectionMatrix(); this.sun.shadow.normalBias = P * .0012; }
    this.ciel.position.copy(c.position); this.scene.fog.near = Math.max(o.d * 1.3, 55); this.scene.fog.far = this.scene.fog.near + 130;
    this.renderer.render(this.scene, c);
    if (this.auto && document.visibilityState === 'visible' && brut < 1) { const m = this.mesure; m.n++; m.t += brut; if (m.t > 2.5) { const ips = m.n / m.t; this.ips = ips; m.n = m.t = 0; if (ips < 27) { if (this.niveau === 'haut') this.setNiveau('moyen'); else if (this.niveau === 'moyen') this.setNiveau('bas'); this.bride = true; } else if (ips > 55 && !this.bride && this.niveau === 'moyen') this.setNiveau('haut'); } }
  }
  // --- Toucher ---
  _pointeurs(cv) {
    const P = new Map(); let ecart = 0; const o = this.orbite;
    cv.addEventListener('pointerdown', (e) => { try { cv.setPointerCapture(e.pointerId); } catch { /* doigt déjà levé */ } P.set(e.pointerId, [e.clientX, e.clientY]); if (this.jeu && P.size === 1) { this.jeu.actif = true; this.jeu.bas?.(e.clientX, e.clientY, e); } ecart = 0; });
    cv.addEventListener('pointermove', (e) => {
      const a = P.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; a[0] = e.clientX; a[1] = e.clientY;
      if (this.jeu && this.jeu.actif) { this.jeu.bouge?.(e.clientX, e.clientY, dx, dy); if (!this.jeu.camera) return; }
      if (!this.libre || this.vue) return;
      if (P.size === 1) { o.az -= dx * .006; o.el = clamp(o.el + dy * .005, o.elMin, o.elMax); this.touche = this.t; }
      else if (P.size === 2) { const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (ecart) o.d = clamp(o.d * ecart / d, o.min, o.max); ecart = d; this.touche = this.t; }
    });
    const fin = (e) => { if (!P.delete(e.pointerId)) return; ecart = 0; if (this.jeu && this.jeu.actif && !P.size) { this.jeu.actif = false; this.jeu.haut?.(e.clientX, e.clientY); } };
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    cv.addEventListener('wheel', (e) => { if (this.libre) o.d = clamp(o.d * (1 + e.deltaY * .001), o.min, o.max); }, { passive: true });
  }
  rayon(x, y) { const r = this._r || (this._r = new THREE.Raycaster()); this.camera.updateMatrixWorld(); r.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), this.camera); return r; }
  surPlan(x, y, n, p) { const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, p); return this.rayon(x, y).ray.intersectPlane(pl, V(0, 0, 0)); }
  ecran(v) { this.camera.updateMatrixWorld(); const p = v.clone().project(this.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }
}

// --- Matière et géométrie ---
const cv = (n, m = n) => { const c = document.createElement('canvas'); c.width = n; c.height = m; return c; };
function tex(c, rep = true, couleur = true) { const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (couleur) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function bruit(n, base, amp, seed, grain = 1, taches = 0) {
  const c = cv(n), g = c.getContext('2d'), r = hasard(seed); g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, n, n);
  for (let i = 0; i < taches; i++) { const x = r() * n, y = r() * n, R = n * (.05 + r() * .2), s = r() > .5 ? 255 : 0; for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, R); gr.addColorStop(0, `rgba(${s},${s},${s},.055)`); gr.addColorStop(1, `rgba(${s},${s},${s},0)`); g.fillStyle = gr; g.fillRect(0, 0, n, n); } }
  const d = g.getImageData(0, 0, n, n); for (let i = 0; i < d.data.length; i += 4) { const v = (r() - .5) * amp * (r() < grain ? 1 : 0); d.data[i] += v; d.data[i + 1] += v; d.data[i + 2] += v; } g.putImageData(d, 0, 0); return c;
}
const T = {};
export function textures() {
  if (T.beton) return T; let c, g, r;
  c = bruit(256, '190,190,184', 26, 3, 1, 26); g = c.getContext('2d'); r = hasard(5); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(60,60,58,${.1 + r() * .25})`; g.beginPath(); g.arc(r() * 256, r() * 256, .5 + r() * 1.4, 0, 7); g.fill(); } T.beton = tex(c);
  c = bruit(256, '226,203,160', 34, 7, 1, 40); g = c.getContext('2d'); r = hasard(11); for (let i = 0; i < 260; i++) { const s = 90 + r() * 110; g.fillStyle = `rgba(${s},${s * .85},${s * .65},.55)`; g.beginPath(); g.ellipse(r() * 256, r() * 256, .6 + r() * 1.8, .5 + r() * 1.2, r() * 3, 0, 7); g.fill(); } T.sable = tex(c);
  c = bruit(256, '196,156,104', 26, 9, 1, 30); g = c.getContext('2d'); for (let y = 0; y < 256; y += 32) { g.fillStyle = y % 64 ? 'rgba(90,55,25,.09)' : 'rgba(255,230,190,.08)'; g.fillRect(0, y, 256, 30); g.fillStyle = 'rgba(60,35,15,.45)'; g.fillRect(0, y + 30, 256, 2); } r = hasard(4); g.strokeStyle = 'rgba(90,55,25,.22)'; for (let i = 0; i < 70; i++) { const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + r() * 6 - 3, 160, y + r() * 6 - 3, 256, y); g.stroke(); } T.bois = tex(c);
  c = bruit(128, '120,92,78', 60, 13, 1, 20); g = c.getContext('2d'); r = hasard(6); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${150 + r() * 50},${70 + r() * 30},${30 + r() * 20},.3)`; g.fillRect(r() * 128, r() * 128, 3 + r() * 14, 2 + r() * 5); } T.acier = tex(c);
  c = cv(64); g = c.getContext('2d'); g.fillStyle = '#777'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 9; for (let i = -64; i < 128; i += 21.33) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 26, 64); g.stroke(); } T.nervure = tex(c, true, false);
  c = bruit(256, '178,176,168', 24, 21, 1, 14); g = c.getContext('2d'); g.fillStyle = 'rgba(105,103,98,.85)'; for (let y = 0; y < 256; y += 64) { g.fillRect(0, y, 256, 4); for (let x = (y / 64) % 2 ? 64 : 0; x < 256; x += 128) g.fillRect(x, y, 4, 64); } T.parpaing = tex(c);
  c = bruit(256, '92,88,86', 22, 31, 1, 20); T.route = tex(c);
  c = bruit(128, '236,228,212', 10, 41, 1, 18); T.enduit = tex(c);
  return T;
}
let N = 0;
export function matiere(core, o) { // matière standard, sensible au plan de coupe
  const { map, bump, ...x } = o; const m = new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, clippingPlanes: [core.coupe], ...x }); if (map) m.map = map; if (bump) { m.bumpMap = bump; m.bumpScale = 1.4; } m.name = 'm' + N++; return m;
}
/** Matière de section : colorie les faces arrière comme si le plan de coupe était plein (terre en couches, granulats du béton). */
export function section(core, genre) {
  const coul = { beton: 'vec3(.60,.60,.57)', terre: 'vec3(.62,.47,.30)', socle: 'vec3(.035,.10,.16)', proprete: 'vec3(.70,.69,.64)' }[genre];
  return new THREE.ShaderMaterial({ side: THREE.BackSide, clipping: true, clippingPlanes: [core.coupe], uniforms: { uC: core.uCoupe, uJ: core.uJour },
    vertexShader: '#include <clipping_planes_pars_vertex>\nvarying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; vec4 mvPosition = viewMatrix * p;\n#include <clipping_planes_vertex>\n gl_Position = projectionMatrix * mvPosition; }',
    fragmentShader: `#include <clipping_planes_pars_fragment>\nuniform vec4 uC; uniform float uJ; varying vec3 w;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float g(vec2 p){ vec2 i=floor(p),f=fract(p); float d=1.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),c=o+vec2(h(i+o),h(i+o+7.3))-f; d=min(d,length(c)); } return d; }
      void main(){
      #include <clipping_planes_fragment>
      vec3 dir = w - cameraPosition; float t = -(dot(uC.xyz,cameraPosition)+uC.w)/dot(uC.xyz,dir); vec3 p = (t>0.&&t<1.) ? cameraPosition + dir*t : w; vec2 q = p.xy; vec3 c = ${coul};
      ${genre === 'terre' ? 'float y = q.y + (n(q*.6)-.5)*.35; c = y > -.32 ? vec3(.76,.60,.40) : y > -1.15 ? vec3(.68,.50,.31) : y > -2.1 ? vec3(.55,.40,.27) : vec3(.42,.33,.27); c *= .88 + .24*n(q*9.) ; c *= .94+.12*n(q*46.); float s = g(q*2.6); if (y < -1.15 && s < .22) c = mix(c, vec3(.36,.33,.31), .8);' : ''}
      ${genre === 'beton' ? 'float s = g(q*26.); c *= .9+.2*n(q*90.); if (s < .36) c = mix(vec3(.45,.43,.42), vec3(.74,.70,.64), h(floor(q*26.))); ' : ''}
      ${genre === 'proprete' ? 'c *= .85+.3*n(q*60.);' : ''}
      gl_FragColor = vec4(c*(.45+.75*uJ),1.);\n#include <colorspace_fragment>\n}` });
}
export function uvMonde(g, k = 1) { // UV selon les vraies dimensions : 1 répétition = k mètres
  if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) { uv[i * 2] = p.getX(i) / k; uv[i * 2 + 1] = p.getZ(i) / k; } else if (ax > az) { uv[i * 2] = p.getZ(i) / k; uv[i * 2 + 1] = p.getY(i) / k; } else { uv[i * 2] = p.getX(i) / k; uv[i * 2 + 1] = p.getY(i) / k; } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
/** Regroupe des formes par matière pour garder peu d'appels de dessin. */
export class Lot {
  constructor() { this.m = new Map(); }
  add(g, mat, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1))); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return this; }
  box(w, h, d, mat, x, y, z, ry, rx, rz) { return this.add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry, rx, rz); }
  cyl(r, h, mat, x, y, z, n = 10, r2 = r, ry, rx, rz) { return this.add(new THREE.CylinderGeometry(r2, r, h, n), mat, x, y, z, ry, rx, rz); }
  barre(a, b, r, mat, n = 6) { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), n, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); return this.add(g, mat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); }
  fin(ombre = true, k = 2) { const G = new THREE.Group(); for (const [mat, l] of this.m) { const g = mergeGeometries(l); uvMonde(g, mat.userData.k || k); const m = new THREE.Mesh(g, mat); m.castShadow = ombre; m.receiveShadow = true; G.add(m); } return G; }
}
/** Tube le long d'une ligne brisée, avec coudes arrondis : la forme réelle d'une barre pliée. */
export function tubeBarre(pts, r, rayonCoude, n = 8) {
  const c = new THREE.CurvePath(); let p = pts[0].clone();
  for (let i = 1; i < pts.length; i++) { const a = pts[i]; if (i < pts.length - 1) { const u = a.clone().sub(p), w = pts[i + 1].clone().sub(a), k = Math.min(rayonCoude, u.length() * .45, w.length() * .45), e = a.clone().addScaledVector(u.normalize(), -k), s = a.clone().addScaledVector(w.normalize(), k); c.add(new THREE.LineCurve3(p, e)); c.add(new THREE.QuadraticBezierCurve3(e, a.clone(), s)); p = s; } else c.add(new THREE.LineCurve3(p, a.clone())); }
  c.getPoint = function (t) { const L = this.getCurveLengths(), d = t * L[L.length - 1]; let i = 0; while (i < L.length - 1 && L[i] < d) i++; const s = this.curves[i], l0 = i ? L[i - 1] : 0, l = L[i] - l0; return s.getPointAt(clamp(l ? (d - l0) / l : 0)); };
  return new THREE.TubeGeometry(c, Math.max(12, pts.length * 14), r, n, false);
}
export function vider(o) { o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); o.removeFromParent(); }
