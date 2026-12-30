// Junta src/ em um único index.html, que funciona sem internet e sem servidor.
import { build } from 'esbuild';
import { readFileSync as read, writeFileSync } from 'node:fs';
import { WORDS } from './src/content/words.js';
import { PEOPLE } from './src/content/nouns.js';

const { icons } = JSON.parse(read('node_modules/@iconify-json/fluent-emoji-flat/icons.json', 'utf8'));
const names = new Set([...WORDS.map(w => w[2]), ...Object.values(PEOPLE).map(p => p[1])]);
const missing = [...names].filter(n => !icons[n]);
if (missing.length) throw new Error('Ilustração não encontrada: ' + missing.join(', '));
const pictures = Object.fromEntries([...names].map(n => [n, icons[n].body]));

const { outputFiles: [js] } = await build({
  entryPoints: ['src/main.js'], bundle: true, write: false, format: 'iife', target: 'es2021', charset: 'utf8',
  plugins: [{ name: 'pictures', setup(b) {
    b.onResolve({ filter: /^virtual:pictures$/ }, () => ({ path: 'pictures', namespace: 'virtual' }));
    b.onLoad({ filter: /.*/, namespace: 'virtual' }, () => ({ contents: JSON.stringify(pictures), loader: 'json' }));
  } }],
});

// A ordem importa: screen.css (tela deitada, menos movimento) ajusta os anteriores.
const styles = ['fonts', 'base', 'home', 'game', 'keyboard', 'words', 'sentences', 'screen']
  .map(n => read(`src/styles/${n}.css`, 'utf8')).join('\n')
  .replace(/{{(.+?)}}/g, (_, font) => read(`assets/${font}.woff2`).toString('base64'));

const html = read('src/index.html', 'utf8')
  .replace('{{styles}}', () => '\n' + styles)
  .replace('{{script}}', () => '\n' + js.text.replaceAll('</script', '<\\/script'));
writeFileSync('index.html', html);
console.log(`index.html: ${Math.round(Buffer.byteLength(html) / 1024)} KB, ${names.size} ilustrações`);
