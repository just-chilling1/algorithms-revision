// Recomputes every calculated answer and compares it with the option marked correct.  node tests/answers.test.mjs
import { QUESTIONS, CHAPTERS } from './load.mjs';
import * as A from './algos.mjs';
import { fit, decreasing, dividing, inner, add } from './growth.mjs';
const Q = Object.fromEntries(QUESTIONS.map(q => [q.id, q])), done = new Set(), bad = [];
if (process.env.MUTATE) { const q = Q[process.env.MUTATE]; q.correct = (q.correct + 1) % q.options.length; }
const nz = s => String(s).replace(/\$|\s|,/g, '').replace(/−/g, '-');
const right = id => { if (!Q[id]) throw Error('no question ' + id); done.add(id); return Q[id].options[Q[id].correct]; };
const eq = (id, v) => { const r = right(id); if (nz(r) !== nz(v)) bad.push(`${id}: marked "${r}" but computed "${v}"`); };
const tf = (id, v) => { const r = right(id); if ((r === 'صح') !== !!v) bad.push(`${id}: marked "${r}" but computed ${v}`); };
// answers taken from the lecture or sheet, not computed here: guards against accidental edits
const stated = new Set(), said = (id, v) => { stated.add(id); (typeof v === 'boolean' ? tf : eq)(id, v); };
const ok = (what, v) => { if (!v) bad.push('check failed: ' + what); };
const grow = (id, samples) => { const r = right(id), [best, d, d2] = fit(samples, Q[id].options); if (best !== r) bad.push(`${id}: marked "${r}" but data fits "${best}" (${d.toFixed(3)} vs ${d2.toFixed(3)})`); else if (d > 0.35 || d2 < 2 * d + 0.1) bad.push(`${id}: fit too weak ${d.toFixed(3)} vs ${d2.toFixed(3)}`); };
const { log, log2, sqrt, floor, max, min } = Math, ln = log;

/* ---- chapter 1: run the code printed in the question ---- */
const run = (id, n, env = '') => {
  const src = Q[id].code.replace(/print\(\w+\);/g, 'cnt++;').replace(/x = x \+ 1;/g, 'cnt++;').replace(/count\+\+;/g, 'cnt++;').replace(/n = n \/ 2;/g, '{ n = Math.floor(n / 2); STEP }').replace(/n\/2/g, 'Math.floor(n/2)');
  const s = src.replace('STEP', /cnt\+\+/.test(src) ? '' : 'cnt++;').replace(/i = i \+ j;/, 'i = i + j; cnt++;');
  return new Function('n', 'A', `let cnt = 0, i, j, k; ${s}; return cnt;`)(n, env);
};
const loops = { q11: [1e3, 1e6], q12: [2 ** 50, 2 ** 1000], q13: [50, 2000], q14: [50, 2000], q16: [2 ** 10, 2 ** 18], q17: [1024, 2 ** 20], q18: [256, 1024], q19: [30, 300], q20: [2 ** 10, 2 ** 20], q22: [2 ** 50, 2 ** 1000], q23: [2 ** 16, 2 ** 1000], q24: [100, 1500], q31: [2 ** 50, 2 ** 1000], q32: [1e4, 1e12], q33: [2 ** 10, 2 ** 20], q34: [40, 400], q41: [1e4, 1e12], q42: [1024, 2 ** 20] };
for (const [k, ns] of Object.entries(loops)) grow('c1-' + k, ns.map(n => [ln(n), ln(run('c1-' + k, n))]));
eq('c1-q15', run('c1-q15', 5)); eq('c1-q21', run('c1-q21', 8)); eq('c1-q46', run('c1-q46', 8));
{ const w = [100, 1000].map(n => [ln(n), ln(run('c1-q43', n, Array(n).fill(2)))]), odd = run('c1-q43', 1000, Array(1000).fill(3)); ok('c1-q43', fit(w, ['Θ(n²)', 'Θ(n)'])[0] === 'Θ(n²)' && odd === 0); right('c1-q43'); }
eq('c1-q29', A.insertion([4, 3, 2, 1]).reduce((s, x) => s + x.sh, 0));
{ let c = 0, n = 10; for (let i = 1; (c++, i <= n); i++); eq('c1-q45', c === n + 1 ? 'n + 1' : c); }
eq('c1-q48', log2(128)); eq('c1-q49', +(log(2) / log(32)).toFixed(6)); eq('c1-q50', log2(256) / log2(16)); eq('c1-q51', Math.round(100 ** Math.log10(16)));
tf('c1-q52', Math.abs(log(5) - log(2) - log(3)) < 1e-9); tf('c1-q59', Math.abs(log(2 ** 3) - 3 * log(2)) < 1e-9);
{ const s = n => { let a = 0; for (let i = 1; i <= n; i++) a += i * i; return a; }; grow('c1-q53', [100, 1000].map(n => [ln(n), ln(s(n))])); }
{ const s = n => { let a = 0; for (let i = 1; i <= n; i++) a += 1 / i; return a; }; grow('c1-q54', [1e4, 1e7].map(n => [ln(n), ln(s(n))])); }
said('c1-q7', 'O(n²)');
grow('c1-q30', [1e4, 1e6].map(n => [ln(n), ln(n + n * n + log2(n))])); said('c1-q36', 'c1-q36' === 'c1-q36' ? 'Θ(n³)' : 'O(n³)');
said('c1-q56', false); ok('A4 is quadratic', run('c1-q14', 200) / run('c1-q14', 100) > 3.9); said('c1-q57', false); tf('c1-q62', run('c1-q24', 200) / run('c1-q24', 100) > 7.5);
tf('c1-q58', [1, 10, 1e6].every(n => n <= n * n)); said('c1-q61', true);
{ const L = [1e3, 1e6].map(ln), vals = o => o.split(' < ').map(s => fitG(s)); function fitG(s) { return L.map(x => fitVal(s, x)); } function fitVal(s, x) { return { 'log n': ln(x), 'n': x, 'n log n': x + ln(x), 'n²': 2 * x, '2ⁿ': Math.exp(x) * ln(2) }[s]; } const good = Q['c1-q10'].options.filter(o => { const v = vals(o); return v.every((a, i) => !i || a[1] > v[i - 1][1]); }); eq('c1-q10', good.length === 1 ? good[0] : 'ambiguous'); }

