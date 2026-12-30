// Recomputes the numbers in the quick-method examples.  node tests/quick.test.mjs
import { QUICK, fmt } from './load.mjs';
let bad = 0; const eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log(n, a, b); } };
const cells = h => [...h.matchAll(/<tr>(?:<td[^>]*>[^<]*<\/td>)+<\/tr>/g)].map(r => [...r[0].matchAll(/<td[^>]*>([^<]*)</g)].slice(1).map(c => +c[1])), ex = (c, n) => QUICK[c].find(m => m[0].startsWith(n))[3];
{ const it = [[1, 2], [2, 3], [5, 4], [6, 5]], R = [Array(9).fill(0)]; it.forEach(([p, w], i) => R.push(R[i].map((u, c) => c < w ? u : Math.max(u, p + R[i][c - w])))); eq('knap', cells(ex(9, '0/1')), R.slice(1)); }
{ const X = 'ABCD', Y = 'ACBD', L = [Array(5).fill(0)]; [...X].forEach((x, i) => { L.push([0]); [...Y].forEach((y, j) => L[i + 1].push(x === y ? L[i][j] + 1 : Math.max(L[i][j + 1], L[i + 1][j]))); }); eq('lcs', cells(ex(9, 'LCS')), L.slice(1).map(r => r.slice(1))); }
{ const d = [0]; for (let a = 1; a < 7; a++) d.push(1 + Math.min(...[1, 3, 4].filter(c => c <= a).map(c => d[a - c]))); eq('coin', ex(9, 'Coin').includes(d.join(', ')), true); }
{ const a = [18, 12, 24, 26, 6, 15, 9, 30, 22, 14]; let l = 1, h = 9; while (h >= l) { while (l <= 9 && a[l] < 18) l++; while (a[h] > 18) h--; if (h >= l) { [a[l], a[h]] = [a[h], a[l]]; l++; h--; } } [a[0], a[h]] = [a[h], a[0]]; eq('quick', ex(9, 'Quick').includes(a.join(', ')), true); }
{ const [a, b, c, d, e, f, g, h] = [1, 2, 3, 4, 5, 6, 7, 8], P = (a + d) * (e + h), Q = e * (c + d), R = a * (f - h), S = d * (g - e), T = h * (a + b), U = (c - a) * (e + f), V = (g + h) * (b - d); eq('strassen', [P, Q, R, S, T, U, V, P + S - T + V, R + T, Q + S, P + R - Q + U], [65, 35, -2, 8, 24, 22, -30, 19, 22, 43, 50]); }
eq('karatsuba', [5432 * 1678, 86 * 94 - 864 - 2496], [9114896, 4724]); eq('huffman', [9 + 10 + 12 + 8 + 6, 40 + 3 + 2 + 2 + 2 + 3], [45, 52]);
{ const d = [5, 4, 6, 2, 7], c = (i, j) => i === j ? 0 : Math.min(...Array.from({ length: j - i }, (_, k) => c(i, i + k) + c(i + k + 1, j) + d[i - 1] * d[i + k] * d[j])); eq('chain', [c(1, 3), c(2, 4), c(1, 4)], [88, 104, 158]); }
{ let n = 0; for (const c in QUICK) for (const m of QUICK[c]) { n++; eq('shape ' + m[0], m.length, 5); if (/\$/.test(fmt(m.flat().join(' ')))) { bad++; console.log('open $', m[0]); } } console.log(bad ? 'Quick FAILED' : `Quick methods OK (${n}).`); }
process.exitCode = bad ? 1 : 0;
