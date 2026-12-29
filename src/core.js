/* ---------- content helpers (used by the data files) ---------- */
const CHAPTERS = [], QUESTIONS = [], CARDS = [], CAPSULE = [];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* math: _{..} and ^{..} become sub/sup, everything else is escaped */
const mth = s => esc(s).replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>');
/* text: $...$ is a left-to-right formula inside Arabic */
const fmt = s => String(s).replace(/\$([^$]+)\$/g, (_, m) => `<span class="m" dir="ltr">${mth(m)}</span>`)
  .replace(/(^|[\s>(])0\/1 (?=[A-Za-z])/g, '$1\u200E0/1 ');   // keeps "0/1 Knapsack" in English order inside Arabic
const isAr = s => /[\u0600-\u06FF]/.test(s);
const opt = s => isAr(s) ? fmt(s) : `<span class="m" dir="ltr">${mth(s.replace(/\$/g, ''))}</span>`;
const CODE = s => `<pre class="code" dir="ltr" tabindex="0"><code>${esc(s.replace(/^\n+|\s+$/g, ''))}</code></pre>`;
/* TBL(head, rows, 'r,c r,c') -> left-to-right table with highlighted cells */
const TBL = (head, rows, hl = '') => {
  const h = new Set(hl.split(' '));
  return `<div class="tw" dir="ltr" tabindex="0"><table class="dp">${head ? `<thead><tr>${head.map(c => `<th>${mth(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r, i) => `<tr>${r.map((c, j) => `<td${h.has(i + ',' + j) ? ' class="hl"' : ''}>${isAr(String(c)) ? fmt(c) : mth(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};
/* TREE(['label', child, child]) -> svg; bits=true writes 0/1 on the edges */
const TREE = (node, bits) => {
  const out = [], W = l => Math.max(34, l.length * 8.4 + 16), GAP = 14, LV = 64;
  let depth = 0;
  const lay = (n, d) => {
    depth = Math.max(depth, d);
    const [label, ...kids] = Array.isArray(n) ? n : [n];
    const ks = kids.map(k => lay(k, d + 1)), w = W(label);
    const kw = ks.reduce((a, k) => a + k.w, 0) + GAP * Math.max(0, ks.length - 1);
    return { label, ks, bw: w, kw, w: Math.max(w, kw), d };
  };
  const put = (n, x) => {
    n.cx = x + n.w / 2; n.y = n.d * LV + 6;
    let kx = x + (n.w - n.kw) / 2;
    n.ks.forEach((k, i) => {
      put(k, kx); kx += k.w + GAP;
      const mx = (n.cx + k.cx) / 2, my = (n.y + 30 + k.y) / 2;
      out.unshift(`<line x1="${n.cx}" y1="${n.y + 30}" x2="${k.cx}" y2="${k.y}"/>` + (bits ? `<text class="bit" x="${mx + (i ? 9 : -9)}" y="${my + 4}">${i}</text>` : ''));
    });
    out.push(`<rect x="${n.cx - n.bw / 2}" y="${n.y}" width="${n.bw}" height="30" rx="9"${n.ks.length ? '' : ' class="leaf"'}/><text x="${n.cx}" y="${n.y + 20}">${esc(n.label)}</text>`);
  };
  const r = lay(node, 0); put(r, 6);
  const w = r.w + 12, h = depth * LV + 44;
  return `<div class="tw" dir="ltr" tabindex="0"><svg class="tree" role="img" aria-label="رسم شجرة" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${out.join('')}</svg></div>`;
};
/* question row: [key, topic, difficulty 1-3, kind, source, text, options | true/false, why, trap, code?]
   options[0] is always the right one; the page shuffles them. */
const CHAPTER = c => {
  c.summary = []; c.examples = [];
  c.questions.forEach(([key, topic, diff, kind, src, text, o, why, trap, code]) => {
    const tf = typeof o === 'boolean';
    QUESTIONS.push({ id: `c${c.id}-${key}`, ch: c.id, topic, diff, kind, src, text, tf, options: tf ? ['صح', 'غلط'] : o, correct: tf ? (o ? 0 : 1) : 0, why, trap, code });
  });
  c.cards.forEach(([f, b], i) => CARDS.push({ id: `k${c.id}-${i + 1}`, ch: c.id, f, b }));
  CHAPTERS.push(c);
};
/* boxes used inside the lessons */
const BOX = (k, l, h) => `<div class="box ${k}"><b>${l}</b><div>${h}</div></div>`;
const WHY = h => BOX('why', 'الفكرة ببساطة', h), WARN = h => BOX('warn', 'خد بالك', h), EXAM = h => BOX('exam', 'في الامتحان', h);
/* LEARN(chapter id, [[topic, heading, html, [example, ...]], ...])
   example: { t: title, src, q: question, idea: how to think about it, steps: [...], end: what to take from it } */
const LEARN = (id, secs) => {
  const c = CHAPTERS.find(x => x.id === id);
  secs.forEach(([topic, h, b, ex = []]) => {
    const s = { topic, h, b, ex: [] };
    ex.forEach(x => { x.topic = topic; s.ex.push(c.examples.push(x) - 1); });
    c.summary.push(s);
  });
};