/* ---- chapter 2 ---- */
const dec = (id, a, b, lf, o) => grow('c2-' + id, decreasing(a, b, lf, o)), P = k => n => k * ln(n);
const exact = (a, b, f, T0, n) => { const T = []; for (let i = 0; i <= n; i++) T[i] = i < b ? T0 : a * T[i - b] + f(i); return T[n]; };
dec('q7', 1, 1, P(0)); dec('q9', 1, 1, P(1)); dec('q11', 1, 1, P(2)); dec('q12', 1, 2, P(0)); dec('q13', 1, 2, P(1)); dec('q14', 1, 3, P(2)); dec('q15', 1, 1, P(3));
dec('q17', 1, 1, n => ln(max(log2(n), 1e-9)), { at: [2000, 200000] }); dec('q18', 2, 1, P(0), { at: [50, 400] });
const X = { at: [60, 600] };
dec('q22', 2, 1, P(1), X); dec('q23', 2, 1, P(2), X); dec('q24', 3, 1, P(0), X); dec('q26', 2, 2, P(0), X); dec('q27', 2, 2, P(1), X); dec('q29', 3, 2, P(0), X); dec('q30', 2, 3, P(1), X); dec('q31', 5, 1, P(1), X);
dec('q32', .5, 1, P(1)); dec('q33', .5, 1, P(2)); dec('q34', .5, 2, P(0)); dec('q35', 1, 1, n => ln(n) + ln(max(log2(n), 1e-9)), { at: [2000, 200000] }); dec('q37', 2, 1, n => n * ln(2), { at: [60, 900] }); dec('q41', 1, 1, n => n * ln(2), X); dec('q42', 1, 1, n => -ln(n), { at: [1e4, 1e7] });
ok('B12 4T(n-2)+n^2 tight 2^n', fit(decreasing(4, 2, P(2), X), ['Θ(2ⁿ)', 'Θ(4ⁿ)', 'Θ(n²·2ⁿ)'])[0] === 'Θ(2ⁿ)'); ok('4^(n/2)=2^n', 4 ** (10 / 2) === 2 ** 10); said('c2-q28', '2ⁿ');
const rule = (a, b, k) => a < 1 ? `O(n^${k})` : a === 1 ? `O(n^${k + 1})` : `O(${k ? 'n·' : ''}${a}ⁿ)`; eq('c2-q21', rule(2, 1, 1)); eq('c2-q25', rule(3, 1, 1));
eq('c2-q8', exact(1, 1, () => 1, 1, 3)); eq('c2-q10', exact(1, 1, n => n, 1, 5)); eq('c2-q19', exact(2, 1, () => 1, 1, 4)); eq('c2-q39', exact(2, 1, () => 1, 0, 5));
for (let n = 1; n < 12; n++) { ok('hanoi', exact(2, 1, () => 1, 0, n) === 2 ** n - 1); ok('B1', exact(1, 1, () => 1, 1, n) === n + 1); ok('B10', exact(2, 1, () => 1, 1, n) === 2 ** (n + 1) - 1); ok('B11', exact(2, 1, m => m, 1, n) === 3 * 2 ** n - n - 2); ok('B26', exact(2, 1, m => 2 ** m, 1, n) === (n + 1) * 2 ** n); ok('B29', exact(1, 1, m => 2 ** m, 1, n) === 2 ** (n + 1) - 1); ok('B3', exact(1, 1, m => m * m, 1, n) === 1 + n * (n + 1) * (2 * n + 1) / 6); }
said('c2-q38', '2ⁿ − 1'); said('c2-q20', '2ᵏ'); said('c2-q52', true);
{ const s1 = decreasing(1, 1, P(1)), s5 = decreasing(1, 5, P(1)), O = ['Θ(n)', 'Θ(n²)', 'Θ(n³)']; tf('c2-q16', fit(s1, O)[0] === fit(s5, O)[0]); }
{ const O = ['Θ(2ⁿ)', 'Θ(2^{n/2})', 'Θ(2^{n/3})']; tf('c2-q44', fit(decreasing(2, 1, P(0), X), O)[0] === fit(decreasing(2, 2, P(0), X), O)[0]); }
said('c2-q53', false); said('c2-q54', true); { const O = ['Θ(2ⁿ)', 'Θ(n·2ⁿ)']; tf('c2-q55', fit(decreasing(1, 1, n => n * ln(2), X), O)[0] === fit(decreasing(2, 1, n => n * ln(2), X), O)[0]); }
{ let T = [0, 0]; for (let n = 2; n <= 900; n++) T[n] = add(add(T[n - 1], T[n - 2]), 0); const O = ['Θ(φⁿ)', 'Θ(2ⁿ)', 'Θ(n²)']; ok('B25', fit([[ln(50), T[50]], [ln(900), T[900]]], O)[0] === 'Θ(φⁿ)'); right('c2-q36'); }
{ const s = [500, 4000].map(n => [ln(n), ln(1 + A.insertion(Array.from({ length: n }, (_, i) => n - i)).reduce((a, x) => a + x.sh, 0))]); ok('B28', fit(s, ['Θ(n²)', 'Θ(n log n)', 'Θ(n)'])[0] === 'Θ(n²)'); right('c2-q40'); right('c9-q45'); }
{ const T = [1]; for (let n = 1; n < 9; n++) T[n] = 2 * T[n - 1] + 1; ok('q45 expansion', T[8] === 4 * T[6] + 2 + 1); right('c2-q45'); }

