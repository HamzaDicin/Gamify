// Toutes les formules du jeu. Fichier pur : aucun affichage, aucune valeur cachée. Vérifié par test/calc.test.mjs.
const ceilTo = (x, p) => Math.round(Math.ceil(x / p - 1e-9) * p * 1e6) / 1e6;
export const arrondi = (x, n = 2) => { const k = 10 ** n; return Math.round((x + Math.sign(x) * 1e-9) * k) / k; };
export { ceilTo };

// ---- Acier ----
export const masseLineique = (d) => arrondi(0.006165 * d * d, 3);           // kg/m, d en mm (P1-03)
export const sectionBarre = (d) => Math.PI * d * d / 400;                    // cm², d en mm
export const sectionAcier = (n, d) => n * sectionBarre(d);
export const fsu = (m) => m.fe / m.gammaS;                                  // MPa
export const longueurEquerre = (L, l, d) => L + l - 2.5 * d / 1000;           // coude à 90°
export const longueurDeuxCrochets = (Lp, d) => Lp + 16 * d / 1000;            // barre à deux crochets
export const longueurCadre = (a, b, enrobage, crochet) => 2 * ((a - 2 * enrobage) + (b - 2 * enrobage)) + 2 * crochet;
export const nombreCadres = (h, e) => Math.ceil(h / e - 1e-9) + 1;

// ---- Descente de charges ----
export function descente(d, rx = d.trame.travesX[0], ry = d.trame.travesY[0]) {
  const S = rx * ry, Lp = rx + ry, g = d.materiaux.beton, c = d.charges, p = d.poteau;
  const retombee = c.retombee.b * c.retombee.h * g;
  const pot = (h) => p.cote * p.cote * h * g;
  const lignes = [
    ['Plancher terrasse', c.terrasse.G * S, c.terrasse.Q * S],
    ['Poutres terrasse', retombee * Lp, 0],
    ['Poteau étage', arrondi(pot(p.hEtage)), 0],
    ['Plancher étage', c.etage.G * S, c.etage.Q * S],
    ['Poutres étage', retombee * Lp, 0],
    ['Poteau RDC', arrondi(pot(p.hRdc)), 0],
  ];
  const G = lignes.reduce((s, l) => s + l[1], 0), Q = lignes.reduce((s, l) => s + l[2], 0);
  return { S, Lp, retombee, lignes, G, Q, Nser: G + Q, Nu: 1.35 * G + 1.5 * Q };
}

// ---- Semelle ----
export const surfaceSemelle = (N, q) => N / q;
export const coteSemelle = (S) => ceilTo(Math.sqrt(S), 0.05);
export const contrainte = (N, a, b = a) => N / (a * b);
export const hauteurMini = (a, b) => (a - b) / 4 + 0.05;
export const hauteurSemelle = (a, b) => ceilTo(hauteurMini(a, b), 0.05);
export const acierSemelle = (Nu, a, b, d, fsuMPa) => Nu * (a - b) / (8 * d * fsuMPa / 10); // cm² (kN, m, MPa)
export const largeurFilante = (N, q) => ceilTo(N / q, 0.05);
export const volumeSemelle = (a, h) => a * a * h;
export const contrainteAvecPoids = (N, a, h) => (N + a * a * h * 25) / (a * a);              // vérification du cours

export function etudeSemelle(d, q) {
  const D = descente(d), s = d.semelle, b = d.poteau.cote, S = surfaceSemelle(D.Nser, q), a = coteSemelle(S);
  const h = Math.max(hauteurSemelle(a, b), s.h), dUtile = h - s.enrobage;
  return { Nser: D.Nser, Nu: D.Nu, S, a, sigma: contrainte(D.Nser, a), hMin: hauteurMini(a, b), h, d: dUtile,
    As: acierSemelle(D.Nu, a, b, dUtile, fsu(d.materiaux)), filante: largeurFilante(s.filanteN, q), V: volumeSemelle(a, h) };
}

/** Banc d'essai : à quelle charge et comment la semelle casse-t-elle ?
 *  Palier 1 (Nser) : le sol. Palier 2 (Nu) : le béton et l'acier. Modèle simplifié pour apprendre. */
export function essaiSemelle({ a, h, As, haut = false, b, q, Nser, Nu, enrobage = 0.05, fsuMPa }) {
  const d = Math.max(h - enrobage, 0.01), dMin = Math.max((a - b) / 4, 1e-6);
  const ruptures = [];
  const Nsol = q * a * a;
  if (Nsol < Nser * (1 - 1e-6)) ruptures.push({ mode: 'tassement', N: Nsol });
  const Npoinc = a <= b ? Infinity : Nu * d / dMin;
  if (Npoinc < Nu * (1 - 1e-6)) ruptures.push({ mode: 'poinconnement', N: Npoinc });
  const Nflex = a <= b ? Infinity : (haut ? 0.3 : 1) * As * 8 * d * fsuMPa / 10 / (a - b);
  if (Nflex < Nu * (1 - 1e-6)) ruptures.push({ mode: 'flexion', N: Nflex });
  ruptures.sort((x, y) => (x.mode === 'tassement' ? -1 : 0) - (y.mode === 'tassement' ? -1 : 0) || x.N - y.N);
  return { tient: !ruptures.length, mode: ruptures[0]?.mode ?? null, N: ruptures[0]?.N ?? Nu, ruptures,
    sigma: Nser / (a * a), Nsol, Npoinc, Nflex, rupture: Math.min(Npoinc, Nflex) };
}

