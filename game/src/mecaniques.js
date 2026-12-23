// Petites mécaniques tactiles partagées par tous les gestes : glisser, tenir, tracer, incliner, rythmer.
import { $, el, geste, ui, surClic, soustitre } from './ui.js';
import { clamp } from './core.js';
/** Boucle d'image jusqu'à ce que f rende autre chose que undefined. */
export const boucle = (core, f) => new Promise((ok, non) => { const g = (dt) => { let r; try { r = f(dt); } catch (e) { core.maj.delete(g); non(e); return; } if (r !== undefined) { core.maj.delete(g); ok(r); } }; core.maj.add(g); });
export const anim = (core, T, f) => { let t = 0; return boucle(core, (dt) => { t += dt; f(clamp(t / T)); if (t >= T) return true; }); };
/** Installe la barre de commande d'un geste. boutons : [{id, texte, cls}]. Rend un objet d'état. */
export function commande({ texte, boutons = [], loupe = false, tenirBtn = null }) {
  const g = geste(`${loupe ? '<canvas id="loupe"></canvas>' : ''}<div class="consigne">${texte}</div>${tenirBtn ? `<button class="btn orange tenir" data-b="tenir">${tenirBtn}</button>` : ''}${boutons.length ? `<div class="rang">${boutons.map((b) => `<button class="btn ${b.cls || ''}" data-b="g:${b.id}">${b.texte}</button>`).join('')}</div>` : ''}`);
  const s = { clic: null, g }; g.querySelectorAll('[data-b^="g:"]').forEach((b) => surClic(b, () => { ui.son.tap(); s.clic = b.dataset.b.slice(2); })); s.lire = () => { const c = s.clic; s.clic = null; return c; }; s.bouton = (id) => g.querySelector(`[data-b="g:${id}"]`); return s;
}
export const attendre = (core, c) => boucle(core, () => c.lire() ?? undefined);
/** Mètre ruban vu à la loupe. Le joueur lit lui-même : aucune valeur n'est écrite. */
export function ruban(cm, { largeur = 13, reperes = [], fond = '#f3c331' } = {}) {
  const c = $('#loupe'); if (!c) return; const r = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * r)) { c.width = W * r; c.height = H * r; } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0);
  g.fillStyle = '#d9cdb0'; g.fillRect(0, 0, W, H); g.fillStyle = fond; g.fillRect(0, 30, W, H - 46); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, H - 20, W, 4); const k = W / largeur, X = (v) => W / 2 + (v - cm) * k; g.textAlign = 'center';
  for (let m = Math.floor((cm - largeur / 2) * 10) - 1; m < (cm + largeur / 2) * 10 + 1; m++) { if (m < 0) continue; const x = X(m / 10), gr = m % 10 === 0, mi = m % 5 === 0; g.fillStyle = '#17120a'; g.fillRect(x - (gr ? 1 : .5), 30, gr ? 2 : 1, gr ? 22 : mi ? 15 : 9); if (gr) { const n = m / 10; g.font = n % 10 === 0 ? '600 23px Barlow' : '19px Barlow'; g.fillStyle = n % 10 === 0 ? '#b3261e' : '#17120a'; g.fillText(n % 10 === 0 ? n : n % 10, x, 78); } }
  if (cm < largeur / 2) { g.fillStyle = '#8b8f92'; g.fillRect(X(0) - 8, 24, 8, H - 34); g.fillStyle = '#d9cdb0'; g.fillRect(0, 0, Math.max(0, X(0) - 8), H); }
  for (const p of [{ cm, c: '#12304a', t: '' }, ...reperes]) { const x = X(p.cm); g.fillStyle = p.c; g.beginPath(); g.moveTo(x - 9, 6); g.lineTo(x + 9, 6); g.lineTo(x, 27); g.fill(); g.fillRect(x - .8, 24, 1.6, 34); if (p.t) { g.font = '16px Barlow'; g.fillText(p.t, clamp(x, 40, W - 40), H - 2); } }
}
export { soustitre };
/** Aide aux essais automatiques : décrit le prochain geste attendu. */
export function robot(f) { if (window.__t) window.__t.geste = f; }
