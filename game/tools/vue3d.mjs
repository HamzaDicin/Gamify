// Détail et clarté de la zone 3D d'une capture d'écran. `node vue3d.mjs a.png b.png` dit lesquelles sont vides.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
export const mesure3d = (f) => { const [w, h] = execFileSync('identify', ['-format', '%w %h', f]).toString().split(' ').map(Number);
  // le détail = l'écart à la moyenne de chaque ligne : un ciel dégradé, sans rien devant, compte aussi comme vide
  const W = Math.round(w * .7), H = Math.round(h * .28), zone = ['-alpha', 'off', '-crop', `${W}x${H}+${Math.round(w * .05)}+${Math.round(h * .12)}`, '+repage', '-colorspace', 'Gray'];
  const lire = (a) => +execFileSync('convert', [f, ...zone, ...a, 'info:']).toString();
  return [lire(['(', '+clone', '-resize', `1x${H}!`, '-resize', `${W}x${H}!`, ')', '-compose', 'difference', '-composite', '-format', '%[fx:mean]']), lire(['-format', '%[fx:mean]'])]; };
export const vide3d = ([c, l]) => c < .002 && l > .3;
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) for (const f of process.argv.slice(2)) { const m = mesure3d(f); console.log(vide3d(m) ? 'VIDE' : 'ok', m.map((x) => x.toFixed(4)).join(' '), f); }