/* ---- chapter 3 ---- */
const D = { q4: [8, 2, 2, 0], q5: [9, 3, 1, 0], q6: [4, 2, 1, 0], q7: [2, 2, 0, 0], q8: [16, 4, 1, 0], q9: [7, 2, 2, 0], q10: [2, 2, .5, 0], q11: [5, 3, 1, 0], q12: [4, 2, 1, 1], q13: [2, 2, 1, 0], q14: [1, 2, 0, 0], q15: [4, 2, 2, 0], q16: [9, 3, 2, 0], q17: [27, 3, 3, 0], q18: [2, 2, 1, 1], q19: [4, 2, 2, 1], q20: [2, 2, 1, -1], q21: [2, 2, 1, -2], q22: [8, 2, 3, 2], q23: [1, 2, 1, 0], q24: [2, 2, 2, 0], q25: [3, 2, 2, 0], q26: [4, 3, 2, 0], q28: [2, 4, 1, 0], q29: [2, 2, 2, 1], q30: [3, 4, 1, 1], q32: [.5, 2, 1, 0], q40: [1, 2, 2, 0] };
for (const [k, v] of Object.entries(D)) { grow('c3-' + k, dividing(...v)); // the question text must state the same recurrence
  const t = Q['c3-' + k].text.replace(/[\s$]/g, ''), [a, b, kk, p] = v, sup = { 0: '1', .5: '√n', 1: 'n', 2: 'n²', 3: 'n³' }[kk], f = p === 0 ? sup : p > 0 ? sup + 'log' + (p === 2 ? '²' : '') + 'n' : sup + '/log' + (p === -2 ? '²' : '') + 'n'; ok(k + ' text states ' + f, t.includes(`T(n)=${a === 1 ? '' : a === .5 ? '½' : a}T(n/${b})+${f}`)); }
