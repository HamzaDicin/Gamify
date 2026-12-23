// Ouvriers en 3D (échelle 1) et portraits dessinés pour les dialogues.
import { THREE, Lot, V, hasard, uvMonde } from './core.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const peint = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const cap = (r, l, x, y, z, c, rx = 0, rz = 0) => peint(new THREE.CapsuleGeometry(r, l, 3, 9).rotateX(rx).rotateZ(rz).translate(x, y, z), c);
let mat, ombre;
export function ouvrier({ gilet = 0xff7a1a, casque = 0xf5f1e6, pantalon = 0x2f4256, peau = 0x6b4630, foulard = null } = {}) {
  mat ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
  const G = new THREE.Group(), mk = (l) => { const m = new THREE.Mesh(mergeGeometries(l), mat); m.castShadow = true; return m; };
  const tronc = [peint(new THREE.CylinderGeometry(.2, .165, .5, 12).scale(1, 1, .66).translate(0, 1.2, 0), gilet), peint(new THREE.SphereGeometry(.2, 12, 8).scale(1, .5, .66).translate(0, 1.45, 0), gilet), peint(new THREE.CylinderGeometry(.195, .185, .045, 12).scale(1, 1, .68).translate(0, 1.18, 0), 0xf3f0dc), peint(new THREE.CylinderGeometry(.17, .17, .16, 12).scale(1, 1, .7).translate(0, .93, 0), pantalon),
    peint(new THREE.CylinderGeometry(.05, .06, .12, 8).translate(0, 1.55, 0), peau), peint(new THREE.SphereGeometry(.105, 14, 10).scale(.92, 1.12, 1).translate(0, 1.67, .005), foulard ?? peau), peint(new THREE.SphereGeometry(.088, 12, 8).scale(.86, 1.05, .8).translate(0, 1.66, .045), peau),
    peint(new THREE.SphereGeometry(.128, 16, 8, 0, 7, 0, 1.55).scale(1, .95, 1.12).translate(0, 1.72, 0), casque), peint(new THREE.CylinderGeometry(.14, .145, .014, 16).scale(1, 1, 1.16).translate(0, 1.722, .02), casque)];
  G.add(mk(tronc)); const membre = (x, y, l) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(mk(l)); G.add(p); return p; };
  const bras = (s) => membre(.235 * s, 1.42, [cap(.05, .24, 0, -.14, 0, gilet), cap(.04, .22, 0, -.38, .03, peau, -.25), peint(new THREE.SphereGeometry(.048, 8, 6).translate(0, -.53, .07), 0xd9c9a4)]);
  const jambe = (s) => membre(.09 * s, .9, [cap(.075, .34, 0, -.2, 0, pantalon), cap(.06, .32, 0, -.6, 0, pantalon), peint(new THREE.BoxGeometry(.1, .09, .25).translate(0, -.85, .045), 0x3a2c22)]);
  ombre ||= new THREE.Mesh(new THREE.CircleGeometry(.34, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a2814, transparent: true, opacity: .34, depthWrite: false })); const om = ombre.clone(); om.position.y = .015; G.add(om);
  G.userData = { bd: bras(1), bg: bras(-1), jd: jambe(1), jg: jambe(-1), ph: Math.random() * 9, but: null, v: 1.1, mode: 'attend' };
  return G;
}
export function animer(o, dt, t, vitesse = 1) {
  const u = o.userData, p = t * vitesse + u.ph; let m = u.mode;
  if (u.route) { const b = u.route[u.i || 0], dx = b[0] - o.position.x, dz = b[1] - o.position.z, d = Math.hypot(dx, dz), pas = u.v * vitesse * dt; if (d < pas + .05) { u.i = ((u.i || 0) + 1) % u.route.length; u.repos = b[2] || 0; } else if (u.repos > 0) { u.repos -= dt * vitesse; m = u.travail || 'attend'; } else { o.position.x += dx / d * pas; o.position.z += dz / d * pas; o.rotation.y = Math.atan2(dx, dz); m = u.charge ? 'porte' : 'marche'; } }
  const s = Math.sin(p * 6.2); u.jd.rotation.x = u.jg.rotation.x = u.bd.rotation.x = u.bg.rotation.x = 0; o.children[0].rotation.x = 0; u.bd.rotation.z = .08; u.bg.rotation.z = -.08;
  if (m === 'marche' || m === 'porte') { u.jd.rotation.x = s * .55; u.jg.rotation.x = -s * .55; u.bd.rotation.x = m === 'porte' ? -1.35 : -s * .5; u.bg.rotation.x = m === 'porte' ? -1.35 : s * .5; }
  else if (m === 'travaille') { const k = Math.sin(p * 3.4); o.children[0].rotation.x = .34; u.bd.rotation.x = -.9 + k * .45; u.bg.rotation.x = -.8 - k * .3; u.jd.rotation.x = .12; }
  else if (m === 'boit') { u.bd.rotation.x = -2.3 + Math.sin(p) * .15; } else { o.children[0].rotation.x = Math.sin(p * .9) * .02; u.bd.rotation.x = Math.sin(p * .7) * .06; }
  const T = o.children[0], a = T.rotation.x; T.position.set(0, .93 * (1 - Math.cos(a)), -.93 * Math.sin(a)); for (const b of [u.bd, u.bg]) { b.position.y = .93 + .49 * Math.cos(a); b.position.z = .49 * Math.sin(a); }
}

