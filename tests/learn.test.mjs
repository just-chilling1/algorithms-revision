// Recomputes the numbers printed in the lessons and their examples.  node tests/learn.test.mjs
import { CHAPTERS } from './load.mjs';
import * as A from './algos.mjs';
import { fit, decreasing, dividing, G, inner } from './growth.mjs';
const bad = [], ok = (w, v) => { count++; if (!v) bad.push('check failed: ' + w); }; let count = 0;
const ln = Math.log, ch = id => CHAPTERS.find(c => c.id === id);
const texts = c => [...c.summary.map(s => [s.h, s.b]), ...c.examples.flatMap(e => [e.q, e.idea, ...e.steps, e.end].map(x => [e.t, x]))];
const plain = Object.fromEntries(CHAPTERS.map(c => [c.id, texts(c).map(x => x[1]).join('\n').replace(/<\/?[a-z][^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\$/g, '').replace(/−/g, '-').replace(/\s+/g, ' ')]));
const has = (c, s) => ok(`chapter ${c}: "${s}"`, plain[c].includes(String(s).replace(/−/g, '-')));
const row = (c, r) => has(c, ' ' + r.join(' ').replace(/  /g, ' ') + ' ');

/* 1. every purely numeric equality written in a formula or a code block */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉';
const num = s => {
  let t = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '**(' + [...m].map(x => SUP.indexOf(x)).join('') + ')').replace(/\^\{([^{}]*)\}/g, '**($1)').replace(/−/g, '-').replace(/[×·]/g, '*').replace(/½/g, '.5').replace(/¼/g, '.25')
    .replace(/log([₀-₉]+) ?(\d+(?:\.\d+)?)/g, (_, b, x) => `(Math.log(${x})/Math.log(${[...b].map(k => SUB.indexOf(k)).join('')}))`).replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/√\(/g, 'Math.sqrt(').replace(/(\d+)!/g, (_, n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; })
    .replace(/\)\s*\(/g, ')*(').replace(/(\d)\s*\((?=[\d(M])/g, '$1*(').replace(/\*\*\*\(/g, '**(').replace(/\bmax\(/g, 'Math.max(').replace(/\bmin\(/g, 'Math.min(').trim();
  if (!/\d/.test(t) || /\b0\d/.test(t) || /[a-zA-Z]/.test(t.replace(/Math\.(log|sqrt|max|min)/g, '')) || /[^\d\s+\-*/().,a-zA-Z]/.test(t) || /\d\s+\d/.test(t) || (/,/.test(t) && !/Math\.m/.test(t))) return null;
  try { const v = Function('return (' + t + ')')(); return typeof v === 'number' && isFinite(v) ? v : null; } catch { return null; }
};
let eqs = 0;
for (const c of CHAPTERS) for (const [where, x] of texts(c)) {
  const parts = [...x.replace(/<pre[\s\S]*?<\/pre>/g, '').matchAll(/\$([^$]+)\$/g)].map(m => m[1]);
  for (const m of x.matchAll(/<code>([\s\S]*?)<\/code>/g)) if (/dp\[/.test(m[1])) parts.push(...m[1].split('\n'));
  for (const f of parts) {
    const seg = f.split(/(=|≈)/), v = seg.map((s, i) => i % 2 ? s : num(s));
    for (let i = 0; i + 2 < seg.length; i += 2) if (v[i] !== null && v[i + 2] !== null) {
      eqs++; const [a, b] = [v[i], v[i + 2]], dec = (seg[i + 2].match(/\.(\d+)/) || ['', ''])[1].length, tol = v[i + 1] === '≈' ? Math.max(Math.abs(a) * 0.02, 1e-9) : dec ? 10 ** -dec : 1e-6;
      if (Math.abs(a - b) > tol && !(/\//.test(seg[i]) && Math.floor(a) === b)) bad.push(`chapter ${c.id} "${where}": ${seg[i]}${v[i + 1]}${seg[i + 2]} (${a} vs ${b})`);
    }
  }
}

/* 2. the full tables of sheets 4 and 5: simulate every recurrence and fit its growth */
const cells = (c, re) => [...texts(ch(c)).map(x => x[1]).join('').matchAll(/<tr>((?:<td[^>]*>.*?<\/td>)+)<\/tr>/g)].map(m => [...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(x => x[1].replace(/<sup>(.*?)<\/sup>/g, '^{$1}').replace(/<sub>(.*?)<\/sub>/g, '_{$1}').replace(/<[^>]+>/g, ''))).filter(r => re.test(r[0]));
const ALL = ['1', 'log n', 'n', 'n log n', 'n log log n', 'n log² n', 'n²', 'n² log n', 'n² log² n', 'n³', 'n³ log n', 'n³ log² n', 'n³ log³ n', 'n⁴', 'n^{log₂ 7}', 'n^{log₃ 5}'], EXP = ['2ⁿ', '3ⁿ', '5ⁿ', '2^{n/2}', '3^{n/2}', '2^{n/3}', 'n·2ⁿ', 'n²·2ⁿ', 'n·3ⁿ', 'n·2^{n/2}', 'φⁿ', 'n⁴'];
const same = (w, marked, samples, pool) => { const [b, d] = fit(samples, pool.map(p => `Θ(${p})`)); ok(`${w}: printed ${marked}, data fits ${b} (${d.toFixed(2)})`, b === marked && G[inner(marked)]); };
const lf = { '1': n => 0, 'n': n => ln(n), 'n²': n => 2 * ln(n), 'n³': n => 3 * ln(n), 'log n': n => ln(Math.max(Math.log2(n), 1e-9)), 'n log n': n => ln(n) + ln(Math.max(Math.log2(n), 1e-9)), '2ⁿ': n => n * ln(2), '1/n': n => -ln(n), '(n−1)': n => ln(Math.max(n - 1, 1e-9)) };
const B = cells(2, /^B\d+( \*)?$/); ok('30 rows of sheet 4', B.length === 30 && new Set(B.map(r => r[0])).size === 30);
for (const [k, t, , th] of B) {
  const m = t.replace(/ , T.*/, '').match(/^(\d|½)?T\(n−(\d)\) \+ (.+)$/); if (!m || !lf[m[3]]) { ok(k + ' special', k === 'B25'); continue; }
  const a = m[1] === '½' ? .5 : +(m[1] || 1); same(k, th, decreasing(a, +m[2], lf[m[3]], { at: a > 1 || m[3] === '2ⁿ' ? [60, 900] : [6000, 300000] }), a > 1 || m[3] === '2ⁿ' ? EXP : ALL.concat('n⁴', 'n³ log n'));
}
{ const T = [0, 0]; for (let n = 2; n <= 900; n++) { const m = Math.max(T[n - 1], T[n - 2]); T[n] = m + ln(Math.exp(T[n - 1] - m) + Math.exp(T[n - 2] - m) + Math.exp(-m)); } same('B25', B.find(r => r[0] === 'B25')[3], [60, 900].map(n => [ln(n), T[n]]), EXP); }
const KP = { '1': [0, 0], 'n': [1, 0], '√n': [.5, 0], 'n²': [2, 0], 'n³': [3, 0], 'n log n': [1, 1], 'n² log n': [2, 1], 'n³ log² n': [3, 2], 'n/log n': [1, -1], 'n/log² n': [1, -2] };
const C = cells(3, /^C\d+$/); ok('30 rows of sheet 5', C.length === 30);
for (const [k, t, lg, kp, cs, th] of C) {
  const m = t.match(/^(\d+)?T\(n\/(\d)\) \+ (.+)$/); if (cs === '✗') continue; const a = +(m[1] || 1), b = +m[2], [kk, p] = KP[m[3]], L = ln(a) / ln(b);
  same(k, th, dividing(a, b, kk, p), ALL); ok(k + ' log', Math.abs(+lg - L) < 6e-4); ok(k + ' k,p', kp.replace('½', '0.5').replace('−', '-') === `${kk}, ${p}`); ok(k + ' case', +cs === (L > kk + 1e-9 ? 1 : L < kk - 1e-9 ? 3 : 2));
}
{ const T = n => n <= 1 ? 1 : T(n / 2) / 2 + n; ok('C27', Math.abs(T(2 ** 30) / 2 ** 30 - 4 / 3) < 1e-6); const U = n => n <= 1 ? 1 : U(n / 2) + n * (2 - Math.cos(n)); ok('C29', [1e5, 77777, 2 ** 20].every(n => U(n) / n > 2 - .01 && U(n) / n < 6)); const M = {}, V = n => n <= 2 ? 1 : M[n] ??= V(Math.floor(n / 3)) + V(n - Math.floor(n / 3)) + n; const r = n => V(n) / n / Math.log2(n); ok('C30', Math.abs(r(1e6) / r(1e4) - 1) < .15); }
/* values quoted in chapter 2 */
const ex = (a, b, f, T0, n) => { const T = []; for (let i = 0; i <= n; i++) T[i] = i < b ? T0 : a * T[i - b] + f(i); return T[n]; };
ok('ch2 values', ex(1, 1, n => n, 1, 3) === 7 && ex(2, 1, () => 1, 1, 3) === 15 && ex(1, 2, () => 1, 1, 8) === 5 && ex(1, 2, n => n, 1, 8) === 21 && ex(1, 5, n => n, 1, 10) === 16 && ex(.5, 1, n => n, 1, 4) === 6.1875 && ex(.5, 2, () => 1, 1, 6) === 1.875 && ex(2, 1, n => n, 1, 2) === 8 && ex(2, 1, n => 2 ** n, 1, 2) === 12 && ex(2, 2, () => 1, 1, 4) === 7 && ex(2, 1, () => 1, 0, 5) === 31);

/* 3. chapter 4 */
const mm = a => A.minmax(a), S = [18, 12, 24, 26, 6, 15, 9, 30, 22, 14];
for (const [a, mn, mx, cmp] of [[S, 6, 30, 14], [[16, 7, 25, 4, 11, 30, 9, 2], 2, 30, 10], [[19, 8, 27, 5, 13], 5, 27, 6], [[7, 2, 9, 4, 11, 6, 1, 8], 1, 11, 10], [[23, 11, 5, 17, 9, 14, 2], 2, 23, 9]]) { const r = mm(a); ok('minmax ' + a, r.min === mn && r.max === mx && r.cmp === cmp); has(4, a.join(', ')); }
{ const a = [10, 3, 8, 15, 6, 12], r = mm(a), order = [], f = (l, h) => { order.push([l, h]); if (h - l > 1) { const m = (l + h) >> 1; f(l, m); f(m + 1, h); } }; f(0, 5); order.forEach(([l, h], i) => row(4, [i + 1, `(${l}, ${h})`, a.slice(l, h + 1).join(' '), `(${r.at(l, h).join(', ')})`])); }
[5, 7, 8, 16].forEach(n => { const c = mm(Array.from({ length: n }, (_, i) => i)).cmp; row(4, [n, 2 * (n - 1), c, 2 * (n - 1) - c]); });

/* 4. chapter 5 */
for (const [X, Y] of [[[[1, 3], [7, 5]], [[6, 8], [4, 2]]], [[[2, 1], [3, 4]], [[1, 2], [3, 1]]]]) { const s = A.strassen(X, Y); ok('strassen = simple', JSON.stringify(s.C) === JSON.stringify(A.matmul(X, Y))); s.C.flat().forEach((v, i) => ok(`C${[11, 12, 21, 22][i]} = ${v}`, new RegExp(`C${[11, 12, 21, 22][i]} = [^،,]*?= ${v}(?!\\d)`).test(plain[5]))); }
{ const s = A.strassen([[2, 1], [3, 4]], [[1, 2], [3, 1]]); row(5, [s.P, s.Q, s.R, s.S, s.T, s.U, s.V]); }
for (const [x, y, n] of [[5432, 1678, 4], [56, 34, 2], [23, 41, 2], [12003400, 21001300, 8]]) { const k = A.karatsuba(x, y, n); ok('karatsuba', k.value === x * y); has(5, x * y); has(5, k.C1); has(5, k.C0); has(5, k.C2); }
{ const lec = A.closest([[2, 5], [3, 4], [6, 3], [9, 3], [5, 6], [8, 1]]), st = [[0, 0], [4, 0], [5, 9], [6, 0], [10, 0], [15, 0]]; ok('closest', lec[0] === 2); ok('strip example', A.closest(st)[0] === 4 && A.closest(st.slice(0, 3))[0] === 16 && A.closest(st.slice(2))[0] === 16); ok('right half', A.closest([[5, 6], [6, 3], [8, 1], [9, 3]])[0] === 5); }

/* 5. chapter 6 and 7 */
const O7 = [[5, 1], [10, 3], [15, 5], [7, 4], [8, 1], [9, 3], [4, 2]].map(([v, w], i) => ({ id: i + 1, v, w }));
for (const [o, t] of [[A.byValue, 47.25], [A.byWeight, 46], [A.byRatio, 51]]) { ok('knapsack ' + t, Math.abs(A.greedyKnap(O7, 15, o).total - t) < 1e-9); has(6, t); }
const K = [[18, 6], [50, 10], [48, 12], [77, 14]].map(([v, w], i) => ({ id: 'K' + (i + 1), v, w })); ok('K', A.greedyKnap(K, 30, A.byRatio).total === 151 && Math.abs(A.greedyKnap(K, 30, A.byWeight).total - 127) < 1e-9);
ok('P', Math.abs(A.greedyKnap([[28, 7], [45, 9], [40, 20]].map(([v, w]) => ({ v, w })), 20, A.byRatio).total - 81) < 1e-9); ok('notes', A.greedyKnap([{ v: 15, w: 5 }, { v: 5, w: 1 }], 5, A.byRatio).total === 17);
const J = (ids, d, p) => ids.map((id, i) => ({ id, d: d[i], p: p[i] }));
const jl = J(['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7'], [2, 4, 3, 2, 3, 1, 1], [40, 15, 60, 20, 10, 45, 55]), js = J([...'ABCDEFG'], [3, 1, 2, 2, 1, 3, 4], [30, 15, 35, 10, 20, 25, 40]), jk = J(['K1', 'K2', 'K3', 'K4', 'K5'], [2, 1, 3, 2, 1], [60, 100, 20, 40, 15]);
for (const [l, p, slots] of [[jl, 170, 'J7 J1 J3 J2'], [js, 130, 'F C A G'], [jk, 180, 'K2 K1 K3']]) { const r = A.jobs(l); ok('jobs ' + slots, r.profit === p && r.slots.join(' ') === slots && A.bestJobs(l) === p); }
ok('wrong job rules', A.jobs(js, { first: true }).profit === 105 && A.jobs(js, { order: (a, b) => a.d - b.d || b.p - a.p }).profit === 125 && A.jobs(js).checks === 10); ok('feasible', A.feasible(js, [...'CAFG']) && !A.feasible(js, [...'BEC']) && !A.feasible(js, [...'ACDF']));
const msg = 'BCCABBDDAECCBBAEDDCC', fr = {}; [...msg].forEach(c => fr[c] = (fr[c] || 0) + 1); ok('message counts', JSON.stringify(Object.entries(fr).sort()) === '[["A",3],["B",5],["C",6],["D",4],["E",2]]');
const codes = { lec: [{ A: 3, B: 5, C: 6, D: 4, E: 2 }, { A: '001', B: '10', C: '11', D: '01', E: '000' }, 45], q6: [{ S: 35, T: 22, R: 15, O: 12, N: 9, E: 7 }, { S: '11', T: '01', R: '101', O: '100', N: '001', E: '000' }, 243], q7: [{ a: 5, b: 9, c: 12, d: 13, e: 16 }, { a: '100', b: '101', c: '00', d: '01', e: '11' }, 124], java: [{ A: 5, B: 1, C: 6, D: 3 }, { A: '11', B: '100', C: '0', D: '101' }, 28] };
for (const [k, [f, c, bits]] of Object.entries(codes)) { const v = Object.values(c); ok('huffman ' + k, A.huffman(f).bits === bits && Object.keys(f).reduce((s, x) => s + f[x] * c[x].length, 0) === bits && v.every((a, i) => v.every((b, j) => i === j || !b.startsWith(a)))); has(7, bits); }
ok('table bits', Object.values(codes.lec[1]).reduce((s, c) => s + 8 + c.length, 0) === 52); ok('encode', A.encode('NOTES', codes.q6[1]) === '0011000100011' && A.decode('10110011000', codes.q6[1]) === 'ROSE' && A.decode('1011110001', codes.q7[1]) === 'bead'); has(7, '0011000100011');

/* 6. chapter 8 and 9 */
{ const c = A.fibCalls(5); row(8, ['كام مرة', c.by[5], c.by[4], c.by[3], c.by[2], c.by[1], c.by[0], c.total]); ok('fib calls', A.fibCalls(4).total === 9 && A.fibCalls(10).total === 177 && A.fibMemoCalls(5) === 9 && A.fibMemoCalls(10) === 19); row(8, ['F[i]', ...Array.from({ length: 11 }, (_, i) => A.fib(i))]); }
{ const d = [5, 4, 6, 2, 7], c = A.chain(d); ok('chain', c.best === 158); row(8, ['A1', 0, c.C[1][2], c.C[1][3], c.C[1][4]]); row(8, ['A1', c.S[1][2], c.S[1][3], c.S[1][4]]); const all = [[[[1, 2], 3], 4], [[1, [2, 3]], 4], [[1, 2], [3, 4]], [1, [[2, 3], 4]], [1, [2, [3, 4]]]].map(t => A.costOf(t, d).cost); ok('five orders ' + all, all.join() === '250,158,414,244,392'); ok('small chain', A.chain([10, 20, 5, 30]).best === 2500); }
const it = (P, W, n) => P.map((v, i) => ({ id: n + (i + 1), v, w: W[i] }));
for (const [items, W, best, took] of [[it([1, 2, 5, 6], [2, 3, 4, 5], 'O'), 8, 8, 'O2O4'], [it([1, 4, 5, 7], [1, 3, 4, 5], 'I'), 7, 9, 'I2I3'], [it([12, 10, 20, 15], [2, 1, 3, 2], 'J'), 5, 37, 'J1J2J4']]) { const k = A.knap01(items, W); ok('0/1 ' + best, k.best === best && k.took.join('') === took); k.T.forEach(r => row(9, r)); }
{ let left = 7, v = 0; it([1, 4, 5, 7], [1, 3, 4, 5], 'I').sort(A.byRatio).forEach(x => { if (x.w <= left) { left -= x.w; v += x.v; } }); ok('greedy that skips items gives 8', v === 8); }
row(9, ['dp[a]', ...A.coins([1, 3, 4], 10)]); row(9, ['dp[a]', ...A.coins([1, 5, 6, 9], 11)]); ok('greedy coins', A.greedyCoins([1, 3, 4], 10).length === 4 && A.greedyCoins([1, 5, 6, 9], 11).length === 3 && A.greedyCoins([1, 5, 10], 18).length === A.coins([1, 5, 10], 18)[18]);
{ const cs = [1, 5, 6, 9], dp = [0], cho = ['—']; for (let a = 1; a <= 11; a++) { dp[a] = Infinity; for (const c of cs) if (c <= a && dp[a - c] + 1 < dp[a]) { dp[a] = dp[a - c] + 1; cho[a] = c; } } row(9, ['choice[a]', ...cho]); }
{ const l = A.lcs('ABCBDA', 'BCDBA'); l.L.forEach((r, i) => row(9, ['∅ABCBDA'[i], ...r])); ok('LCS', l.len === 4 && ['BCBA', 'BCDA'].every(s => A.isSub(s, 'ABCBDA') && A.isSub(s, 'BCDBA'))); }
{ const step = (a, r) => { const x = [...a]; A.partition(x, 0, x.length - 1); ok('partition ' + a, x.join() === r.join()); }; step([15, 12, 14, 9, 6], [6, 12, 14, 9, 15]); step([6, 12, 14, 9], [6, 12, 14, 9]); step([12, 14, 9], [9, 12, 14]); step([26, 30, 22, 24], [22, 24, 26, 30]); step([22, 24], [22, 24]); const y = [22, 24]; A.partition(y, 0, 1, { slide: true }); ok('slide partition bug', y.join() === '24,22'); row(9, A.quick([...S])); }
{ const s = A.insertion([18, 12, 24, 26, 6, 15, 9, 30, 22]); ok('shifts', s.reduce((a, x) => a + x.sh, 0) === 16); s.forEach((x, i) => has(9, `${x.a.slice(0, i + 2).join(' ')} | ${x.a.slice(i + 2).join(' ')}`.trim() + (i === 7 ? '' : ' ') + ' '.repeat(i === 7 ? 1 : 0) + x.sh)); }

/* 7. every point of the slides must be explained in the lesson text of its chapter */
const POINTS = {
  1: ['Analysis', 'Design', 'Bubble', 'Merge', 'Time', 'Space', 'RAM', '64', 'Ω', 'Θ', 'Constant', 'Logarithmic', 'Linear', 'Quadratic', 'T5', '6n², 100n'.split(',')[0]],
  2: ['Back substitution', 'tree', 'log(n!)', 'Master', 'O(n·2ⁿ)', '3T(n-1) + 1', '2T(n-2) + 1', 'a > 0', 'Base case'],
  3: ['4T(n/2) + n ', '9T(n/3) + 1', '2T(n/2) + n/log n', '2T(n/2) + n/log² n', 'T(n/2) + n²', '4T(n/2) + n³/log n', '4T(n/2) + n² log n', 'log log n', 'Regularity'],
  4: ['discrete mathematics', 'asynchronous', 'sequential', 'NP Completeness', 'Backtracking', 'Brute Force', 'Greedy', 'Dynamic Programming', 'parallelism', 'stack', 'base case', 'Merge sort', 'Quick sort', 'Binary search', 'Karatsuba', 'Closest pair', 'Strassen', 'Pair', 'tempPair', 'MAX1'],
  5: ['MatrixMultiply', '8T(n/2) + n²', 'stack', '7T(n/2) + n²', 'findClosest', 'stripClose', 'strip', 'getSize', 'z2', '3T(n/2) + n', '√10', '√8', '√34', 'O(n²)', '1.58'],
  6: ['locally optimal', 'globally optimal', 'optimization problems', 'Candidate', 'Feasible', 'Airplane', 'FindAllSolution', 'تثبت', 'Fractional', '0/1', 'KnapsackPackage', 'compareTo', 'stopProc', 'Dijkstra', 'Prim', 'Optimal merge pattern'],
  7: ['Deadline', '[r-1, r]', 'JobSequence', 'Math.min(n', 'GetProfit', '01000001', '01000101', 'Fixed length', 'Variable length', 'min heap', 'extract_min', '160', '115', '97', 'printCode', 'poll'],
  8: ['Overlapping', 'Optimal substructure', 'Principle of Optimality', 'Memoization', 'Tabulation', '-1', 'O(2ⁿ)', 'Optimal Binary Search Tree', 'Travelling', 'Multistage', 'Floyd', 'Bellman', '24', '414', '158', 'bottom-up'],
  9: ['brute force', '2ⁿ', 'C[i-1][w-wi] + Pi', 'pivot', 'Partition', 'Insertion', 'key', 'traceback', 'MinCoins', 'LCSLength', 'Knapsack01'],
  b: ['sumDigits', 'power', 'jagged', 'static', 'super', 'Encapsulation', 'getCount', 'printData']
};
for (const [c, l] of Object.entries(POINTS)) l.forEach(p => { count++; if (!plain[c].toLowerCase().includes(p.toLowerCase())) bad.push(`chapter ${c}: "${p}" is not in the lesson`); });
console.log(`${eqs} written equalities evaluated, ${count} table, trace and coverage checks.`);
if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1; } else console.log('Lessons OK.');