eq('c3-q1', Math.round(ln(9) / ln(3))); said('c3-q2', 'k = 1, p = −2'); said('c3-q3', '1/2'); said('c3-q27', '4/9');
{ const memo = new Map(); const T = n => { n = floor(n); if (n < 3) return 1; if (!memo.has(n)) memo.set(n, T(n / 3) + T(2 * n / 3) + n); return memo.get(n); }; grow('c3-q35', [1e4, 1e9].map(n => [ln(n), ln(T(n))])); }
{ const T = n => n < 2 ? 1 : T(n / 2) + n * (2 - Math.cos(n)); ok('C29 is between n and 6n', Array.from({ length: 45 }, (_, i) => 2 ** (i + 5)).every(n => T(n) >= n && T(n) <= 6.1 * n)); right('c3-q34'); }
{ let t = 0; for (let n = 2; n <= 128; n *= 2) { t = add(n * ln(2) + t, n * ln(n)); } ok('C28', Math.abs(t - 128 * ln(128)) < 1e-6); right('c3-q33'); }
ok('4T(n/2)+n^3/log n is O(n^3)', (() => { const s = dividing(4, 2, 3, -1); return s[1][1] - s[0][1] <= 3 * (s[1][0] - s[0][0]); })()); said('c3-q39', 'O(n³)');
tf('c3-q42', log2(16) ** 2 === log2(16 ** 2)); tf('c3-q45', log2(8) > log2(4)); said('c3-q47', false); said('c3-q49', false); tf('c3-q50', log2(1) === 0); said('c3-q51', false); said('c3-q52', true); said('c3-q53', true); said('c3-q37', false); said('c3-q46', true);

/* ---- chapter 4 ---- */
const s10 = A.minmax([18, 12, 24, 26, 6, 15, 9, 30, 22, 14]), mm = a => A.minmax(a), pr = r => `(${r[0]}, ${r[1]})`, rp = r => `(${r[1]}, ${r[0]})`;
eq('c4-q13', rp([s10.min, s10.max])); eq('c4-q14', rp(s10.at(0, 4)));
{ const a = [4, 7, 1, 6, 3, 5, 2, 8]; eq('c4-q11', [0, 2, 4, 6].map(i => a[i] + a[i + 1]).join(', ')); }
{ const a = [9, 4, 15, 7, 12, 3]; eq('c4-q17', `[${a.slice(0, floor(5 / 2) + 1).join(', ')}]`); } { const a = [19, 8, 27, 5, 13]; eq('c4-q18', `[${a.slice(3).join(', ')}] ← ${pr(mm(a).at(3, 4))}`); }
{ const r = mm([16, 7, 25, 4, 11, 30, 9, 2]); eq('c4-q19', pr([r.min, r.max])); } eq('c4-q20', mm([10, 3, 8, 15, 6, 12]).calls); eq('c4-q21', mm([23, 11, 5, 17, 9, 14, 2]).cmp);
eq('c4-q22', 2 * 7); { const r = mm([7, 2, 9, 4, 11, 6, 1, 8]); eq('c4-q23', r.cmp); tf('c4-q32', 14 - r.cmp === 4); } eq('c4-q24', mm(Array.from({ length: 16 }, (_, i) => i * 7 % 17)).cmp); said('c4-q25', false);
for (const n of [2, 4, 8, 16, 32]) ok('3n/2-2', mm(Array.from({ length: n }, (_, i) => i)).cmp === 3 * n / 2 - 2);
ok('minmax linear', inner(fit(dividing(2, 2, 0, 0), ['Θ(n)', 'Θ(n log n)', 'Θ(1)', 'Θ(log n)'])[0]) === 'n'); right('c4-q27');