// --- Portraits (SVG original) ---
const PEAU = { kadra: ['#7a4b33', '#5b3524'], robleh: ['#6a3f2a', '#4c2b1d'], warsama: ['#5b3626', '#3f2419'], technicien: ['#8a5a3e', '#68402b'], joueur: ['#754831', '#563222'], nasteho: ['#80503a', '#5f3828'] };
const oeil = (x, y, k = 1, cerne = '') => `<path d="M${x - 9} ${y}q9 ${-7 * k} 18 0q-9 ${6 * k} -18 0z" fill="#f6efe4"/><circle cx="${x + .5}" cy="${y - .3}" r="${3.4 * k}" fill="#24140d"/><path d="M${x - 10} ${y}q10 ${-9 * k} 20 .5" fill="none" stroke="#1d0f09" stroke-width="2.3" stroke-linecap="round"/>${cerne}`;
export function portrait(qui, j = {}) {
  const f = qui === 'joueur' && j.genre !== 'h', [p, o] = PEAU[qui] || PEAU.joueur, voile = { kadra: ['#1f5c63', '#164349'], nasteho: ['#c9a15a', '#a98142'] }[qui] || (f ? ['#a8443a', '#83322b'] : null);
  const gilet = { kadra: '#12304a', technicien: '#e9e4d6', nasteho: '#e9e4d6' }[qui] || '#ff7a1a', casque = { kadra: '#f4f0e6', robleh: '#f2b632', warsama: '#3f8fc0', technicien: null, nasteho: null }[qui] ?? (qui === 'joueur' ? j.casque || '#1fa7a0' : null), age = qui === 'kadra';
  return `<svg viewBox="0 0 160 170" aria-hidden="true"><defs><linearGradient id="f${qui}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d8b4"/><stop offset="1" stop-color="#cdb98f"/></linearGradient><clipPath id="c${qui}"><rect width="160" height="170" rx="6"/></clipPath><linearGradient id="p${qui}" x1="0" x2="1"><stop offset=".45" stop-color="${p}"/><stop offset="1" stop-color="${o}"/></linearGradient></defs>
  <g clip-path="url(#c${qui})"><rect width="160" height="170" fill="url(#f${qui})"/><path d="M0 128l30-10 0-22 26 0 0 14 44 -4 0 -26 24 0 0 30 36 6v60H0z" fill="#b7a47c" opacity=".55"/>
  <path d="M14 172c2-32 24-42 48-47h36c26 5 46 15 48 47z" fill="${gilet}"/><path d="M62 125l18 26 18-26z" fill="${voile ? voile[0] : '#d8d2c2'}"/>${gilet === '#ff7a1a' ? '<path d="M38 132l8 40M122 132l-8 40" stroke="#f6f0c8" stroke-width="9"/>' : ''}<path d="M106 128c22 4 38 14 40 44h-24z" fill="#000" opacity=".12"/>
  ${voile ? `<path d="M36 78c-6 34 2 58 18 66 14 8 40 8 54 0 16-10 22-36 16-66-4-34-22-48-44-48S40 46 36 78z" fill="${voile[0]}"/><path d="M96 34c20 8 28 26 29 48 2 30-4 52-18 62 6-30 2-80-11-110z" fill="${voile[1]}"/>` : `<path d="M66 108h28v24c-8 9-20 9-28 0z" fill="${o}"/>`}
  <path d="M48 74c0-27 14-38 32-38s32 11 32 38c0 13-2 26-9 36-6 9-15 14-23 14s-17-5-23-14c-7-10-9-23-9-36z" fill="url(#p${qui})"/>${voile ? '' : `<path d="M47 80c-6-2-8 14 1 17zM113 80c6-2 8 14-1 17z" fill="${p}"/>`}
  ${oeil(66, 80, age ? .85 : 1)}${oeil(94, 80, age ? .85 : 1)}<path d="M55 ${qui === 'robleh' ? 67 : 69}q10-6 21 ${qui === 'kadra' ? 1 : -1}M84 ${qui === 'kadra' ? 70 : 68}q11-5 21 1" stroke="#1d0f09" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M80 80c-1 8-6 14-5 17 2 3 8 3 11 0" stroke="${o}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="${{ robleh: 'M66 106q14 12 28 0q-14 4-28 0z', warsama: 'M71 108q9 3 18 0', kadra: 'M69 108q11 -2 22 -1' }[qui] || 'M69 107q11 6 22 0'}" fill="${qui === 'robleh' ? '#f6efe4' : 'none'}" stroke="#3a1a12" stroke-width="2.6" stroke-linecap="round"/>
  ${age ? `<path d="M58 90q6 4 13 1M89 91q7 3 13-1M60 100q-2 6 1 11M100 100q2 6-1 11M68 60q12-3 24 0" stroke="${o}" stroke-width="1.5" fill="none"/>` : ''}${qui === 'robleh' ? '<path d="M50 96c3 18 14 29 30 29s27-11 30-29c-4 10-9 14-15 13-6-5-24-5-30 0-6 1-11-3-15-13z" fill="#1d120d" opacity=".82"/><path d="M66 106q14 12 28 0q-14 4-28 0z" fill="#f6efe4"/>' : ''}
  ${qui === 'technicien' ? '<circle cx="66" cy="81" r="12" fill="none" stroke="#2b2b2b" stroke-width="2.4"/><circle cx="94" cy="81" r="12" fill="none" stroke="#2b2b2b" stroke-width="2.4"/><path d="M78 80h4" stroke="#2b2b2b" stroke-width="2.4"/><path d="M47 70c-3-30 14-40 33-40s37 10 33 40c-6-14-14-18-33-18s-27 4-33 18z" fill="#22160f"/>' : ''}
  ${casque ? `<path d="M41 62c0-30 17-46 39-46s39 16 39 46z" fill="${casque}"/><path d="M80 16c22 0 39 16 39 46H98c2-22-6-38-18-46z" fill="#000" opacity=".13"/><path d="M72 17c4-3 12-3 16 0l3 45H69z" fill="#fff" opacity=".2"/><path d="M34 62q46-13 92 0c3 5 0 8-4 7q-42-9-84 0c-4 1-7-2-4-7z" fill="${casque}"/><path d="M36 67q44-10 88 0" stroke="#000" stroke-opacity=".22" stroke-width="2.5" fill="none"/>` : ''}</g></svg>`;
}
