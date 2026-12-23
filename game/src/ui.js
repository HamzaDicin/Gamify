// Interface : feuilles de calque, dialogues, calculs, téléphone, pages.
import { E, sauver } from './sauvegarde.js';
import { portrait } from './personnages.js';
import { fr } from './reponses.js';
export const $ = (s, r = document) => r.querySelector(s);
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const I = { menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', casque: '<path d="M4 16a8 8 0 0 1 16 0M2.5 16h19M10 8.3V5h4v3.3"/>', main: '<path d="M3 11l4-4 5 2 5-2 4 4M7 13l3.5 4 1.5 1 6-5.5M3 11l4 4"/>', piece: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3 3 7 3s7-1.3 7-3v-5"/>', coupe: '<path d="M4 20V9l8-5 8 5v11zM4 14h16" /><path d="M12 2v20" stroke-dasharray="3 3"/>', force: '<path d="M12 3v11M8 10l4 4 4-4M4 20h16M7 17v3M12 17v3M17 17v3"/>', rejouer: '<path d="M4 12a8 8 0 1 1 2.5 5.8M4 19v-5h5"/>', lent: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>', carnet: '<path d="M6 3h12v18H6zM9 3v18M12 8h4M12 12h4"/>' };
export const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const nom = (q) => ({ kadra: 'Kadra', robleh: 'Robleh', warsama: 'Warsama', technicien: 'Technicien du laboratoire', nasteho: 'Nasteho' }[q] || q);
const F = () => $('#feuille');
export const ui = { son: null, core: null, vibre(m) { if (E.reglages.vibre) navigator.vibrate?.(m); }, geste: null };
function hauteur() { const f = F(), g = $('#geste'); const h = Math.max(f.firstChild ? f.getBoundingClientRect().height : 0, g.hidden ? 0 : g.getBoundingClientRect().height); ui.core.inset.bas = h; ui.core.inset.haut = $('#jauges').hidden ? 0 : 60; }
export function feuille(html, cls = '') { const f = F(); f.innerHTML = ''; if (html != null) { const c = el(`<section class="calque ${cls}">${html}</section>`); f.appendChild(c); } hauteur(); setTimeout(hauteur, 320); return f.firstChild; }
addEventListener('resize', () => ui.core && hauteur());
export const attends = (ms) => new Promise((ok) => setTimeout(ok, ms));
// un bouton ne répond que si l'appui a commencé sur lui : le doigt qui lâche « Maintenir » ne presse pas le bouton apparu dessous
let appui = null; addEventListener('pointerdown', (e) => { appui = e.target; }, true);
const clic = (n, f) => n.addEventListener('click', (e) => { if (e.detail && !n.contains(appui)) return; ui.son.reveil(); f(e); });

export function jauges(montrer = true) {
  const j = E.jauges, h = $('#jauges'); h.hidden = !montrer; if (!montrer) return; const av = ui.jv || {}; ui.jv = { ...j };
  const c = (k, bas) => av[k] == null || av[k] === j[k] ? '' : (j[k] > av[k]) !== !!bas ? 'plus' : 'moins';
  h.innerHTML = `<div class="tag jour" role="status" aria-label="Jour ${j.jour} sur 71">Jour ${j.jour} / 71</div><div class="tag ${c('budget')}" aria-label="Provision pour aléas : ${j.budget} francs Djibouti">${fr(j.budget, 0)} DJF</div><div class="tag ${c('securite')}" aria-label="Sécurité ${j.securite} sur 100">${ico('casque')}${j.securite}</div><div class="tag ${c('confiance')}" aria-label="Confiance ${j.confiance} sur 100">${ico('main')}${j.confiance}</div><button aria-label="Menu">${ico('menu')}</button>`;
  clic($('button', h), () => ui.menu()); clearTimeout(ui.jt); ui.jt = setTimeout(() => h.querySelectorAll('.tag').forEach((t) => t.classList.remove('plus', 'moins')), 1800); hauteur();
}
export function effet(o) { const j = E.jauges; for (const k in o) j[k] = k === 'budget' ? j[k] + o[k] : k === 'jour' ? j[k] + o[k] : Math.max(0, Math.min(100, j[k] + o[k])); sauver(); jauges(!$('#jauges').hidden); }

export async function dialogue(lignes, v) {
  for (const [qui, t] of lignes) await new Promise((ok) => {
    const txt = esc(t.replace(/\{(\w+)\}/g, (m, k) => k === 'prenom' ? E.joueur?.prenom || 'Chef' : v && k in v ? v[k] : m));
    const f = feuille(qui === 'narrateur' ? `<button class="dial narr" data-b="ok"><span><p>${txt}</p><span class="suite">Suite</span></span></button>` : `<button class="dial" data-b="ok">${portrait(qui, E.joueur || {})}<span><div class="nom">${nom(qui)}</div><p>${txt}</p><span class="suite">Suite</span></span></button>`);
    ui.son.papier(); clic($('button', f), () => { ui.son.tap(); ok(); });
  }); feuille(null);
}
/** choix : [{id, texte}] ; rend l'identifiant choisi. */
export function choisir(titre, choix, intro = '') { return new Promise((ok) => { const f = feuille(`<h2>${titre}</h2>${intro}${choix.map((c) => `<button class="btn ${c.cls ?? 'clair'}" data-b="choix:${c.id}">${c.texte}</button>`).join('')}`); f.querySelectorAll('.btn').forEach((b, i) => clic(b, () => { ui.son.tap(); ui.vibre(12); feuille(null); ok(choix[i].id); })); }); }
export function info(html, bouton = 'Continuer') { return new Promise((ok) => { const f = feuille(`${html}<button class="btn" data-b="ok">${bouton}</button>`); clic($('.btn:last-child', f), () => { ui.son.tap(); feuille(null); ok(); }); }); }
export function telephone(de, texte, choix = [{ id: 'ok', texte: 'Fermer' }]) { ui.son.telephone(); ui.vibre([80, 60, 80]); return new Promise((ok) => { const f = F(); f.innerHTML = ''; const t = el(`<section class="tel"><div class="de">${esc(de)}</div><p>${texte}</p>${choix.map((c) => `<button class="btn clair" data-b="choix:${c.id}">${c.texte}</button>`).join('')}</section>`); f.appendChild(t); hauteur(); t.querySelectorAll('.btn').forEach((b, i) => clic(b, () => { ui.son.tap(); feuille(null); ok(choix[i].id); })); }); }
export async function noir(texte, ms = 1500) { const v = $('#voile'); v.innerHTML = texte ? `<p>${texte}</p>` : ''; v.classList.add('on'); await attends(500 + ms); return async () => { v.classList.remove('on'); await attends(450); v.innerHTML = ''; }; }
export function page(titre, html) { const p = $('#page'); p.hidden = false; p.innerHTML = `<div><div class="haut"><h2>${titre}</h2><button aria-label="Fermer" data-b="fermer">${ico('x')}</button></div>${html}</div>`; p.scrollTop = 0; const fermer = () => { p.hidden = true; p.innerHTML = ''; ui.pageFermer = null; }; ui.pageFermer = fermer; clic($('.haut button', p), () => { ui.son.tap(); fermer(); }); return p; }

// ---- Calculatrice intégrée : on tape l'opération, comme sur le cahier ----
export function evaluer(s) {
  s = s.replace(/[\s\u202f]/g, '').replace(/,/g, '.'); let i = 0; const err = () => { throw new Error('?'); };
  const nombre = () => { const m = /^\d*\.?\d+|^\d+\.?/.exec(s.slice(i)); if (!m) err(); i += m[0].length; return parseFloat(m[0]); };
  const atome = () => { let v; if (s[i] === '(') { i++; v = somme(); if (s[i] === ')') i++; else if (i < s.length) err(); } else if (s[i] === '√') { i++; v = Math.sqrt(atome()); } else if (s[i] === '−') { i++; v = -atome(); } else v = nombre(); while (s[i] === '²') { v *= v; i++; } return v; };
  const produit = () => { let v = atome(); while (i < s.length && '×÷(√'.includes(s[i])) { const o = s[i]; if (o === '×' || o === '÷') i++; const b = atome(); v = o === '÷' ? v / b : v * b; } return v; };
  const somme = () => { let v = produit(); while (s[i] === '+' || s[i] === '−') { const o = s[i++], b = produit(); v = o === '+' ? v + b : v - b; } return v; };
  const v = somme(); if (i < s.length || !isFinite(v)) err(); return v;
}
const nb = (v) => String(+v.toPrecision(7)).replace('.', ',').replace('-', '−');
/** Un essai de réponse : rend {valeur, unite} ou {aide}. */
function saisie(q, v, o) {
  return new Promise((ok) => {
    const t = (s) => esc(s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m))); let ex = o.reprise?.ex || '', u = o.reprise?.u || null;
    const T = '7 8 9 ÷ ( ) 4 5 6 × √ x² 1 2 3 − C ⌫ 0 , + ='.split(' ');
    const f = feuille(`<h2>${t(o.titre || q.titre)}</h2>${o.message || ''}<p>${t(o.enonce || q.enonce)}</p>${o.sansDonnees ? '' : `<div class="donnees">${q.donnees.map(([a, b]) => `<span>${t(a)}<b>${t(b)}</b></span>`).join('')}</div>`}
      <div class="ligne"><div class="ecran" id="ec" role="status"></div><button class="btn orange" style="margin:0" id="va" data-b="valider">Valider</button></div><div class="unites">${q.unites.map((x) => `<button data-u="${x}">${x}</button>`).join('')}</div>
      <div class="pave">${T.map((k) => `<button data-k="${k}" class="${'÷×−+√x²()'.includes(k) ? 'op' : k === '=' ? 'eg' : ''}" ${k === '=' || k === ',' ? '' : ''} aria-label="${{ C: 'Tout effacer', '⌫': 'Effacer', 'x²': 'au carré' }[k] || k}">${k}</button>`).join('')}</div>
      ${o.sansAide ? '' : `<div class="aide"><button data-a="robleh">Demander à Robleh</button><button data-a="kadra">Demander à Kadra</button><button data-a="carnet">Ouvrir le Carnet</button></div>`}`);
    f.dataset.q = q.id; const ec = $('#ec', f), maj = () => { ec.textContent = ex || 'Tape ton opération, ou ton résultat'; ec.classList.toggle('vide', !ex); f.querySelectorAll('[data-u]').forEach((b) => b.classList.toggle('on', b.dataset.u === u)); if (ex) ec.style.fontSize = ex.length > 22 ? '16px' : ex.length > 15 ? '19px' : ''; };
    const eg = f.querySelector('[data-k="="]'); eg.style.gridColumn = 'span 3'; maj(); let fini = false;
    f.querySelectorAll('[data-k]').forEach((b) => clic(b, () => { ui.son.tap(); const k = b.dataset.k; if (k === 'C') ex = ''; else if (k === '⌫') ex = ex.slice(0, -1); else if (k === '=') { try { ex = nb(evaluer(ex)); fini = true; } catch { ui.vibre(40); } maj(); return; } else { if (fini && /[\d,(√]/.test(k)) ex = ''; if (ex.length < 44) ex += k === 'x²' ? '²' : k; } fini = false; maj(); }));
    f.querySelectorAll('[data-u]').forEach((b) => clic(b, () => { ui.son.tap(); u = b.dataset.u; maj(); }));
    f.querySelectorAll('[data-a]').forEach((b) => clic(b, () => { ui.son.tap(); if (b.dataset.a === 'carnet') ui.carnet(); else ok({ aide: b.dataset.a, ex, u }); }));
    clic($('#va', f), () => { let val; try { val = evaluer(ex); } catch { ec.classList.add('vide'); ec.textContent = 'Il manque un nombre.'; ui.vibre(40); return; } if (!u) { ui.vibre(40); f.querySelector('.unites').animate?.([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 200); ec.classList.add('vide'); ec.textContent = 'Un nombre sans unité ne se commande pas.'; setTimeout(maj, 1600); return; } ui.son.crayon(); ok({ valeur: val, unite: u, ex, u }); });
  });
}
export const juste = (v, r, tol = .01) => Math.abs(v - r) <= Math.max(Math.abs(r) * tol, 1e-9);
/** Question complète : essais, aides, réaction du chantier, solution pas à pas puis exercice semblable. */
export async function calcul(q, R, v, { reagir, tol = .01, strict = false } = {}) {
  const r = R[q.id], T = E.essais ||= {}; let n = T[q.id] || 0, message = '', reprise; const T1 = strict || q.strict ? .004 : tol; if (window.__t) { window.__t.rep = r.v; window.__t.unite = r.u; }
  const bulle = (qui, s) => `<div class="bulle"><b>${nom(qui)}</b><br>${esc(s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)))}</div>`; let aides = 0;
  while (n < 3) {
    const x = await saisie(q, v, { message, reprise }); reprise = { ex: x.ex, u: x.u }; if (x.aide) { aides++; message = bulle(x.aide, q[x.aide]); continue; }
    const bonV = juste(x.valeur, r.v, T1), bonU = x.unite === r.u; if (bonV && bonU) { T[q.id] = n; sauver(); ui.son.tampon(); ui.vibre(25); feuille(null); await reagir?.(x.valeur, true); return { essais: n + 1, aides }; }
    n++; T[q.id] = n; sauver(); feuille(null); if (bonV) message = bulle('kadra', `${nb(x.valeur)} ${x.unite} ? Relis ton opération : quelle unité obtiens-tu ?`); else { await reagir?.(x.valeur, false); message = bulle('kadra', q.kadra); } reprise = bonV ? { ex: x.ex, u: null } : undefined;
  }
  const t = (s) => esc(s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)));
  await info(`<h2>${t(q.titre)}</h2><p class="sous">Kadra prend le crayon rouge.</p><div class="carte main">${q.etapes.map((s) => `<p>${t(s)}</p>`).join('')}</div>`, 'À moi, avec d\'autres nombres');
  const rv = r.f(...q.variante.donnees); if (window.__t) window.__t.rep = rv; let k = 0; message = '';
  while (k < 3) { const x = await saisie(q, v, { titre: 'Le même calcul, autres nombres', enonce: q.variante.enonce, sansDonnees: true, sansAide: true, message }); if (juste(x.valeur, rv, T1) && x.unite === r.u) { ui.son.tampon(); break; } k++; message = `<div class="bulle"><b>Kadra</b><br>${k < 2 ? 'Reprends la première ligne au crayon rouge : ' + t(q.etapes[0]) : 'Relis bien les nombres et l\'unité.'}</div>`; }
  if (k >= 3) await info(`<p>Résultat : <b>${nb(+rv.toFixed(3))} ${r.u}</b>. On le reprendra ensemble. Le chantier continue avec la bonne valeur.</p>`);
  feuille(null); T[q.id] = 3; sauver(); await reagir?.(r.v, true); return { essais: 4, aides };
}
// ---- Commandes des gestes ----
export function geste(html) { const g = $('#geste'); if (html == null) { g.hidden = true; g.innerHTML = ''; } else { g.hidden = false; g.innerHTML = html; } hauteur(); setTimeout(hauteur, 50); return g; }
export const consigne = (t) => { const c = $('#geste .consigne'); if (c) { c.innerHTML = t; hauteur(); } };
export function soustitre(t) { if (!E.reglages.soustitres) return; const g = $('#geste'); if (g.hidden) return; let s = $('.soustitre', g); if (!s) { s = el('<div class="soustitre" role="status"></div>'); g.prepend(s); } s.textContent = t; clearTimeout(ui.st); ui.st = setTimeout(() => s.remove(), 1800); }
export function outils3d(l) { const d = $('#outils3d'); d.innerHTML = ''; for (const o of l || []) { const b = el(`<button aria-label="${o.nom}" class="${o.on ? 'on' : ''}">${ico(o.ico)}</button>`); clic(b, () => { ui.son.tap(); o.f(b); }); d.appendChild(b); } }
/** Bouton à maintenir. Rend {bas:bool} mis à jour en direct. */
export function tenir(b) { const s = { bas: false }, on = (e) => { e.preventDefault(); ui.son.reveil(); s.bas = true; b.classList.add('on'); }, off = () => { s.bas = false; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); addEventListener('pointerup', off); addEventListener('pointercancel', off); b.addEventListener('contextmenu', (e) => e.preventDefault()); return s; }
export const surClic = clic;
