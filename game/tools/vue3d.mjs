// Contraste et clarté de la zone 3D d'une capture d'écran. `node vue3d.mjs a.png b.png` dit lesquelles sont vides.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
export const mesure3d = (f) => { const [w, h] = execFileSync('identify', ['-format', '%w %h', f]).toString().split(' ').map(Number);
  return execFileSync('convert', [f, '-crop', `${Math.round(w * .7)}x${Math.round(h * .28)}+${Math.round(w * .05)}+${Math.round(h * .12)}`, '+repage', '-colorspace', 'Gray', '-format', '%[fx:standard_deviation] %[fx:mean]', 'info:']).toString().split(' ').map(Number); };
export const vide3d = ([c, l]) => c < .003 && l > .5;
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) for (const f of process.argv.slice(2)) { const m = mesure3d(f); console.log(vide3d(m) ? 'VIDE' : 'ok', m.map((x) => x.toFixed(4)).join(' '), f); }
