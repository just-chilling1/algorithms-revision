// Picks the growth rate that fits measured data. Everything is in natural-log space, so n can be astronomically large.
const l = Math.log, l2 = L => L / Math.LN2;            // L = ln n ; l2(L) = log2 n
const lgfact = n => n * l(n) - n + 0.5 * l(2 * Math.PI * n);
export const G = {
  '1': L => 0, 'log log n': L => l(l2(L) > 1 ? Math.log2(l2(L)) : 1e-9), 'log n': L => l(l2(L)), '2 log n': L => l(2 * l2(L)), 'log² n': L => 2 * l(l2(L)),
  '√n': L => L / 2, '√n log n': L => L / 2 + l(l2(L)), 'n': L => L, 'n/2': L => L - l(2), '2n': L => L + l(2), '3n': L => L + l(3), '5n': L => L + l(5), '1/n': L => -L,
  'n + log n': L => L, 'n log log n': L => L + G['log log n'](L), 'n log n': L => L + l(l2(L)), 'n log² n': L => L + 2 * l(l2(L)), 'n / log n': L => L - l(l2(L)), 'n√n': L => 1.5 * L,
  'n²': L => 2 * L, 'n² log n': L => 2 * L + l(l2(L)), 'n² log² n': L => 2 * L + 2 * l(l2(L)),
  'n³': L => 3 * L, 'n³ log n': L => 3 * L + l(l2(L)), 'n³ log² n': L => 3 * L + 2 * l(l2(L)), 'n³ log³ n': L => 3 * L + 3 * l(l2(L)), 'n³ log log n': L => 3 * L + G['log log n'](L),
  'n⁴': L => 4 * L, 'n⁵': L => 5 * L, 'n⁶': L => 6 * L, 'n⁹': L => 9 * L,
  'n^{log₂ 7}': L => L * Math.log2(7), 'n^{log₃ 5}': L => L * l(5) / l(3), 'n^{log₅ 3}': L => L * l(3) / l(5), 'n^{log₂ 3}': L => L * Math.log2(3), 'n^{log₃ 2}': L => L * l(2) / l(3), 'n^{log₃ 4}': L => L * l(4) / l(3), 'n^{log₄ 3}': L => L * l(3) / l(4), 'n^{2.807}': L => L * Math.log2(7), 'n^{1.58}': L => L * Math.log2(3)
};
const ex = (base, div = 1) => L => Math.exp(L) / div * l(base);
Object.assign(G, { '2ⁿ': ex(2), '3ⁿ': ex(3), '4ⁿ': ex(4), '5ⁿ': ex(5), '16ⁿ': ex(16), 'φⁿ': ex((1 + Math.sqrt(5)) / 2), '2^{n/2}': ex(2, 2), '3^{n/2}': ex(3, 2), '2^{n/3}': ex(2, 3) });
for (const [k, p] of [['n·', 1], ['n²·', 2]]) for (const e of ['2ⁿ', '3ⁿ', '5ⁿ', '2^{n/2}', '2^{n/3}', '3^{n/3}']) G[k + e] = L => p * L + (G[e] || ex(3, 3))(L);
G['3ⁿ·log n'] = L => G['3ⁿ'](L) + l(l2(L));
export const inner = s => { const m = s.replace(/\$/g, '').trim().match(/^[ΘO]\((.*)\)$/); return m && m[1]; };
// samples: [[ln n, ln T], ...] from small to large. Returns [bestOption, drift, secondDrift]
export function fit(samples, options) {
  const [a, b] = [samples[0], samples.at(-1)];
  const r = options.map(o => { const g = G[inner(o)]; if (!g) throw Error('no growth function for ' + o); return [o, Math.abs((b[1] - g(b[0])) - (a[1] - g(a[0])))]; }).sort((x, y) => x[1] - y[1]);
  return [r[0][0], r[0][1], r[1][1]];
}
const add = (x, y) => { const m = Math.max(x, y), k = Math.min(x, y); return k === -Infinity ? m : m + Math.log1p(Math.exp(k - m)); };
// T(n) = a T(n-b) + f(n);  lf(n) = ln f(n)
export function decreasing(a, b, lf, { from = b, base = 0, at = [2000, 16000] } = {}) { const T = Array(from).fill(base), N = at.at(-1); for (let n = from; n <= N; n++) T[n] = add(l(a) + T[n - b], lf(n)); return at.map(n => [l(n), T[n]]); }
// T(n) = a T(n/b) + n^k (log2 n)^p at n = b^m
export function dividing(a, b, k, p, { at = [2000, 2000000] } = {}) { let t = 0; const out = []; for (let m = 1; m <= at.at(-1); m++) { const L = m * l(b); t = add(l(a) + t, k * L + p * l(l2(L))); if (at.includes(m)) out.push([L, t]); } return out; }
export { add };