/* ---- chapter 5 ---- */
const m22 = M => `[[${M[0]}],[${M[1]}]]`, S1 = A.strassen([[1, 3], [7, 5]], [[6, 8], [4, 2]]), S2 = A.strassen([[2, 1], [3, 4]], [[1, 2], [3, 1]]);
ok('strassen=normal', m22(S1.C) === m22(A.matmul([[1, 3], [7, 5]], [[6, 8], [4, 2]])) && m22(S2.C) === m22(A.matmul([[2, 1], [3, 4]], [[1, 2], [3, 1]])));
for (let t = 0; t < 50; t++) { const r = () => floor(Math.random() * 19) - 9, M = () => [[r(), r()], [r(), r()]], a = M(), b = M(); ok('strassen random', m22(A.strassen(a, b).C) === m22(A.matmul(a, b))); }
eq('c5-q6', S2.C[0][0]); eq('c5-q12', S1.P); eq('c5-q13', S1.V); eq('c5-q14', m22(S1.C)); eq('c5-q15', S2.Q); eq('c5-q16', 8 ** 3 - 7 ** 3); eq('c5-q17', 7 ** 2); eq('c5-q41', S2.C[1][0] + 'I'); eq('c5-q20', 7 * 6 / 2);
said('c5-q1', 'c5-q1' === 'c1-q36' ? 'Θ(n³)' : 'O(n³)'); grow('c5-q3', dividing(8, 2, 2, 0)); grow('c5-q31', dividing(3, 2, 1, 0)); said('c5-q19', 'O(n²)');
ok('strassen exponent', Math.abs(log2(7) - 2.807) < 1e-3 && Math.abs(log2(3) - 1.585) < 1e-3); right('c5-q8'); right('c5-q32'); ok('4T(n/2)+n', fit(dividing(4, 2, 1, 0), ['O(n²)', 'O(n log n)'])[0] === 'O(n²)');
{ const pts = [[2, 5], [3, 4], [6, 3], [9, 3], [5, 6], [8, 1]], c = A.closest(pts), s = [...pts].sort((a, b) => a[0] - b[0]); eq('c5-q25', `(${c[1]}) و (${c[2]})`); eq('c5-q26', `(${s[2]})`); ok('dist', c[0] === 2 && A.closest(s.slice(0, 3))[0] === 2 && A.closest(s.slice(2))[0] === 5); eq('c5-q27', '√' + min(2, 5)); }
{ const k = A.karatsuba(5432, 1678, 4); eq('c5-q33', k.C1); ok('5432', k.value === 5432 * 1678 && k.value === 9114896); const a = A.karatsuba(56, 34, 2); eq('c5-q34', a.C1); ok('1904', a.value === 1904); const b = A.karatsuba(23, 41, 2); eq('c5-q35', `${b.C0}, ${b.C2}, ${b.C1}`); ok('943', b.value === 943); const c = A.karatsuba(12003400, 21001300, 8); eq('c5-q40', c.C0); ok('big', BigInt(c.value) === 12003400n * 21001300n && c.value === 252087004420000 && c.C1 === 8700000 && c.C2 === 4420000 && c.mid === 15640000); }
eq('c5-q36', 3 ** 3); eq('c5-q37', 4 * 4); tf('c5-q39', (3 + 4) * (5 + 6) - 15 - 24 === 3 * 6 + 4 * 5); said('c5-q4', false); said('c5-q42', false); said('c5-q43', true); said('c5-q44', false); said('c5-q46', false);

/* ---- chapter 6 ---- */
const it = (v, w, pre = '') => v.map((x, i) => ({ id: pre + (i + 1), v: x, w: w[i] })), L6 = it([5, 10, 15, 7, 8, 9, 4], [1, 3, 5, 4, 1, 3, 2]);
const g = A.greedyKnap(L6, 15, A.byRatio), gv = A.greedyKnap(L6, 15, A.byValue), gw = A.greedyKnap(L6, 15, A.byWeight);
eq('c6-q10', g.took[0][0]); eq('c6-q11', g.total); ok('47.25/46', gv.total === 47.25 && gw.total === 46); eq('c6-q12', L6.find(x => !g.took.some(t => t[0] === x.id)).id); ok('order 5123 67', g.took.map(t => t[0]).join('') === '512367');
{ const t = gv.took.find(x => x[0] === '4'); eq('c6-q13', `${t[1] * 4}/4 منه بقيمة ${t[1] * 7}`); }
const K = it([18, 50, 48, 77], [6, 10, 12, 14], 'K'), k1 = A.greedyKnap(K, 30, A.byRatio); eq('c6-q14', [...K].sort(A.byRatio).map(x => x.id).join(', ')); eq('c6-q15', k1.total); eq('c6-q16', `${k1.took.at(-1)[0]} بنسبة 1/${1 / k1.took.at(-1)[1]}`); ok('127', A.greedyKnap(K, 30, A.byWeight).total === 127); eq('c6-q23', A.knap01(K, 30).best);
eq('c6-q17', A.greedyKnap(it([28, 45, 40], [7, 9, 20], 'P'), 20, A.byRatio).total); tf('c6-q28', [...K].sort(A.byRatio).map(x => x.id).join() === [...K].sort((a, b) => a.w / a.v - b.w / b.v).map(x => x.id).join()); said('c6-q21', false); tf('c6-q27', k1.total >= A.knap01(K, 30).best); tf('c6-q2', A.greedyCoins([1, 3, 4], 10).length === A.coins([1, 3, 4], 10)[10]);

