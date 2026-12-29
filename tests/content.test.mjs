// Structure and coverage of the question bank.  node tests/content.test.mjs
import fs from 'node:fs';
import { CHAPTERS, QUESTIONS, CARDS, CAPSULE, fmt } from './load.mjs';
const bad = [], no = (c, m) => { if (c) bad.push(m); }, strip = s => String(s).replace(/<[^>]+>/g, '').replace(/[$\s]/g, '');
const ids = new Set(); [...QUESTIONS, ...CARDS].forEach(q => { no(ids.has(q.id), 'duplicate id ' + q.id); ids.add(q.id); });
const kinds = ['concept', 'code', 'solve', 'trace', 'error'], texts = new Map();
for (const q of QUESTIONS) {
  const c = CHAPTERS.find(c => c.id === q.ch);
  no(!c.topics[q.topic], `${q.id}: unknown topic ${q.topic}`); no(!kinds.includes(q.kind), `${q.id}: kind`); no(![1, 2, 3].includes(q.diff), `${q.id}: difficulty`);
  no(!q.src || !q.text || !q.why || !q.trap, `${q.id}: empty field`); no(q.why === q.trap, `${q.id}: both explanations are the same`);
  no(q.options.length !== (q.tf ? 2 : 4), `${q.id}: ${q.options.length} options`); no(!(q.correct in q.options), `${q.id}: bad index`);
  no(new Set(q.options.map(strip)).size !== q.options.length, `${q.id}: repeated option`);
  const key = strip(q.text) + (q.code || '') + (/نفس/.test(q.text) ? '' : ''); no(texts.has(key), `${q.id}: same text as ${texts.get(key)}`); texts.set(key, q.id);
  for (const s of [q.text, q.why, q.trap, ...q.options]) { no((s.match(/\$/g) || []).length % 2, `${q.id}: odd $ in ${s}`); no(/undefined|NaN/.test(fmt(s)), `${q.id}: undefined`); }
}
CARDS.forEach(k => no(!k.f || !k.b || (k.f + '#' + k.b).split('$').length % 2 === 0, k.id + ': bad card'));
for (const c of CHAPTERS) {
  const q = QUESTIONS.filter(x => x.ch === c.id);
  no(!c.summary.length || !c.tricks.length || !c.examples.length || !c.cards.length, `chapter ${c.id}: empty tab`);
  Object.keys(c.topics).forEach(t => no(!q.some(x => x.topic === t), `chapter ${c.id}: topic ${t} has no question`));
  if (c.id !== 'b') no(q.filter(x => x.tf).length < 3 || q.filter(x => !x.tf).length < 5, `chapter ${c.id}: too few for the exam draw`);
}
no(CHAPTERS.map(c => c.id).join() !== '1,2,3,4,5,6,7,8,9,b', 'chapter order'); no(!CAPSULE.length, 'no capsule');
CAPSULE.forEach(t => t.rows.forEach(r => no(r.length !== t.head.length, 'capsule row width: ' + t.t)));
JSON.stringify([CHAPTERS, CAPSULE]).replace(/\$([^$]+)\$/g, (_, m) => no(/[\u0620-\u06FF]/.test(m), 'Arabic inside a formula: ' + m.slice(0, 60)));
/* the lessons: every topic is explained and has a fully explained example */
for (const c of CHAPTERS) {
  Object.keys(c.topics).forEach(t => { no(!c.summary.some(x => x.topic === t), `chapter ${c.id}: topic ${t} is not explained`); no(!c.examples.some(x => x.topic === t), `chapter ${c.id}: topic ${t} has no example`); });
  c.summary.forEach(x => { no(!c.topics[x.topic], `chapter ${c.id}: unknown lesson topic ${x.topic}`); no((x.b.replace(/<pre[\s\S]*?<\/pre>/g, '').match(/\$/g) || []).length % 2, `chapter ${c.id}: odd $ in lesson ${x.h}`); });
  c.examples.forEach(e => {
    no(!e.t || !e.src || !e.q || !e.idea || !e.end || !(e.steps?.length > 1), `chapter ${c.id}: example "${e.t}" is not fully explained`);
    for (const x of [e.t, e.q, e.idea, e.end, ...e.steps]) { no((x.replace(/<pre[\s\S]*?<\/pre>/g, '').match(/\$/g) || []).length % 2, `chapter ${c.id}: odd $ in ${x.slice(0, 60)}`); no(/undefined|NaN/.test(fmt(x)), `chapter ${c.id}: undefined in ${e.t}`); }
  });
}
/* every sheet question */
const src = QUESTIONS.map(q => q.src).join('\n') + '\n', need = [];
for (let i = 1; i <= 30; i++) need.push(`شيت 3 · A${i}`, `شيت 4 · B${i}`, `شيت 5 · C${i}`);
for (const s of [6, 8, 9]) for (let i = 1; i <= 8; i++) need.push(`شيت ${s} · س${i}`);
need.forEach(n => no(!new RegExp(n + '(?!\\d)').test(src) && !CHAPTERS.some(c => c.examples.some(e => new RegExp(n + '(?!\\d)').test(e.src))), 'not covered: ' + n));
no(QUESTIONS.filter(q => q.src === 'شيت 7').length < 6, 'sheet 7 coverage');
/* every slide topic: [chapter, pattern] must match a question of that chapter */
const topics = [[1, /Analysis/], [1, /RAM/], [1, /upper bound/], [1, /Ω/], [1, /Logarithmic/], [1, /space/i], [1, /linear search/], [1, /binary search/], [1, /insertion sort/], [2, /base case/], [2, /back substitution/i], [2, /tree|شجرة/], [2, /Hanoi/], [2, /master/], [3, /regularity/i], [3, /Case 1/], [3, /Case 2/], [3, /Case 3/], [3, /مش قابلة/], [4, /strategy/i], [4, /Backtracking/], [4, /parallel/], [4, /stack/], [4, /Pair/], [4, /base case/], [5, /3 loops/], [5, /Strassen/], [5, /strip/], [5, /brute force/i], [5, /Karatsuba/], [6, /optimization/], [6, /feasible/i], [6, /Candidate/], [6, /fractional/i], [6, /capacity/], [6, /compareTo/], [7, /deadline/], [7, /slot/], [7, /ASCII/], [7, /fixed length/i], [7, /variable length/i], [7, /merge/], [7, /heap/], [7, /الجدول/], [8, /Overlapping/], [8, /substructure/], [8, /Memoization/], [8, /tabulation/i], [8, /fib/], [8, /split/], [8, /cost/], [9, /knapsack/], [9, /traceback/], [9, /coin/], [9, /LCS/], [9, /pivot/], [9, /insertion sort/], ['b', /jagged/], ['b', /static/], ['b', /super/], ['b', /encapsulation/]];
topics.forEach(([c, re]) => no(!QUESTIONS.some(q => q.ch === c && re.test([q.text, q.why, q.trap, q.code, ...q.options].join(' '))), `slide topic missing in chapter ${c}: ${re}`));
/* the built page must contain the current data */
const page = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'); ['data', 'learn'].forEach(d => fs.readdirSync(new URL('../src/' + d, import.meta.url)).forEach(f => no(!page.includes(fs.readFileSync(new URL(`../src/${d}/${f}`, import.meta.url), 'utf8').trim()), `index.html is older than ${d}/${f}: run node build.mjs`)));
no(/(src|href)="(?!https:\/\/fonts\.|#|data:)[^"]+"/.test(page.replace(/<script[\s\S]*<\/script>/, '')), 'page loads an outside file');
const long = QUESTIONS.filter(q => !q.tf && q.options.every((o, i) => i === q.correct || strip(o).length < strip(q.options[q.correct]).length)).length, mcq = QUESTIONS.filter(q => !q.tf).length, tfs = QUESTIONS.filter(q => q.tf);
console.log(`${QUESTIONS.length} questions (${mcq} MCQ, ${tfs.length} T/F of which ${tfs.filter(q => q.correct === 0).length} true), ${CARDS.length} cards, ${CHAPTERS.reduce((s, c) => s + c.examples.length, 0)} worked examples. Right option is strictly longest in ${long} of ${mcq} MCQ.`);
if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1; } else console.log('Content OK: every sheet question and slide topic is covered.');
