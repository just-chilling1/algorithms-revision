/* ---------- Arabic + English in one line ----------
   The browser guesses the order of numbers, brackets and signs that sit between Arabic and English, and often guesses wrong.
   bidiRuns finds every English phrase or formula in a line; fixBidi puts each one in its own left-to-right box.
   In the text given to bidiRuns, \uE000 stands for a formula that is already boxed. */
const AR = '\\u0600-\\u06FF', LBL_AR = /(?:شابتر|شيت|محاضر[ةه]|سؤال|س|مثال|رقم|خطو[ةه]|صف|عمود|لف[ةه]|سع[ةه]|وزن|مستوى)\s*$/, LBL_EN = /(?:^|[^A-Za-z])(?:case|object|level|lec|lecture|slot|index|step|approach|solution|part|row|col|column|node|job|item|example|sheet|chapter|option|loop at)$/i;
function bidiRuns(s) {
  const out = [];
  if (!new RegExp(`[${AR}\\uE001]`).test(s)) { const t = s.trim(); return /[A-Za-z]/.test(t) ? [[s.indexOf(t), s.indexOf(t) + t.length]] : []; } // no Arabic at all: one piece
  for (const m of s.matchAll(new RegExp(`[^${AR}\\uE001]+`, 'g'))) {
    let at = m.index;
    for (const part of m[0].split(/([:;.!?](?=\s|$)|[|"“”«»…\n]|\s[—–·]\s)/)) {
      let a = at, b = at += part.length;
      const cut = [[a, b]];
      { const open = []; for (let i = a; i < b; i++) { if ('([{'.includes(s[i])) open.push(i); else if (')]}'.includes(s[i])) { if (open.length) open.pop(); else { cut.at(-1)[1] = i; cut.push([i + 1, b]); } } } for (const i of open) { const r = cut.find(c => c[0] <= i && i < c[1]); if (r) { cut.push([i + 1, r[1]]); r[1] = i; } } }
      for (let [x, y] of cut) {
        while (x < y && !/[A-Za-z0-9\uE000(\[{√½¼φΘΩ∅∞#]/.test(s[x]) && !(/[−-]/.test(s[x]) && /[A-Za-z0-9]/.test(s[x + 1] || ''))) x++;
        while (y > x && !/[A-Za-z0-9\uE000)\]}%½¼⁰¹²³⁴-⁹ⁿᵏₐ-ₜ₀-₉∅∞+]/.test(s[y - 1])) y--;
        while (y > x && s[y - 1] === '+' && /\s/.test(s[y - 2] || '')) { y--; while (/\s/.test(s[y - 1])) y--; }
        let t = s.slice(x, y);
        const lead = t.match(/^\d[\d.,]*\s+(?=[A-Za-z\uE000])/); if (lead && LBL_AR.test(s.slice(0, x))) x += lead[0].length;
        t = s.slice(x, y); const tail = t.match(/\s+(?:\d[\d.,]*|\uE000)$/);
        if (tail && new RegExp(`^\\s*[${AR}]`).test(s.slice(y)) && /[A-Za-z)\uE000]$/.test(t.slice(0, tail.index)) && !LBL_EN.test(t.slice(0, tail.index))) y -= tail[0].length;
        t = s.slice(x, y);
        if (/[A-Za-z]/.test(t) || (t.includes('\uE000') && t.length > 1) || /[\d)]\s*[=+×·<>≤≥≈→÷−*\/-]\s*[\d(−]/.test(t) || /^[−-]\d/.test(t) || /^[[({].*,.*[\])}]$/.test(t)) out.push([x, y]);
      }
    }
  }
  return out.sort((p, q) => p[0] - q[0]);
}
function fixBidi(root) {
  if (root.nodeType !== 1 || root.closest('svg,pre,bdi,.m,script,style,canvas')) return;
  root.querySelectorAll('table').forEach(t => { // a table of Arabic text reads from the right; tables of numbers stay as they are
    const cells = [...t.querySelectorAll('th,td')].filter(c => c.textContent.trim()), ar = cells.filter(c => isAr(c.textContent));
    cells.forEach(c => { c.dir = ar.includes(c) ? 'rtl' : 'ltr'; }); if (ar.length > cells.length / 2) t.dir = 'rtl';
  });
  const walk = el => {
    if (/^(svg|PRE|BDI|SCRIPT|STYLE|CANVAS|SELECT)$/.test(el.tagName) || el.classList.contains('m') || (el.dir === 'ltr' && !el.querySelector('td,th'))) return;
    const kids = [...el.childNodes]; let s = ''; const map = [];
    kids.forEach(k => {
      if (k.nodeType === 3) { for (let i = 0; i < k.data.length; i++) map.push([k, i]); s += k.data; }
      else if (k.nodeType === 1) { const en = k.matches('.m') || (k.matches('b,i,em,code,sub,sup') && !isAr(k.textContent) && /\S/.test(k.textContent)); map.push([k, -1]); s += en ? '\uE000' : '\uE001'; }
    });
    const touch = i => i > 0 && /[\u0621-\u063F\u0641-\u064A]/.test(s[i - 1]);
    map.forEach(([k, i], p) => { if (i < 0 && k.classList.contains('m') && touch(p)) k.classList.add('j'); });
    if (kids.some(k => k.nodeType === 3 && /[A-Za-z0-9]/.test(k.data))) for (const [a, b] of bidiRuns(s).reverse()) { // from the end, so earlier positions stay valid
      const r = document.createRange(), [p, i] = map[a], [q, j] = map[b - 1];
      if (i < 0) r.setStartBefore(p); else r.setStart(p, i);
      if (j < 0) r.setEndAfter(q); else r.setEnd(q, j + 1);
      const d = document.createElement('bdi'); d.dir = 'ltr'; if (touch(a)) d.className = 'j'; d.append(r.extractContents()); r.insertNode(d);
    }
    kids.forEach(k => { if (k.nodeType === 1 && k.isConnected) walk(k); });
  };
  walk(root);
}
if (typeof document !== 'undefined') {
  const opt = { childList: true, subtree: true }, ob = new MutationObserver(l => { ob.disconnect(); new Set(l.map(x => x.target)).forEach(t => { if (t.isConnected) fixBidi(t); }); ob.observe(document.body, opt); });
  ob.observe(document.body, opt);
}