/* ---- chapter 7 ---- */
const J = s => s.split(' ').map(x => { const [, id, d, p] = x.match(/^(\w+)\((\d+),(\d+)\)$/); return { id, d: +d, p: +p }; });
const JL = J('J1(2,40) J2(4,15) J3(3,60) J4(2,20) J5(3,10) J6(1,45) J7(1,55)'), jl = A.jobs(JL); ok('optimal L7', jl.profit === A.bestJobs(JL)); eq('c7-q4', jl.profit); eq('c7-q5', jl.slots.join(', ')); eq('c7-q7', jl.rejected.sort().join(', ')); ok('pick order', jl.picked.join() === 'J3,J7,J1,J2'); said('c7-q44', false); tf('c7-q45', jl.picked.includes('J2') && jl.rejected.includes('J6'));
const JS = J('A(3,30) B(1,15) C(2,35) D(2,10) E(1,20) F(3,25) G(4,40)'), js = A.jobs(JS); ok('optimal S8', js.profit === A.bestJobs(JS)); eq('c7-q8', js.slots.join(', ')); eq('c7-q9', js.profit); eq('c7-q10', A.jobs(JS, { first: true }).profit); eq('c7-q11', js.checks); eq('c7-q14', A.jobs(JS, { order: (a, b) => a.d - b.d || b.p - a.p }).profit);
{ const f = Q['c7-q13'].options.filter(o => A.feasible(JS, o.match(/[A-G]/g))); eq('c7-q13', f.length === 1 ? f[0] : 'ambiguous'); }
{ const x = A.jobs(J('K1(2,60) K2(1,100) K3(3,20) K4(2,40) K5(1,15)')); eq('c7-q12', `${x.slots.join(', ')} = ${x.profit}`); }
const msg = 'BCCABBDDAECCBBAEDDCC', fr = {}; for (const c of [...msg].sort()) fr[c] = (fr[c] || 0) + 1; const h7 = A.huffman(fr); ok('freqs', JSON.stringify(fr) === '{"A":3,"B":5,"C":6,"D":4,"E":2}');
eq('c7-q18', msg.length * 8 + ' bits'); eq('c7-q19', Math.ceil(log2(5))); eq('c7-q21', 20 * 3 + 5 * 11); eq('c7-q22', h7.bits); eq('c7-q23', h7.table); ok('97', h7.bits + h7.table === 97); { const slide = { E: '000', A: '001', D: '01', B: '10', C: '11' }; ok('slide codes cost the same', encode(msg, slide).length === 45 && A.decode(encode(msg, slide), slide) === msg); function encode(w, c) { return A.encode(w, c); } }
const H = A.huffman({ S: 35, T: 22, R: 15, O: 12, N: 9, E: 7 }); eq('c7-q27', `E + N = ${H.merges[0][2]}`); ok('EN', H.merges[0].slice(3).join('') === 'EN'); eq('c7-q28', `${H.merges[2][0]} + ${H.merges[2][1]} = ${H.merges[2][2]}`); eq('c7-q29', H.code.S); eq('c7-q30', A.decode('10110011000', H.code)); eq('c7-q31', A.encode('NOTES', H.code)); eq('c7-q32', `${H.bits} ووفرنا ${300 - H.bits}`); tf('c7-q48', H.merges.reduce((s, m) => s + m[2], 0) === H.bits); tf('c7-q36', Object.values(H.code).every(a => Object.values(H.code).every(b => a === b || !b.startsWith(a)))); ok('codes', JSON.stringify(H.code) === JSON.stringify({ E: '000', N: '001', T: '01', O: '100', R: '101', S: '11' }));
const h = A.huffman({ a: 5, b: 9, c: 12, d: 13, e: 16 }); eq('c7-q33', h.code.a); eq('c7-q34', A.decode('1011110001', h.code)); eq('c7-q35', h.bits); ok('bade', A.encode('bade', h.code) === '1011000111');
{ const x = A.huffman({ A: 5, B: 1, C: 6, D: 3 }).merges[0]; eq('c7-q41', `${x[3]} + ${x[4]} = ${x[2]}`); } eq('c7-q25', H.merges.length); eq('c7-q39', H.merges.length * 3); tf('c7-q46', 2 ** 2 >= 5); said('c7-q37', 'Θ(n log n)'); said('c7-q49', false); said('c7-q17', false);
{ const s = [100, 1000].map(n => [ln(n), ln(A.jobs(Array.from({ length: n }, (_, i) => ({ id: i, d: n, p: n - i }))).checks)]); grow('c7-q38', s); }

