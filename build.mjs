// Joins src/ into one self-contained index.html:  node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const rd = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const ls = d => fs.readdirSync(path.join(root, 'src', d)).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f);
const data = [...ls('data'), ...ls('learn')]; // questions first, then the lessons
const js = [rd('core.js'), ...data.map(rd), rd('bidi.js'), rd('app.js')].join('\n').replace(/<\/script/gi, '<\\/script');
const html = rd('template.html').replace('/*__CSS__*/', () => rd('style.css')).replace('/*__JS__*/', () => js);
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB', data.length + ' data files');
