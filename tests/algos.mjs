// Independent implementations of everything the course asks you to trace.
export const fib = n => n < 2 ? n : fib(n - 1) + fib(n - 2);
export function fibCalls(n) { const c = {}; const f = k => { c[k] = (c[k] || 0) + 1; if (k > 1) { f(k - 2); f(k - 1); } }; f(n); return { total: Object.values(c).reduce((a, b) => a + b), by: c }; }
export function fibMemoCalls(n) { let c = 0; const m = {}; const f = k => { c++; if (k < 2) return k; return m[k] ?? (m[k] = f(k - 1) + f(k - 2)); }; f(n); return c; }
export function minmax(a) {
  const log = []; let cmp = 0, base2 = 0, comb = 0;
  const f = (l, h) => {
    let r;
    if (l === h) r = [a[l], a[l]];
    else if (h - l === 1) { cmp++; base2++; r = a[l] < a[h] ? [a[l], a[h]] : [a[h], a[l]]; }
    else { const m = (l + h) >> 1, x = f(l, m), y = f(m + 1, h); cmp += 2; comb++; r = [Math.min(x[0], y[0]), Math.max(x[1], y[1])]; }
    log.push({ l, h, r }); return r;
  };
  const r = f(0, a.length - 1); return { min: r[0], max: r[1], cmp, calls: log.length, log, base2, comb, at: (l, h) => log.find(x => x.l === l && x.h === h)?.r };
}
export const matmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
export function strassen([[a, b], [c, d]], [[e, f], [g, h]]) {
  const P = (a + d) * (e + h), Q = e * (c + d), R = a * (f - h), S = d * (g - e), T = h * (a + b), U = (c - a) * (e + f), V = (g + h) * (b - d);
  return { P, Q, R, S, T, U, V, C: [[P + S - T + V, R + T], [Q + S, P + R - Q + U]] };
}
export function karatsuba(x, y, n) { const p = 10 ** (n / 2), A = Math.floor(x / p), B = x % p, C = Math.floor(y / p), D = y % p; const C0 = A * C, C2 = B * D, mid = (A + B) * (C + D), C1 = mid - C0 - C2; return { A, B, C, D, C0, C1, C2, mid, value: C0 * 10 ** n + C1 * p + C2 }; }
export function closest(pts) { let best = [Infinity]; pts.forEach((p, i) => pts.slice(i + 1).forEach(q => { const d2 = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d2 < best[0]) best = [d2, p, q]; })); return best; }
// items: {id, v, w}; order: compare function
export function greedyKnap(items, W, order, whole = false) {
  let left = W, total = 0; const took = [];
  for (const it of [...items].sort(order)) {
    if (it.w <= left) { left -= it.w; total += it.v; took.push([it.id, 1]); }
    else if (!whole) { if (left > 0) { took.push([it.id, left / it.w]); total += it.v * left / it.w; left = 0; } break; }
  }
  return { total, took };
}
export const byRatio = (a, b) => b.v / b.w - a.v / a.w, byValue = (a, b) => b.v - a.v, byWeight = (a, b) => a.w - b.w;
export function knap01(items, W) {
  const T = [Array(W + 1).fill(0)];
  items.forEach((it, i) => { T.push(T[i].map((up, c) => it.w > c ? up : Math.max(up, T[i][c - it.w] + it.v))); });
  let c = W; const took = []; for (let i = items.length; i > 0; i--) if (T[i][c] !== T[i - 1][c]) { took.unshift(items[i - 1].id); c -= items[i - 1].w; }
  let brute = 0; for (let m = 0; m < 1 << items.length; m++) { let w = 0, v = 0; items.forEach((it, i) => { if (m >> i & 1) { w += it.w; v += it.v; } }); if (w <= W) brute = Math.max(brute, v); }
  if (brute !== T.at(-1)[W]) throw Error('knapsack table disagrees with brute force');
  return { T, best: T.at(-1)[W], took };
}
export function jobs(list, { order = (a, b) => b.p - a.p, first = false } = {}) {
  const max = Math.max(...list.map(j => j.d)), slot = Array(max + 1).fill(null), rejected = [], picked = []; let checks = 0;
  for (const j of [...list].sort(order)) {
    const seq = Array.from({ length: j.d }, (_, i) => first ? i + 1 : j.d - i); let ok = false;
    for (const t of seq) { checks++; if (!slot[t]) { slot[t] = j; ok = true; break; } }
    (ok ? picked : rejected).push(j.id);
  }
  return { slots: slot.slice(1).map(j => j?.id ?? '-'), profit: slot.reduce((s, j) => s + (j?.p || 0), 0), rejected, picked, checks };
}
export const feasible = (list, ids) => ids.map(i => list.find(j => j.id === i).d).sort((a, b) => a - b).every((d, i) => d >= i + 1);
export function bestJobs(list) { let b = 0; for (let m = 0; m < 1 << list.length; m++) { const s = list.filter((_, i) => m >> i & 1); if (feasible(list, s.map(j => j.id))) b = Math.max(b, s.reduce((a, j) => a + j.p, 0)); } return b; }
export function huffman(freq) {
  let seq = 0; const q = Object.entries(freq).map(([c, f]) => ({ c, f, s: seq++ })), merges = [];
  const pop = () => { q.sort((a, b) => a.f - b.f || a.s - b.s); return q.shift(); };
  while (q.length > 1) { const x = pop(), y = pop(); merges.push([x.f, y.f, x.f + y.f, x.c, y.c]); q.push({ l: x, r: y, f: x.f + y.f, s: seq++ }); }
  const code = {}; const walk = (n, p) => n.l ? (walk(n.l, p + '0'), walk(n.r, p + '1')) : (code[n.c] = p); walk(q[0], '');
  const bits = Object.entries(freq).reduce((s, [c, f]) => s + f * code[c].length, 0);
  return { code, merges, bits, table: Object.values(code).reduce((s, c) => s + 8 + c.length, 0) };
}
export const encode = (w, code) => [...w].map(c => code[c]).join('');
export function decode(b, code) { const inv = Object.fromEntries(Object.entries(code).map(([c, s]) => [s, c])); let o = '', cur = ''; for (const x of b) { cur += x; if (inv[cur]) { o += inv[cur]; cur = ''; } } if (cur) throw Error('leftover bits'); return o; }
export function chain(d) {
  const n = d.length - 1, C = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0)), S = C.map(r => [...r]);
  for (let len = 2; len <= n; len++) for (let i = 1; i + len - 1 <= n; i++) { const j = i + len - 1; C[i][j] = Infinity; for (let k = i; k < j; k++) { const c = C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j]; if (c < C[i][j]) { C[i][j] = c; S[i][j] = k; } } }
  const par = (i, j) => i === j ? 'A' + i : `(${par(i, S[i][j])}${par(S[i][j] + 1, j)})`;
  return { C, S, best: C[1][n], par: par(1, n), k: (i, j, k) => C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j] };
}
// cost of a fixed parenthesisation given as nested arrays of matrix numbers
export function costOf(t, d) { if (!Array.isArray(t)) return { r: d[t - 1], c: d[t], cost: 0 }; const a = costOf(t[0], d), b = costOf(t[1], d); if (a.c !== b.r) throw Error('shape'); return { r: a.r, c: b.c, cost: a.cost + b.cost + a.r * a.c * b.c }; }
export function coins(cs, A) { const dp = [0]; for (let a = 1; a <= A; a++) dp[a] = 1 + Math.min(...cs.filter(c => c <= a).map(c => dp[a - c])); return dp; }
export function greedyCoins(cs, A) { const out = []; for (const c of [...cs].sort((a, b) => b - a)) while (A >= c) { out.push(c); A -= c; } return out; }
export function lcs(X, Y) {
  const L = [Array(Y.length + 1).fill(0)]; for (let i = 1; i <= X.length; i++) { L.push([0]); for (let j = 1; j <= Y.length; j++) L[i][j] = X[i - 1] === Y[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]); }
  return { L, len: L.at(-1).at(-1) };
}
export const isSub = (s, X) => { let i = 0; for (const c of X) if (c === s[i]) i++; return i === s.length; };
export function partition(a, s, e, { slide = false } = {}) {
  const p = a[s], swaps = []; let lo = s + 1, hi = e; const go = () => slide ? hi > lo : hi >= lo;
  const sw = (i, j) => { swaps.push([a[i], a[j]]); [a[i], a[j]] = [a[j], a[i]]; };
  while (go()) { while (lo <= e && a[lo] < p) lo++; while (a[hi] > p) hi--; if (go()) { sw(lo, hi); lo++; hi--; } }
  sw(s, hi); return { loc: hi, swaps };
}
export function quick(a, opt, s = 0, e = a.length - 1) { if (e > s) { const { loc } = partition(a, s, e, opt); quick(a, opt, s, loc - 1); quick(a, opt, loc + 1, e); } return a; }
export function insertion(a, { last = a.length - 1 } = {}) { const steps = []; for (let i = 1; i <= last; i++) { const key = a[i]; let j = i - 1, sh = 0; while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; sh++; } a[j + 1] = key; steps.push({ key, sh, a: [...a] }); } return steps; }