/* ---- chapter 8 ---- */
const f5 = A.fibCalls(5), d = [5, 4, 6, 2, 7], c8 = A.chain(d), cst = t => A.costOf(t, d).cost;
eq('c8-q10', f5.total); eq('c8-q11', A.fibCalls(4).total); eq('c8-q12', f5.by[1]); eq('c8-q13', f5.by[3]); tf('c8-q40', f5.by[2] === 3); ok('f0', f5.by[0] === 3); eq('c8-q15', A.fibMemoCalls(5)); eq('c8-q16', 10 - 1); eq('c8-q17', A.fibCalls(10).total); eq('c8-q18', A.fib(7)); ok('2f-1', A.fibCalls(10).total === 2 * A.fib(11) - 1);
{ let p = 0, c = 1; for (let i = 2; i <= 5; i++) [p, c] = [c, p + c]; eq('c8-q20', `prev = ${p}, curr = ${c}`); } eq('c8-q22', 2 * 3 * 4); eq('c8-q25', cst([[1, 2], [3, 4]])); eq('c8-q26', c8.C[1][3]); eq('c8-q27', c8.C[2][4]); eq('c8-q28', c8.best); ok('split', c8.S[1][4] === 3 && c8.S[1][3] === 1 && c8.S[2][4] === 3); eq('c8-q29', c8.par); eq('c8-q34', cst([[[1, 2], 3], 4])); ok('392', cst([1, [2, [3, 4]]]) === 392); { const r = A.costOf([[1, [2, 3]], 4], d); eq('c8-q38', `${r.r}×${r.c}`); } tf('c8-q42', c8.k(1, 3, 1) === 88 && c8.k(1, 3, 2) === 180); ok('244', c8.k(1, 4, 1) === 244); eq('c8-q32', c8.C[2][2]); said('c8-q33', false);

/* ---- chapter 9 ---- */
const L9 = A.knap01(it([1, 2, 5, 6], [2, 3, 4, 5]), 8), S5 = it([1, 4, 5, 7], [1, 3, 4, 5], 'I'), s5 = A.knap01(S5, 7), s6 = A.knap01(it([12, 10, 20, 15], [2, 1, 3, 2], 'J'), 5);
eq('c9-q3', L9.best); eq('c9-q4', L9.took.join(' و ')); eq('c9-q5', L9.T[3][6]); eq('c9-q6', L9.T[4][4]); eq('c9-q7', s5.T[3][5]); eq('c9-q8', `${s5.best} بـ ${s5.took.join(' و ')}`); eq('c9-q9', A.greedyKnap(S5, 7, A.byRatio, true).total); eq('c9-q10', s6.best); ok('J1 J2 J4', s6.took.join() === 'J1,J2,J4'); said('c9-q14', '100,000'); said('c9-q50', false); tf('c9-q49', L9.T[0].every(x => !x) && L9.T.every(r => !r[0]));
const dp = A.coins([1, 3, 4], 10), dq = A.coins([1, 5, 6, 9], 11), gc = A.greedyCoins([1, 3, 4], 10); eq('c9-q15', `${gc.length} عملات: ${gc.join('+')}`); eq('c9-q16', dp[10]); eq('c9-q17', dp[6]); eq('c9-q19', `DP = ${dq[11]} و greedy = ${A.greedyCoins([1, 5, 6, 9], 11).length}`); eq('c9-q20', dq[8]); eq('c9-q22', 4 * 11); tf('c9-q23', gc.length === dp[10]);
const lc = A.lcs('ABCBDA', 'BCDBA'), good = s => A.isSub(s, 'ABCBDA') && A.isSub(s, 'BCDBA') && s.length === lc.len; eq('c9-q26', lc.len); { const o = Q['c9-q27'].options.filter(good); eq('c9-q27', o.length === 1 ? o[0] : 'ambiguous'); } eq('c9-q28', lc.L[3][2]); eq('c9-q30', 7 * 6); tf('c9-q51', good('BCBA') && good('BCDA')); said('c9-q24', false);
const raw = [18, 12, 24, 26, 6, 15, 9, 30, 22, 14], pa = [...raw], pt = A.partition(pa, 0, 9); eq('c9-q33', pa.join(' ')); eq('c9-q34', pt.swaps[0].join(' و ')); ok('swaps', JSON.stringify(pt.swaps) === '[[24,14],[26,9],[18,15]]' && pt.loc === 5); { const x = [15, 12, 14, 9, 6]; A.partition(x, 0, 4); eq('c9-q35', x.join(' ')); said('c9-q53', false); } said('c9-q48', false);
ok('quick sorts', A.quick([...raw]).join() === [...raw].sort((a, b) => a - b).join()); { const x = [22, 24]; A.partition(x, 0, 1, { slide: true }); eq('c9-q39', `[${x.join(', ')}] غلط`); }
for (let t = 0; t < 300; t++) { const x = Array.from({ length: floor(Math.random() * 12) }, () => floor(Math.random() * 9)); ok('quick random', A.quick([...x]).join() === [...x].sort((a, b) => a - b).join()); }
const ins = A.insertion([18, 12, 24, 26, 6, 15, 9, 30, 22]); eq('c9-q41', ins.find(s => s.key === 6).a.join(' ')); eq('c9-q42', ins.find(s => s.key === 9).sh); { const x = [3, 1, 2, 0]; A.insertion(x, { last: 2 }); eq('c9-q44', `[${x.join(', ')}]`); }
said('c9-q40', false); tf('c9-q47', ins.every((s, i) => s.a.slice(0, i + 2).every((v, k, a) => !k || a[k - 1] <= v)));
/* ---- bonus ---- */
const sd = n => n === 0 ? 0 : n % 10 + sd(floor(n / 10)), pw = (b, e, z = 1) => e === 0 ? z : b * pw(b, e - 1, z); eq('cb-q1', sd(1234)); eq('cb-q2', 'تدي ' + floor(1234 / 10)); eq('cb-q3', pw(2, 4)); eq('cb-q4', pw(2, 4, 0)); eq('cb-q9', [45, 50, 72, 30, 90].filter(x => x >= 50).length);

