// Tout reste sur le téléphone. On enregistre après chaque décision.
const CLE = 'chantier71', VIDE = () => ({ v: 1, joueur: null, reglages: { son: true, vibre: true, qualite: 'auto', soustitres: true }, jauges: { jour: 9, budget: 600000, securite: 80, confiance: 70 }, ch: 5, pas: 0, max: 0, choix: {}, villa: { a: 1.2, sf: .5, p: 0 }, notes: {}, seances: {}, carnetVu: 0, fini: {} });
export let E = VIDE();
export function charger() { for (const k of [CLE, CLE + '.sec']) try { const s = JSON.parse(localStorage.getItem(k)); if (s && s.v === 1) { E = { ...VIDE(), ...s, reglages: { ...VIDE().reglages, ...s.reglages } }; return true; } } catch { /* copie abîmée : on essaie la suivante */ } return false; }
export function sauver() { try { const s = JSON.stringify(E), avant = localStorage.getItem(CLE); if (avant) localStorage.setItem(CLE + '.sec', avant); localStorage.setItem(CLE, s); } catch (e) { console.log('sauvegarde impossible', e.message); } }
export function effacer() { const r = E.reglages; E = VIDE(); E.reglages = r; sauver(); }
