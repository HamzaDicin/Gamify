// La maquette vivante : tout le chantier en miniature, à l'échelle, modifiable et découpable.
import { THREE, V, Lot, textures, matiere, section, uvMonde, hasard, clamp, lerp, doux, tubeBarre, vider } from './core.js';
import { ouvrier, animer } from './personnages.js';
export const AX = [-6, -2, 2, 6], AZ = [-5, 0, 5], PROF = 1.10;
const X0 = -23, X1 = 29, Z0 = -17, Z1 = 20;

export function mats(core) {
  if (core.mats) return core.mats; const t = textures(), m = (o, k) => { const x = matiere(core, o); if (k) x.userData.k = k; return x; };
  return core.mats = {
    sable: m({ map: t.sable, color: 0xf3dfba }, 5), beton: m({ map: t.beton, color: 0xb9bbb5, bump: t.beton }, 1.6), frais: m({ map: t.beton, color: 0x7c7f7c, roughness: .35 }, 1.6), proprete: m({ map: t.beton, color: 0xd4d0c2 }, 1.2),
    acier: m({ map: t.acier, bump: t.nervure, color: 0xd2a88c, roughness: .62, metalness: .45 }, .06), bois: m({ map: t.bois, color: 0xe8c998 }, 1.2), boisF: m({ map: t.bois, color: 0xb58a58 }, 1.2), parpaing: m({ map: t.parpaing, color: 0xd6d2c6, bump: t.parpaing }, .8),
    route: m({ map: t.route, color: 0xb9b2a8 }, 4), enduit: m({ map: t.enduit, color: 0xffffff }, 2), ocre: m({ map: t.enduit, color: 0xe3bf8d }, 2), rose: m({ map: t.enduit, color: 0xd9a58a }, 2), bleu: m({ color: 0x12304a, roughness: .5 }), orange: m({ color: 0xff7a1a, roughness: .5 }), turquoise: m({ color: 0x1fa7a0, roughness: .5 }), jaune: m({ color: 0xf0b02c, roughness: .5, metalness: .1 }), blanc: m({ color: 0xf4f1e8, roughness: .6 }), noir: m({ color: 0x2a2c2e, roughness: .7 }), gris: m({ color: 0x9aa0a2, roughness: .4, metalness: .6 }), tole: m({ color: 0xc9cdc9, roughness: .45, metalness: .3 }),
    tronc: m({ color: 0x6b4d35 }), feuille: m({ color: 0x7c8f4a, roughness: 1 }), feuille2: m({ color: 0x94a45a, roughness: 1 }), citerne: m({ color: 0x23272b, roughness: .45 }), vitre: m({ color: 0x24414d, roughness: .15, metalness: .4 }), fissure: m({ color: 0x17110d, roughness: 1 }), verre: m({ color: 0xffd9a0, emissive: 0xffa94d, emissiveIntensity: 0 }), gravier: m({ map: t.beton, color: 0x8d8b88, bump: t.sable }, .6), rouge: m({ color: 0xc23b2c, roughness: .6 }),
    cBeton: section(core, 'beton'), cTerre: section(core, 'terre'), cSocle: section(core, 'socle'), cProprete: section(core, 'proprete') };
}
/** Terrain plein, avec fouilles rectangulaires : [x0,x1,z0,z1,profondeur]. Le volume reste fermé pour la coupe. */
export function terrain(core, X, Z, fond, trous) {
  const xs = [...new Set([X[0], X[1], ...trous.flatMap((t) => [t[0], t[1]])])].sort((a, b) => a - b), zs = [...new Set([Z[0], Z[1], ...trous.flatMap((t) => [t[2], t[3]])])].sort((a, b) => a - b), nx = xs.length - 1, nz = zs.length - 1;
  const H = (i, j) => { if (i < 0 || j < 0 || i >= nx || j >= nz) return -fond; const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2; let h = 0; for (const t of trous) if (x > t[0] && x < t[1] && z > t[2] && z < t[3]) h = Math.min(h, -t[4]); return h; };
  const p = [], q = (a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = xs[i], b = xs[i + 1], c = zs[j], d = zs[j + 1], h = H(i, j); q([a, h, d], [b, h, d], [b, h, c], [a, h, c]); q([a, -fond, c], [b, -fond, c], [b, -fond, d], [a, -fond, d]);
    let k; if ((k = H(i + 1, j)) < h) q([b, h, d], [b, k, d], [b, k, c], [b, h, c]); if ((k = H(i - 1, j)) < h) q([a, h, c], [a, k, c], [a, k, d], [a, h, d]); if ((k = H(i, j + 1)) < h) q([a, h, d], [a, k, d], [b, k, d], [b, h, d]); if ((k = H(i, j - 1)) < h) q([b, h, c], [b, k, c], [a, k, c], [a, h, c]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); uvMonde(g, 5); return g;
}
function palmier(L, M, x, z, k, r) { // acacia en parasol
  const h = 2.4 * k, n = 4; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + r() * 1.2, e = V(x + Math.cos(a) * 1.7 * k, h + (.7 + r() * .4) * k, z + Math.sin(a) * 1.7 * k); L.barre(V(x, h * .45, z), e, .06 * k, M.tronc, 5); L.add(new THREE.SphereGeometry((1.15 + r() * .4) * k, 9, 6).scale(1, .3, 1), i % 2 ? M.feuille : M.feuille2, e.x, e.y + .15 * k, e.z); }
  L.barre(V(x, 0, z), V(x + .1, h * .5, z), .13 * k, M.tronc, 6); L.add(new THREE.SphereGeometry(1.3 * k, 10, 6).scale(1, .3, 1), M.feuille2, x, h + 1.1 * k, z);
}
function maison(L, M, x, z, w, d, h, mur, r, face = 1) {
  L.box(w, h, d, mur, x, h / 2, z); for (const [a, b, c, e] of [[w, .18, 0, d / 2 - .09], [w, .18, 0, -d / 2 + .09], [.18, d, w / 2 - .09, 0], [.18, d, -w / 2 + .09, 0]]) L.box(a, .5, b, mur, x + c, h + .25, z + e);
  L.box(1, 2.1, .08, M.turquoise, x - w * .2, 1.05, z + face * d / 2); for (let i = 0; i < 2; i++) { L.box(1.1, 1, .08, M.vitre, x + w * (.12 + i * .24), 1.6, z + face * d / 2); L.box(1.3, .1, .3, M.blanc, x + w * (.12 + i * .24), 2.2, z + face * d / 2); }
  L.cyl(.55, 1.1, M.citerne, x + w * .25, h + .75, z - d * .2, 14); L.cyl(.2, .12, M.citerne, x + w * .25, h + 1.36, z - d * .2, 10); if (r() > .4) { L.cyl(.04, 1.5, M.gris, x - w * .3, h + .75, z); L.box(.9, .04, .04, M.gris, x - w * .3, h + 1.4, z); }
}
/** Le bâtiment voisin, inachevé, avec sa longue fissure diagonale. */
function voisin(L, M) {
  const cx = 22, cz = -3; for (const x of [-3.6, 0, 3.6]) for (const z of [-4, 0, 4]) { L.box(.28, 3, .28, M.beton, cx + x, 1.5, cz + z); L.box(.28, 2.2, .28, M.beton, cx + x, 4.3, cz + z); for (const [a, b] of [[-.08, -.08], [.08, .08], [-.08, .08], [.08, -.08]]) L.cyl(.014, .8, M.acier, cx + x + a, 5.7, cz + z + b, 4); }
  L.box(7.9, .2, 8.7, M.beton, cx, 3.1, cz); L.box(7.2, 2.9, .2, M.parpaing, cx, 1.5, cz + 4); L.box(.2, 2.9, 7.8, M.parpaing, cx - 3.6, 1.5, cz); L.box(.2, 2.9, 7.8, M.parpaing, cx + 3.6, 1.5, cz); L.box(.2, 1.5, 3.8, M.parpaing, cx - 3.6, 3.95, cz + 2); L.box(3.4, 1.9, .2, M.parpaing, cx - 1.8, 4.15, cz + 4);
  L.box(1.1, 1.2, .24, M.vitre, cx + 1.7, 1.7, cz + 4); L.box(1.1, 1.2, .24, M.vitre, cx - 1.6, 1.7, cz + 4);
  const f = (pts, o) => { const r = hasard(77); for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = 7; let px = a[0], py = a[1]; for (let k = 1; k <= n; k++) { const x = lerp(a[0], b[0], k / n) + (r() - .5) * .16, y = lerp(a[1], b[1], k / n) + (r() - .5) * .1, l = Math.hypot(x - px, y - py) + .03, w = .045 + .05 * Math.sin((i + k / n) / (pts.length - 1) * 3.1); if (o === 'z') L.box(l, w, .03, M.fissure, cx + (x + px) / 2, (y + py) / 2, cz + 4.12, 0, 0, Math.atan2(y - py, x - px)); else L.box(.03, w, l, M.fissure, cx - 3.71, (y + py) / 2, cz + (x + px) / 2, 0, -Math.atan2(y - py, x - px)); px = x; py = y; } } };
  f([[-3.4, .15], [-1.9, 1.5], [.4, 2.3], [3.2, 5]], 'z'); f([[3.8, .1], [1.4, 1.6], [-.6, 2.4], [-3.4, 3]], 'x'); palmier(L, M, 27.2, 3.6, .7, hasard(3));
}

