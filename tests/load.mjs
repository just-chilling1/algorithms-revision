// Loads the site's data exactly as the page does.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src');
const files = ['data', 'learn'].flatMap(d => fs.readdirSync(path.join(src, d)).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f));
const code = [path.join(src, 'core.js'), ...files.map(f => path.join(src, f))].map(f => fs.readFileSync(f, 'utf8')).join('\n');
export const { CHAPTERS, QUESTIONS, CARDS, CAPSULE, QUICK, fmt } = new Function(code + '\nreturn { CHAPTERS, QUESTIONS, CARDS, CAPSULE, QUICK, fmt };')();
