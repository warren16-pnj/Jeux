// Chiffre la version lisible du jeu avec le code d'accès et produit la page index.html.
// Utilisation : node chiffrer.mjs <source.html> <code> [sortie=index.html]
// La version lisible ne doit jamais être poussée sur GitHub : seule la page chiffrée l'est.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const [src, code, out = new URL('./index.html', import.meta.url).pathname] = process.argv.slice(2);
if (!src || !code) { console.error('node chiffrer.mjs <source.html> <code> [sortie]'); process.exit(1); }

const ITER = 600000;
const html = readFileSync(src, 'utf8').replace(
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'three.min.js')
  .replace('<title>La Cueillette de Lili</title>', '<title>La Cueillette de Lili</title>\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<link rel="manifest" href="manifest.json">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-180.png">\n<meta name="apple-mobile-web-app-title" content="Lili">');
const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base,
  { name: 'AES-GCM', length: 256 }, true, ['encrypt']);
const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(html)));
const b64 = u => Buffer.from(u).toString('base64');
const shell = readFileSync(new URL('./coquille.html', import.meta.url), 'utf8');
const page = shell.replace('__SEL__', b64(salt)).replace('__IV__', b64(iv)).replace('__ITER__', String(ITER)).replace('__DONNEES__', b64(data));
writeFileSync(out, page);
console.log('Page chiffrée écrite :', out, Math.round(page.length / 1024) + ' Ko');
