import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as C from '../src/calc.js';
const J = (n) => JSON.parse(fs.readFileSync(new URL(`../content/${n}.json`, import.meta.url)));
const A = J('dossier-a'), plan = J('planning').taches, prix = J('prix'), tol = J('tolerances');
const pres = (v, e, t = 0.006) => assert.ok(Math.abs(v - e) <= t, `${v} ≠ ${e}`);

test('descente de charges, poteau central', () => {
  const d = C.descente(A); pres(d.S, 20); pres(d.Lp, 9); pres(d.retombee, 1.5); pres(d.G, 296.74); pres(d.Q, 50); pres(d.Nser, 346.74); pres(d.Nu, 475.6);
});
test('semelle avec le rapport de sol (250)', () => { const e = C.etudeSemelle(A, 250); pres(e.S, 1.387); pres(e.a, 1.2); pres(e.sigma, 240.8, 0.05); pres(e.filante, 0.5); pres(C.volumeSemelle(1.2, 0.35), 0.504); });
test('semelle avec le vrai sol (200)', () => {
  const e = C.etudeSemelle(A, 200); pres(e.S, 1.734); pres(e.a, 1.35); pres(e.sigma, 190.3, 0.05); pres(e.filante, 0.65); pres(e.hMin, 0.325); pres(e.h, 0.35); pres(e.d, 0.3); pres(e.As, 5.01); pres(e.V, 0.638);
  assert.ok(C.contrainteAvecPoids(e.Nser, e.a, e.h) <= 200, 'la vérification du cours (avec poids propre) passe aussi');
});
test('aciers', () => {
  pres(C.sectionAcier(7, 10), 5.5); pres(C.sectionAcier(4, 12), 4.52); pres(C.fsu(A.materiaux), 434.8, 0.05);
  [[6, .222], [8, .395], [10, .617], [12, .888], [14, 1.208], [16, 1.578], [20, 2.466]].forEach(([d, m]) => pres(C.masseLineique(d), m, 0.0006));
  pres(C.longueurDeuxCrochets(1.25, 10), 1.41); pres(C.longueurEquerre(0.9, 0.25, 12), 1.12); pres(C.longueurCadre(.25, .25, .03, .1), .96); assert.equal(C.nombreCadres(4, .15), 28);
  const acier = 4 * 4.6 * C.masseLineique(12) + 28 * .96 * C.masseLineique(6); pres(acier, 22.31);
});
const essai = (o) => { const e = C.etudeSemelle(A, 200); return C.essaiSemelle({ a: e.a, h: e.h, As: C.sectionAcier(7, 10), b: .25, q: 200, Nser: e.Nser, Nu: e.Nu, fsuMPa: C.fsu(A.materiaux), ...o }); };
test("banc d'essai : la bonne semelle tient, chaque erreur casse à sa façon", () => {
  assert.equal(essai({}).tient, true);
  assert.equal(essai({ a: 1.2 }).mode, 'tassement'); assert.equal(essai({ a: 1.3 }).mode, 'tassement'); assert.equal(essai({ a: .25 }).mode, 'tassement');
  assert.equal(essai({ h: .25, As: 9 }).mode, 'poinconnement'); assert.equal(essai({ h: .30, As: 9 }).mode, 'poinconnement');
  assert.equal(essai({ haut: true }).mode, 'flexion'); assert.equal(essai({ As: C.sectionAcier(6, 10) }).mode, 'flexion'); assert.equal(essai({ As: 0 }).mode, 'flexion');
  assert.equal(essai({ As: C.sectionAcier(10, 8) }).tient, true); assert.equal(essai({ As: C.sectionAcier(5, 12) }).tient, true);
  assert.equal(essai({ a: 1.2, q: 250 }).tient, true);
});
test('gâchée d\'un sac', () => { const g = C.gacheeUnSac(A.beton); pres(g.sable, 57.1, .1); pres(g.gravier, 114.3, .1); pres(g.eau, 25); assert.equal(C.sacsCiment(2 * .637875, A.beton), 9); const s = C.affaissement(25, tol.eau); assert.ok(s >= 10 && s <= 15); assert.ok(C.affaissement(30, tol.eau) > 15); });
test('poteau : tableau des sections', () => {
  const As = C.sectionAcier(4, 12); [[.15, 64.7, 183], [.2, 48.5, 489], [.25, 38.8, 803], [.3, 32.3, 1197]].forEach(([b, l, N]) => { pres(C.elancement(2.8, b), l, .06); pres(C.capacitePoteau(b, 2.8, As, A.materiaux), N, 1); });
});
test('planning : 71 jours et chemin critique', () => {
  const p = C.planning(plan); assert.equal(p.fin, 71); assert.equal(p.critique.join(''), 'ABCEFGHKLNOP'); assert.equal(p.pointe, 14);
  assert.deepEqual(['D', 'I', 'J', 'M'].map((c) => p.taches[c].marge), [1, 5, 21, 3]);
  assert.deepEqual(plan.map((t) => p.taches[t.code].d), [5, 4, 5, 4, 3, 5, 5, 5, 5, 3, 10, 12, 4, 7, 8, 2]);
});
test('chapitre 12 : le retard', () => {
  const m = (o) => plan.map((t) => ({ ...t, ...(o[t.code] || {}) })), K = { forfait: 13 };
  assert.equal(C.planning(m({ K })).fin, 74); assert.equal(C.planning(m({ K, J: { effectif: 6 } })).fin, 74); assert.equal(C.planning(m({ K, M: { forfait: 2 } })).fin, 74);
  assert.equal(C.planning(m({ K, L: { effectif: 9 } })).fin, 72); assert.equal(C.planning(m({ K, L: { effectif: 10 } })).fin, 71);
});
test('chapitre 12 : le prix du mur', () => { const p = C.prixMur(prix, A.horaire); pres(p.mortier, 14900); pres(p.materiaux, 2192.25); pres(p.DS, 3632.25); pres(p.FC, 435.87); pres(p.FO, 81.36); pres(p.FG, 622.42); pres(p.CR, 4771.9); pres(p.PV, 5186.85, .011); pres(p.K, 1.43); });
test('réactions et centre de gravité', () => {
  let r = C.reactions(5, [[10, 1.5], [15, 3.5]]); pres(r.RB, 13.5); pres(r.RA, 11.5); r = C.reactions(4, [[5, 5.2]]); pres(r.RB, 6.5); pres(r.RA, -1.5);
  pres(C.centreGravite([{ S: .18, x: .6, y: .375 }, { S: .06, x: .6, y: .15 }]).y, .319); const L = C.centreGravite([{ S: 6, x: 1.2, y: 1.25 }, { S: 2.1, x: .7, y: 3.25 }]); pres(L.S, 8.1); pres(L.x, 1.07); pres(L.y, 1.77);
});
test('le contenu du chapitre 5 se recalcule', async () => {
  const { reponses } = await import('../src/reponses.js'); const ch = J('ch05'), R = reponses(A);
  for (const q of ch.questions) { const r = R[q.id]; assert.ok(r, 'réponse absente : ' + q.id); assert.ok(Number.isFinite(r.v)); pres(r.v, q.attendu, q.attendu * .002); assert.ok(q.unites.includes(r.u)); const v = r.f(...q.variante.donnees); pres(v, q.variante.attendu, q.variante.attendu * .002); }
});