// ---- Poteau (BAEL 91 simplifié) ----
export const elancement = (lf, b) => lf * Math.sqrt(12) / b;
export const alphaPoteau = (l) => l <= 50 ? 0.85 / (1 + 0.2 * (l / 35) ** 2) : 0.6 * (50 / l) ** 2;
export const capacitePoteau = (b, lf, As, m) =>
  alphaPoteau(elancement(lf, b)) * (((b - 0.02) ** 2) * m.fc28 * 1000 / 1.35 + As * fsu(m) / 10);

// ---- Béton ----
export const sacsCiment = (V, b) => Math.ceil(V * b.ciment / b.sac - 1e-9);
export function gacheeUnSac(b) { const V = b.sac / b.ciment; return { V, sable: V * b.sable, gravier: V * b.gravier, eau: V * b.eau }; }
export const affaissement = (eau, t) => Math.max(0, Math.min(26, t.affaissementBase + t.affaissementParLitre * (eau - 25)));
export const resistance = (eau, fc, t) => Math.max(5, fc - Math.max(0, eau - 25) * t.resistanceParLitre);

// ---- Planning ----
export function planning(taches, h = 8) {
  const T = {}, ordre = [], vu = {};
  const parCode = Object.fromEntries(taches.map((t) => [t.code, t]));
  const visite = (c) => { if (vu[c] === 2) return; if (vu[c] === 1) throw new Error('Boucle dans le planning : ' + c); vu[c] = 1; parCode[c].apres.forEach(visite); vu[c] = 2; ordre.push(c); };
  taches.forEach((t) => visite(t.code));
  for (const c of ordre) {
    const t = parCode[c], heures = t.forfait ? null : t.q * t.tu, exacte = t.forfait ?? heures / (t.effectif * h);
    const d = Math.ceil(exacte - 1e-9), dto = Math.max(0, ...t.apres.map((x) => T[x].fto));
    T[c] = { code: c, d, exacte, heures, dto, fto: dto + d, effectif: t.effectif };
  }
  const fin = Math.max(...Object.values(T).map((t) => t.fto));
  for (const c of [...ordre].reverse()) {
    const suiv = taches.filter((t) => t.apres.includes(c)).map((t) => t.code);
    T[c].fta = suiv.length ? Math.min(...suiv.map((x) => T[x].dta)) : fin;
    T[c].dta = T[c].fta - T[c].d; T[c].marge = T[c].dta - T[c].dto;
  }
  let pointe = 0;
  for (let j = 0; j < fin; j++) pointe = Math.max(pointe, Object.values(T).reduce((s, t) => s + (t.dto <= j && j < t.fto ? t.effectif : 0), 0));
  return { taches: T, fin, critique: taches.map((t) => t.code).filter((c) => T[c].marge === 0), pointe };
}

// ---- Étude de prix ----
export function prixMur(p, h) {
  const r = arrondi, mortier = p.mortier.sacs * p.sacCiment + p.mortier.sable * p.sable, m = p.mur;
  const materiaux = r(m.parpaingsM2 * m.perte * p.parpaing + m.mortierM3 * mortier), mo = r(m.tu * h.coutHoraire), DS = r(materiaux + mo);
  const FC = r(p.fc * DS), FO = r(p.fo * (DS + FC)), FG = r(p.fg * (DS + FC + FO)), CR = r(DS + FC + FO + FG), PV = r(CR / (1 - p.ba));
  return { mortier, materiaux, mo, DS, FC, FO, FG, CR, PV, K: PV / DS };
}

// ---- Statique (chapitres 8, 9, 14) ----
export function reactions(L, charges) { const RB = charges.reduce((s, [P, x]) => s + P * x, 0) / L; return { RB, RA: charges.reduce((s, [P]) => s + P, 0) - RB }; }
export function centreGravite(s) { const S = s.reduce((t, e) => t + e.S, 0); return { S, x: s.reduce((t, e) => t + e.S * e.x, 0) / S, y: s.reduce((t, e) => t + e.S * e.y, 0) / S }; }
export const portee = (dx, dy) => Math.hypot(dx, dy);

// ---- Notes de geste : 100 dans la tolérance, 0 au double de la limite ----
export function note(ecart, bon, limite) { const e = Math.abs(ecart); return e <= bon ? 100 : e <= limite ? Math.round(100 - 45 * (e - bon) / (limite - bon)) : Math.max(0, Math.round(55 - 55 * (e - limite) / limite)); }
export const maitrise = (n) => n >= 85 ? 'Compagnon' : n >= 60 ? 'Ouvrier' : 'Apprenti';