export class Maquette {
  constructor(core) {
    this.core = core; this.M = mats(core); this.g = new THREE.Group(); this.fixe(); this.gens(); this.p = -1; this.a = 1.2; this.sf = .5; this.acier = { n: 7, d: 10 };
    this.fond = new THREE.Group(); this.g.add(this.fond); this.sol = new THREE.Mesh(new THREE.BufferGeometry(), [this.M.sable, this.M.cTerre]); this.sol.receiveShadow = true; this.g.add(this.sol);
    this.anime = (dt, t) => this.vivre(dt, t); this.vite = 1;
  }
  montrer(on) { if (on && !this.g.parent) { this.core.scene.add(this.g); this.core.maj.add(this.anime); this.core.cadrer(34); } else if (!on) { this.g.removeFromParent(); this.core.maj.delete(this.anime); } }
  fixe() {
    const M = this.M, L = new Lot(), r = hasard(12);
    // socle de la maquette
    const so = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + .8, .9, Z1 - Z0 + .8), [M.bleu, M.bleu, M.bleu, M.bleu, M.bleu, M.bleu]); so.position.set((X0 + X1) / 2, -4.48, (Z0 + Z1) / 2); so.receiveShadow = true; this.g.add(so); const so2 = new THREE.Mesh(so.geometry, M.cSocle); so2.position.copy(so.position); this.g.add(so2); for (const z of [Z0 - .45, Z1 + .45]) L.box(X1 - X0 + 1, .14, .1, M.jaune, (X0 + X1) / 2, -4.07, z); for (const x of [X0 - .45, X1 + .45]) L.box(.1, .14, Z1 - Z0 + .8, M.jaune, x, -4.07, (Z0 + Z1) / 2);
    const table = new THREE.Mesh(new THREE.CircleGeometry(120, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xcdbb98, roughness: .8 })); table.position.y = -4.95; table.receiveShadow = true; this.g.add(table);
    // rue, au sud
    L.box(X1 - X0, .06, 5.2, M.route, (X0 + X1) / 2, .02, 16.4); L.box(X1 - X0, .16, .3, M.beton, (X0 + X1) / 2, .08, 13.6); L.box(X1 - X0, .16, .3, M.beton, (X0 + X1) / 2, .08, 19.2); for (let x = X0 + 1.5; x < X1 - 1; x += 3.4) L.box(1.5, .02, .12, M.blanc, x, .06, 16.4);
    // quartier
    maison(L, M, -19.2, -8.5, 6, 7, 3.2, M.ocre, r); maison(L, M, -19.4, 3.5, 5.6, 6.5, 3.1, M.enduit, r); maison(L, M, -7, -15, 7, 3, 3, M.rose, r); maison(L, M, 5, -15.1, 6, 2.8, 3.3, M.enduit, r); voisin(L, M);
    palmier(L, M, -16.6, 10.6, 1.15, r); palmier(L, M, 17, 9.8, 1, r); palmier(L, M, 13.4, -14.6, .9, r);
    // clôture : panneaux de 3,50 m et portail de 4 m
    for (const [a, b, n, dx] of [[-15, -12, 9, 1], [-15, 12, 4, 1]]) for (let i = 0; i < n; i++) if (!(b > 0 && i > 3)) L.box(3.2, 1.9, .05, M.tole, a + 1.7 + i * 3.34, .98, b);
    for (let i = 0; i < 4; i++) L.box(3.1, 1.9, .05, M.tole, 4.0 + i * 3.1 + .1, .98, 12); for (const x of [-15, 15]) for (let i = 0; i < 7; i++) L.box(.05, 1.9, 3.3, M.tole, x, .98, -10.3 + i * 3.42); for (let i = 0; i < 9; i++) L.box(3.2, .3, .07, i % 2 ? M.orange : M.blanc, -13.3 + i * 3.34, 1.78, -12);
    L.box(.12, 2.4, .12, M.orange, -1.8, 1.2, 12); L.box(.12, 2.4, .12, M.orange, 2.3, 1.2, 12); L.box(2.2, 1.4, .06, M.bleu, 6, 2.6, 12.05); L.box(1.9, .12, .02, M.blanc, 6, 2.95, 12.1); L.box(1.4, .1, .02, M.jaune, 5.75, 2.6, 12.1); L.box(1.7, .1, .02, M.blanc, 5.9, 2.35, 12.1);
    // base vie
    for (const [x, c] of [[-13.4, M.turquoise], [-13.4, M.blanc]].entries()) { const z = -9 + x * 6.4; L.box(2.4, 2.5, 5.8, c[1], -13.3, 1.3, z); L.box(2.6, .1, 6, M.noir, -13.3, 2.6, z); L.box(.05, 1.9, .85, M.noir, -12.08, 1.1, z - 1.6); L.box(.05, .8, 1.2, M.vitre, -12.08, 1.7, z + 1); }
    for (const [x, z] of [[-11.6, 1.2], [-11.6, 5], [-8.4, 1.2], [-8.4, 5]]) L.cyl(.05, 2.5, M.boisF, x - 2.6, 1.25, z + 1, 6); L.box(3.8, .06, 4.4, M.bois, -12.6, 2.55, 4.1, 0, 0, .06); L.box(1.6, .08, .7, M.bois, -12.7, .75, 4.1); L.cyl(.28, .7, M.turquoise, -13.7, .35, 5.6, 12);
    // stocks
    for (let i = 0; i < 4; i++) { L.box(1.2, .14, 1, M.bois, 9.2 + (i % 2) * 1.5, .08, 7 + (i >> 1) * 1.5); L.box(1.2, 1.2, 1, M.parpaing, 9.2 + (i % 2) * 1.5, .75, 7 + (i >> 1) * 1.5); }
    L.add(new THREE.ConeGeometry(1.6, 1.2, 18), M.sable, 12.6, .55, 1); L.add(new THREE.ConeGeometry(1.7, 1.2, 18), M.gravier, 12.6, .55, -2.6); L.box(3, .1, 2.6, M.bois, 12.6, 2.2, -8.4, 0, 0, .08); for (const [x, z] of [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]]) L.cyl(.05, 2.2, M.boisF, 12.6 + x, 1.1, -8.4 + z, 6); for (let i = 0; i < 10; i++) L.box(.75, .16, .45, M.enduit, 12.1 + (i % 2) * .85, .22 + (i >> 1) * .16, -8.4);
    for (let i = 0; i < 16; i++) L.cyl(.012 + (i % 3) * .003, 6, M.acier, 8.6 + (i % 8) * .12, .35 + (i >> 3) * .06, -7, 5, undefined, 0, Math.PI / 2); for (const z of [-9, -7, -5]) L.box(1.3, .1, .1, M.boisF, 9, .28, z);
    L.cyl(.55, .9, M.orange, 10.3, 1.05, -.8, 16, .38, 0, .5); L.box(.7, .5, .9, M.noir, 10.3, .35, -.8); for (const s of [-1, 1]) L.cyl(.22, .1, M.noir, 10.3 + s * .45, .22, -.4, 12, .22, 0, 0, Math.PI / 2);
    // déblais
    for (let i = 0; i < 5; i++) L.add(new THREE.SphereGeometry(1 + r() * .5, 12, 7).scale(1.2, .5, 1), M.sable, -8.6 - r() * 1.2, .1, -8 + i * 1.5);
    this.g.add(L.fin()); this.grue();
    // piquets et cordeaux d'implantation
    const C = new Lot(); for (const x of AX) for (const z of [-7.2, 7.2]) { C.cyl(.03, .7, M.bois, x - .3, .35, z, 5); C.cyl(.03, .7, M.bois, x + .3, .35, z, 5); C.box(.8, .09, .025, M.bois, x, .6, z); } for (const z of AZ) for (const x of [-8.2, 8.2]) { C.cyl(.03, .7, M.bois, x, .35, z - .3, 5); C.cyl(.03, .7, M.bois, x, .35, z + .3, 5); C.box(.025, .09, .8, M.bois, x, .6, z); } const F = new Lot(); for (const x of AX) F.barre(V(x, .66, -7.2), V(x, .66, 7.2), .008, M.orange, 4); for (const z of AZ) F.barre(V(-8.2, .67, z), V(8.2, .67, z), .008, M.orange, 4); this.chaises = C.fin(false); this.cordeaux = F.fin(false); this.g.add(this.chaises, this.cordeaux);
    const S = new Lot(); S.box(2.3, 1.7, 2, M.turquoise, 2.2, 1.6, 0); S.box(.1, .8, 1.8, M.vitre, 3.36, 1.95, 0); S.box(5.4, .3, 2, M.noir, 0, .75, 0); S.add(new THREE.CylinderGeometry(.95, 1.1, 2.6, 18), M.blanc, -1.1, 2.1, 0, 0, 0, Math.PI / 2 + .16); S.add(new THREE.CylinderGeometry(.5, .95, .7, 18), M.orange, -2.7, 2.4, 0, 0, 0, Math.PI / 2 + .16); for (const x of [-1.9, -.9, 2.2]) for (const z of [-.95, .95]) S.cyl(.48, .3, M.noir, x, .48, z, 16, .48, 0, Math.PI / 2); this.toupie = S.fin(); this.toupie.visible = false; this.g.add(this.toupie);
  }
  grue() {
    const M = this.M, L = new Lot(), x = -9.8, z = -2.4, H = 17, s = .55; L.box(3, .5, 3, M.beton, x, .25, z);
    for (const [a, b] of [[-s, -s], [s, -s], [s, s], [-s, s]]) L.box(.12, H, .12, M.jaune, x + a, H / 2, z + b); for (let y = .6; y < H; y += 1.1) for (let k = 0; k < 4; k++) { const c = [[-s, -s], [s, -s], [s, s], [-s, s]], a = c[k], b = c[(k + 1) % 4]; L.barre(V(x + a[0], y, z + a[1]), V(x + b[0], y + 1.1, z + b[1]), .035, M.jaune, 4); }
    this.g.add(L.fin()); const F = new Lot(); F.box(1.2, .5, 1.2, M.noir, 0, 0, 0); F.box(1.2, 1.5, 1.1, M.blanc, .3, -.6, .95); F.box(1, .8, .06, M.vitre, .3, -.45, 1.52); F.box(.16, 3.4, .16, M.jaune, 0, 1.8, 0);
    for (const c of [-.4, .4]) { F.box(25, .09, .09, M.jaune, 12.5, .3, c); F.box(7, .09, .09, M.jaune, -3.5, .3, c); } F.box(25, .09, .09, M.jaune, 12.5, 1.1, 0); for (let i = 0; i < 25; i++) for (const c of [-.4, .4]) F.barre(V(i, .3, c), V(i + .5, 1.1, 0), .03, M.jaune, 4).barre(V(i + .5, 1.1, 0), V(i + 1, .3, c), .03, M.jaune, 4); F.barre(V(0, 3.4, 0), V(16, 1.1, 0), .03, M.noir, 4).barre(V(0, 3.4, 0), V(-6.4, .4, 0), .03, M.noir, 4); F.box(1.6, 1.4, 1.1, M.beton, -6.2, -.35, 0); this.fleche = F.fin(); this.fleche.position.set(x, H + .2, z); this.g.add(this.fleche);
    const C = new Lot(); C.box(.7, .2, .9, M.noir, 0, .15, 0); C.cyl(.02, 8, M.noir, 0, -4, .1, 4); C.cyl(.02, 8, M.noir, 0, -4, -.1, 4); C.box(.3, .4, .2, M.orange, 0, -8.1, 0); this.crochet = C.fin(); this.crochet.position.x = 14; this.fleche.add(this.crochet);
  }
  gens() {
    const def = [[{ casque: 0xf2b632 }, [[-3.5, 2.5, 4], [3.5, 2.6, 3], [3.6, -2.4, 4], [-3.6, -2.5, 3]], 'attend'], [{ casque: 0x3f8fc0, peau: 0x5b3626 }, [[8, -4, 3], [.9, -1.4, 5], [3.6, -2.7, 0]], 'travaille', 1], [{}, [[-.8, 1.25, 60]], 'travaille'], [{ peau: 0x7a4b33 }, [[.75, .1, 60]], 'travaille'], [{ casque: 0xff7a1a, gilet: 0xc9d63c }, [[10.2, .8, 6], [4.6, 1.4, 3], [4, -1.2, 0]], 'travaille', 1], [{}, [[-7.6, 6.4, 5], [-7.7, -6.2, 5]], 'travaille'], [{ casque: 0xf4f0e6, gilet: 0x12304a, foulard: 0x1f5c63, pantalon: 0x3b4650 }, [[-8.3, 7.6, 9], [-8.6, 2.4, 7]], 'attend'], [{ peau: 0x5b3626 }, [[-12.4, 4.6, 14], [-7.6, 1, 8]], 'boit']];
    this.ouvriers = def.map(([o, route, travail, charge], i) => { const w = ouvrier(o); w.position.set(route[0][0], 0, route[0][1]); Object.assign(w.userData, { route, travail, charge, repos: 2 + i, v: .9 + i * .04 }); if (route.length === 1) { w.userData.route = null; w.userData.mode = 'travaille'; w.rotation.y = i * 2.1; } this.g.add(w); return w; });
  }
  /** a : côté de la semelle isolée ; sf : largeur de la filante ; p : avancement des fondations (0 à 1). */
  etat({ a = this.a, sf = this.sf, p = 0, acier = this.acier, taille = false }) {
    if (a !== this.a || sf !== this.sf || !this.sol.geometry.attributes.position) {
      this.a = a; this.sf = sf; const m = a / 2 + .2, f = Math.max(sf, .65) / 2 + .15, h = PROF, tr = []; for (const x of [-2, 2]) tr.push([x - m, x + m, -m, m, h]); tr.push([-6 - f, 6 + f, -5 - f, -5 + f, h], [-6 - f, 6 + f, 5 - f, 5 + f, h], [-6 - f, -6 + f, -5 - f, 5 + f, h], [6 - f, 6 + f, -5 - f, 5 + f, h]);
      this.sol.geometry.dispose(); const g = terrain(this.core, [X0, X1], [Z0, Z1], 4, tr); g.addGroup(0, Infinity, 0); g.addGroup(0, Infinity, 1); this.sol.geometry = g; this.p = -1;
    }
    this.acier = acier; const q = Math.round(p * 60) / 60; if (q === this.p && !taille) return; this.p = q; this.fondations(q);
  }
  fondations(p) {
    vider(this.fond); this.fond = new THREE.Group(); this.g.add(this.fond); this.cibles = {}; const M = this.M, a = this.a, sf = this.sf, h = .35, y0 = -PROF, k = (d, e) => clamp((p - d) / (e - d));
    const plein = (w, hh, d, mat, cap, x, y, z, id) => { if (hh < .004) return; const g = uvMonde(new THREE.BoxGeometry(w, hh, d).translate(x, y + hh / 2, z), mat.userData.k); const m = new THREE.Mesh(g, mat), c = new THREE.Mesh(g, cap); m.castShadow = m.receiveShadow = true; this.fond.add(m, c); if (id) (this.cibles[id] ||= []).push(m); };
    const fil = (w, hh, y, mat, cap, id) => { plein(12 + w, hh, w, mat, cap, 0, y, -5, id); plein(12 + w, hh, w, mat, cap, 0, y, 5, id); plein(w, hh, 10 - w, mat, cap, -6, y, 0, id); plein(w, hh, 10 - w, mat, cap, 6, y, 0, id); };
    const pr = k(0, .12) * .05; fil(sf + .2, pr, y0, M.proprete, M.cProprete); for (const x of [-2, 2]) plein(a + .2, pr, a + .2, M.proprete, M.cProprete, x, y0, 0);
    const ka = k(.12, .45); if (ka > 0) { const L = new Lot(), n = this.acier.n, r = this.acier.d / 2000, y = y0 + .1, e = (a - .1) / (n - 1), nb = Math.ceil(ka * n * 2);
      for (const cx of [-2, 2]) for (let i = 0; i < nb; i++) { const s = i >= n, u = -(a - .1) / 2 + (i % n) * e, l = a / 2 - .05, yy = y + r + (s ? 2 * r : 0); if (s) L.barre(V(cx + u, yy, -l), V(cx + u, yy, l), r, M.acier, 5).barre(V(cx + u, yy, -l), V(cx + u, yy + .1, -l), r, M.acier, 5).barre(V(cx + u, yy, l), V(cx + u, yy + .1, l), r, M.acier, 5); else L.barre(V(cx - l, yy, u), V(cx + l, yy, u), r, M.acier, 5).barre(V(cx - l, yy, u), V(cx - l, yy + .1, u), r, M.acier, 5).barre(V(cx + l, yy, u), V(cx + l, yy + .1, u), r, M.acier, 5); }
      for (const s of [-1, 1]) for (const o of [-.18, 0, .18]) { L.barre(V(-6, y, s * 5 + o), V(-6 + 12 * ka, y, s * 5 + o), .005, M.acier, 4); L.barre(V(s * 6 + o, y, -5), V(s * 6 + o, y, -5 + 10 * ka), .005, M.acier, 4); }
      if (ka > .7) for (const x of AX) for (const z of AZ) for (const [i, j] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) L.barre(V(x + i * .085, y, z + j * .085), V(x + i * .085, y0 + .05 + h + .62, z + j * .085), .006, M.acier, 5);
      this.fond.add(L.fin()); }
    const kb = k(.45, .8), mb = p < .97 ? M.frais : M.beton; fil(sf, h * kb, y0 + .05, mb, M.cBeton, 'SF'); for (const x of [-2, 2]) plein(a, h * kb, a, mb, M.cBeton, x, y0 + .05, 0, 'SI');
    if (p > .97) { const L = new Lot(); for (const x of AX) for (const z of AZ) for (const [i, j] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) L.cyl(.022, .035, M.orange, x + i * .085, y0 + .05 + h + .63, z + j * .085, 8); this.fond.add(L.fin(false)); }
  }
  /** Montre l'ouvrage terminé en transparence, pour la lecture du plan. */
  fantome(genre) {
    if (this.spectre) { vider(this.spectre); this.spectre = null; } if (!genre) return; const G = this.spectre = new THREE.Group(), y = -PROF + .05, mk = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, emissive: c, emissiveIntensity: .35, depthWrite: false }), f = mk(0xff7a1a, .92), v = mk(0x1fa7a0, .28);
    const b = (w, h, d, m, x, yy, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, yy + h / 2, z); G.add(o); }; const a = this.a, s = this.sf;
    if (genre === 'SI' || genre === 'P') for (const x of [-2, 2]) { b(a, .35, a, genre === 'P' ? v : f, x, y, 0); b(.25, 4.2, .25, genre === 'P' ? f : v, x, y + .35, 0); }
    if (genre === 'SF') { for (const z of [-5, 5]) { b(12 + s, .35, s, f, 0, y, z); b(12, 3.4, .2, v, 0, y + .35, z); } for (const x of [-6, 6]) { b(s, .35, 10 - s, f, x, y, 0); b(.2, 3.4, 10, v, x, y + .35, 0); } } this.g.add(G);
  }
  vivre(dt, t) {
    const v = this.vite; for (const w of this.ouvriers) animer(w, dt, t, v); this.fleche.rotation.y = Math.sin(t * .05 * v + 1) * .7 - .3; this.crochet.position.x = 13 + Math.sin(t * .11 * v) * 5;
    const h = this.core.heure; this.g.visible = true; if (this.livre != null) { this.livre += dt * .28; const k = this.livre, T = this.toupie; T.visible = k < 1.25; if (k < .5) { T.position.set(lerp(-26, 1.5, doux(k * 2)), 0, 16.4); T.rotation.y = 0; } else { T.position.x = lerp(1.5, 32, doux((k - .7) / .55)); } T.children.forEach(() => 0); if (k > 1.25) { this.livre = null; T.visible = false; } }
  }
  camion() { if (this.livre == null) this.livre = 0; }
}
