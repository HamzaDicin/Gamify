// Relie les questions (content/ch05.json) aux formules (calc.js). « f » recalcule avec d'autres nombres : c'est l'exercice semblable.
import * as C from './calc.js';
const fr = (x, n = 2) => C.arrondi(x, n).toFixed(n).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export { fr };
export function reponses(D, choix = { n: 7, d: 10 }) {
  const d = C.descente(D), s = D.semelle, m = D.materiaux, b = D.poteau.cote, e0 = C.etudeSemelle(D, s.qRapport), e1 = C.etudeSemelle(D, s.qReel), B = D.beton, att = s.attente;
  const Lp = e1.a - 2 * s.enrobage, R = {};
  const q = (id, u, f, ...x) => { R[id] = { u, f, v: f(...x), donnees: x }; };
  q('S0', 'm²', C.surfaceSemelle, d.Nser, s.qRapport);
  q('a0', 'm', C.coteSemelle, C.arrondi(e0.S, 3));
  q('sigma0', 'kN/m²', C.contrainte, d.Nser, e0.a);
  q('sigmaVrai', 'kN/m²', C.contrainte, d.Nser, e0.a);
  q('S1', 'm²', C.surfaceSemelle, d.Nser, s.qReel);
  q('a1', 'm', C.coteSemelle, C.arrondi(e1.S, 3));
  q('sigma1', 'kN/m²', C.contrainte, d.Nser, e1.a);
  q('filante', 'm', C.largeurFilante, s.filanteN, s.qReel);
  q('volume', 'm³', C.volumeSemelle, e1.a, e1.h);
  q('sacs', 'sacs', (V) => C.sacsCiment(V, B), s.nombreCentrales * e1.V);
  q('hMin', 'm', C.hauteurMini, e1.a, b);
  q('As', 'cm²', (N, a, bb, dd) => C.acierSemelle(N, a, bb, dd, C.fsu(m)), d.Nu, e1.a, b, e1.d);
  q('coupeLit', 'm', C.longueurDeuxCrochets, Lp, choix.d);
  q('coupeAttente', 'm', C.longueurEquerre, att.L, att.l, att.diametre);
  q('sable', 'L', (sac) => sac / B.ciment * B.sable, B.sac);
  return R;
}
/** Valeurs insérées dans les textes : {N}, {q1}… Les dialogues ne contiennent donc aucun nombre calculé à la main. */
export function valeurs(D, choix = { n: 7, d: 10 }) {
  const d = C.descente(D), s = D.semelle, e0 = C.etudeSemelle(D, s.qRapport), e1 = C.etudeSemelle(D, s.qReel), g = C.gacheeUnSac(D.beton), dd = e1.d;
  return { N: fr(d.Nser), Nu: fr(d.Nu), q0: s.qRapport, q1: s.qReel, S0: fr(e0.S, 3), r0: fr(Math.sqrt(e0.S), 3), a0: fr(e0.a), s0: fr(e0.sigma, 1), S1: fr(e1.S, 3), r1: fr(Math.sqrt(e1.S), 3), a1: fr(e1.a), s1: fr(e1.sigma, 1),
    Nf: s.filanteN, f0: fr(e0.filante), f1: fr(e1.filante), fbrut: fr(s.filanteN / s.qReel, 3), V0: fr(C.volumeSemelle(e0.a, s.h), 3), V1: fr(e1.V, 3), V2: fr(2 * e1.V, 3), kg: fr(2 * e1.V * D.beton.ciment, 0), brutSacs: fr(2 * e1.V * 7, 2), sacs: C.sacsCiment(2 * e1.V, D.beton),
    b: fr(D.poteau.cote), hMin: fr(e1.hMin, 3), h: fr(e1.h), d: fr(dd), As: fr(e1.As), fsu: fr(C.fsu(D.materiaux) / 10), n: choix.n, D: choix.d, Asr: fr(C.sectionAcier(choix.n, choix.d)), Lp: fr(e1.a - 2 * s.enrobage), croch: fr(16 * choix.d / 1000), Lb: fr(C.longueurDeuxCrochets(e1.a - 2 * s.enrobage, choix.d)), rep: fr(8 * choix.d / 10, 1),
    L: fr(s.attente.L), l: fr(s.attente.l), La: fr(C.longueurEquerre(s.attente.L, s.attente.l, s.attente.diametre)), sable: fr(g.sable, 0), gravier: fr(g.gravier, 0), eau: fr(g.eau, 0), Vg: fr(g.V, 3) };
}
export const texte = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
