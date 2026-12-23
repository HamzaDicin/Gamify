// Assemble le jeu dans les ressources de l'application Android.
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), out = path.resolve(root, '../android/app/src/main/assets/www');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out + '/fonts', { recursive: true });
await build({ entryPoints: [root + '/src/main.js'], bundle: true, minify: true, format: 'iife', target: ['chrome69'], outfile: out + '/game.js', legalComments: 'none' });
await build({ entryPoints: [root + '/src/style.css'], bundle: true, external: ['fonts/*'], minify: true, outfile: out + '/style.css', target: ['chrome69'] });
fs.copyFileSync(root + '/index.html', out + '/index.html');
for (const [p, n] of [['barlow/files/barlow-latin-400-normal', 'barlow-400'], ['barlow/files/barlow-latin-600-normal', 'barlow-600'], ['barlow-condensed/files/barlow-condensed-latin-600-normal', 'barlow-c-600'], ['kalam/files/kalam-latin-400-normal', 'kalam-400']]) fs.copyFileSync(`${root}/node_modules/@fontsource/${p}.woff2`, `${out}/fonts/${n}.woff2`);
console.log(fs.readdirSync(out).map((n) => `${n} ${(fs.statSync(out + '/' + n).size / 1024).toFixed(0)}K`).join(', '));