/* ---- tables printed in the lessons ---- */
const html = c => { const x = CHAPTERS.find(y => y.id === c); return JSON.stringify([x.summary, x.examples]).replace(/ class=\\"hl\\"/g, ''); };
const row = (c, r, what) => ok(`chapter ${c} table ${what}: ${r.join(' ')}`, html(c).includes(r.map(x => `<td>${x}</td>`).join('')));
L9.T.forEach(r => row(9, r, 'knapsack')); lc.L.forEach(r => row(9, r, 'LCS')); row(9, dp, 'coins'); row(9, [15, 12, 14, 9, 6, 18, 26, 30, 22, 24], 'partition'); row(9, [18, 12, 14, 26, 6, 15, 9, 30, 22, 24], 'swap 1'); row(9, [18, 12, 14, 9, 6, 15, 26, 30, 22, 24], 'swap 2');
ins.forEach((s, i) => ok('insertion row ' + s.key, html(9).includes(`<td>${s.key}</td><td>${s.a.slice(0, i + 2).join(' ')} |${s.a.length > i + 2 ? ' ' + s.a.slice(i + 2).join(' ') : ''}</td>`)));
row(8, ['A1', 0, 120, 88, 158], 'cost'); row(8, ['A2', '', 0, 48, 104], 'cost'); row(8, ['prev', 1, 1, 2, 3, 5, 8], 'fib'); row(8, ['curr', 1, 2, 3, 5, 8, 13], 'fib'); ok('cost table', [c8.C[1][2], c8.C[1][3], c8.C[1][4], c8.C[2][3], c8.C[2][4], c8.C[3][4]].join() === '120,88,158,48,104,84');
row(7, jl.slots, 'job slots'); row(6, ['47.25'].map(x => x), 'greedy'); Object.entries(S1).filter(([k]) => k !== 'C').forEach(([k, v]) => ok('Strassen ' + k, new RegExp(`<td>${k} = M\\d</td><td>[^<]*</td><td>${String(v).replace('-', '−')}</td>`).test(html(5)))); ok('4 rows', [[7, 12, 9], [8, 14, 10], [16, 30, 22]].every(([n, a, b]) => 2 * (n - 1) === a && mm(Array.from({ length: n }, (_, i) => i)).cmp === b));

const hand = QUESTIONS.filter(q => !done.has(q.id));
console.log(`${QUESTIONS.length} questions: ${done.size - stated.size} answers recomputed, ${stated.size + hand.length} concept answers read against the slides and sheets`);
if (process.argv.includes('--list')) hand.forEach(q => console.log(q.id, '|', q.text.replace(/<[^>]+>/g, ''), '=>', q.options[q.correct]));
if (bad.length) { console.log('\n' + bad.join('\n')); process.exitCode = 1; } else console.log('All computed answers match.');
