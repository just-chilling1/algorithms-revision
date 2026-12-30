/* ---------- state ---------- */
const KEY = 'algo-revision-v1';
const fresh = () => ({ xp: 0, theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', sound: true, mastered: {}, answered: {}, mistakes: {}, fixed: 0, high: 0, bestFull: 0, badges: {}, history: [] });
let S = fresh();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* storage blocked: run without saving */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
const QMAP = new Map(QUESTIONS.map(q => [q.id, q]));
const MAIN = CHAPTERS.filter(c => c.id !== 'b');
const chOf = id => CHAPTERS.find(c => String(c.id) === String(id));
const chName = c => c.id === 'b' ? 'بونص' : 'شابتر ' + c.id;
const $ = s => document.querySelector(s);
const LET = ['أ', 'ب', 'ج', 'د', 'هـ'], DIFF = { 1: 'سهل', 2: 'متوسط', 3: 'صعب' };
const KIND = { concept: 'مفاهيم', code: 'كود ← complexity', solve: 'حل مسألة', trace: 'تتبع خطوات', error: 'اكتشف الغلط' };
const LEVELS = [[0, 'مبتدئ'], [600, 'فاهم'], [1800, 'شاطر'], [3600, 'محترف'], [6000, 'أسطورة']];
const level = () => LEVELS.filter(l => S.xp >= l[0]).length;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* option order: shuffled once per visit, so a card does not jump when it redraws */
const orders = {};
const order = q => orders[q.id] || (orders[q.id] = q.tf ? [0, 1] : shuffle(q.options.map((_, i) => i)));
const BADGES = [
  ['start', '🚀', 'البداية', '5 إجابات صح', () => Object.values(S.answered).filter(a => a.ok).length >= 5],
  ['cards', '🃏', 'حافظ الكروت', 'اتقن 15 كارت', () => Object.keys(S.mastered).length >= 15],
  ['t90', '🎯', 'دقة عالية', '90% أو أكتر في اختبار', () => S.high >= 1],
  ['t903', '🔥', 'ثابت على المستوى', '90% أو أكتر في 3 اختبارات', () => S.high >= 3],
  ['fix', '🛠️', 'مصلّح الأخطاء', 'صلّح غلطة من البنك', () => S.fixed >= 1],
  ['full', '👑', 'جاهز للفاينال', '85% أو أكتر في الامتحان الكامل', () => S.bestFull >= 85]
];

/* ---------- effects ---------- */
let actx;
function beep(kind) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ok: [660, 880], bad: [220, 170], flip: [520], win: [523, 659, 784, 1046] }[kind];
    seq.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .1;
      o.frequency.value = f; o.type = kind === 'bad' ? 'triangle' : 'sine';
      g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .17);
    });
  } catch (e) { /* no audio */ }
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = $('#confetti'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const P = Array.from({ length: 120 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * 200, v: 3 + Math.random() * 4, s: 5 + Math.random() * 6, h: Math.random() * 360, d: Math.random() * 6 }));
  let n = 0;
  (function f() {
    x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.y += p.v; p.d += .05; x.fillStyle = `hsl(${p.h} 80% 58%)`; x.fillRect(p.x + Math.sin(p.d) * 18, p.y, p.s, p.s * .6); });
    if (++n < 170) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height);
  })();
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; $('#toasts').append(d); setTimeout(() => d.remove(), 3200); }
let modalYes = null, modalBack = null;
function ask(title, body, yes, fn, danger) {
  modalYes = fn; modalBack = document.activeElement;
  $('#modal').innerHTML = `<div class="card stack" role="alertdialog" aria-modal="true" aria-labelledby="mt" aria-describedby="mb"><h3 id="mt">${title}</h3><p id="mb" class="mut" style="margin:0">${body}</p><div class="row"><button class="btn ${danger ? 'd' : 'p'}" data-act="yes">${yes}</button><button class="btn" data-act="no">إلغاء</button></div></div>`;
  $('#modal').hidden = false; $('#modal [data-act=no]').focus();
}
function closeModal() { $('#modal').hidden = true; modalYes = null; if (modalBack && modalBack.isConnected) modalBack.focus(); }

/* ---------- progress ---------- */
function addXp(n) { const l = level(); S.xp += n; if (level() > l) { toast('🎉 مستوى جديد: ' + LEVELS[level() - 1][1]); beep('win'); confetti(); } }
function checkBadges() {
  BADGES.forEach(([id, e, name, , ok]) => { if (!S.badges[id] && ok()) { S.badges[id] = 1; toast(`${e} وسام جديد: ${name}`); confetti(); } });
}
function record(q, pick, quiet) {
  const ok = pick === q.correct, prev = S.answered[q.id];
  const firstOk = ok && !(prev && (prev.ok || prev.paid));
  S.answered[q.id] = { ok, pick, paid: ok || !!(prev && (prev.ok || prev.paid)) };
  if (firstOk) addXp(15);
  if (ok && S.mistakes[q.id]) { delete S.mistakes[q.id]; S.fixed++; addXp(20); if (!quiet) toast('🛠️ اتصلحت! +20 XP'); }
  if (!ok) S.mistakes[q.id] = 1;
  if (!quiet) beep(ok ? 'ok' : 'bad');
  checkBadges(); save(); drawNav();
  return ok;
}
const prog = c => {
  const qs = QUESTIONS.filter(q => q.ch === c.id), ks = CARDS.filter(k => k.ch === c.id);
  const ok = qs.filter(q => S.answered[q.id] && S.answered[q.id].ok).length, km = ks.filter(k => S.mastered[k.id]).length;
  return { q: qs.length, ok, k: ks.length, km, pct: Math.round((ok + km) / (qs.length + ks.length) * 100) };
};

/* ---------- shared pieces ---------- */
const ICON = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>',
  on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
  off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/></svg>'
};
const bar = p => `<div class="bar" role="progressbar" aria-label="نسبة التقدم" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;
const mark = (q, i, pos) => q.tf ? (i === 0 ? '✓' : '✕') : LET[pos];
/* one question. o: {pick, reveal, ord, scope, num, retry} */
function qCard(q, o) {
  const done = o.reveal, ok = o.pick === q.correct;
  const opts = o.ord.map((i, pos) => {
    let c = 'o'; if (done) { if (i === q.correct) c += ' right'; else if (i === o.pick) c += ' bad'; } else if (i === o.pick) c += ' sel';
    const st = done ? (i === q.correct ? ' (الإجابة الصح)' : i === o.pick ? ' (اختيارك)' : '') : '';
    return `<button class="${c}" data-act="pick" data-scope="${o.scope}" data-q="${q.id}" data-i="${i}" ${done ? 'disabled' : ''}${!done && o.scope === 'exam' ? ` aria-pressed="${i === o.pick}"` : ''}><i aria-hidden="true">${mark(q, i, pos)}</i><span>${opt(q.options[i])}</span>${st ? `<span class="sm mut" style="margin-inline-start:auto;white-space:nowrap">${st}</span>` : ''}</button>`;
  }).join('');
  const c = chOf(q.ch), none = o.pick == null;
  const exp = !done ? '' : `<div class="exp ${ok ? '' : 'bad'}"><b>${ok ? '✓ إجابة صح' : none ? 'ماجاوبتش السؤال ده' : '✕ إجابة غلط'}</b>${ok || none ? '' : `<p><b>خد بالك:</b> ${fmt(q.trap)}</p>`}<p>${ok ? '' : '<b>الحل:</b> '}${fmt(q.why)}</p>${o.retry ? `<button class="btn s" data-act="retry" data-q="${q.id}" style="margin-top:8px">جرّب تاني</button>` : ''}</div>`;
  return `<article class="card q" id="q-${q.id}"><div class="q-meta">${o.num ? `<span class="chip">${o.num}</span>` : ''}<span class="chip">${q.tf ? 'صح / غلط' : 'اختيار من متعدد'}</span><span class="chip d${q.diff}">${DIFF[q.diff]}</span>${o.scope === 'ch' ? '' : `<span class="chip">${chName(c)}</span>`}<span class="chip">${c.topics[q.topic]}</span><span class="chip src">${q.src}</span></div><div class="q-t">${fmt(q.text)}</div>${q.code ? CODE(q.code) : ''}<div class="opts ${q.tf ? 'tf' : ''}">${opts}</div>${exp}</article>`;
}

/* ---------- views ---------- */
let route = ['home'], F = {}, onlyLeft = false, cardOrder = null, exStep = {}, setup = { mode: 'sim' }, E = null, R = null, rFilter = 'all', tick = null;
const resetF = () => { F = { type: 'all', topic: 'all', diff: 'all', kind: 'all', st: 'all' }; onlyLeft = false; cardOrder = null; exStep = {}; };
resetF();
const V = {};
V.home = () => {
  const qt = QUESTIONS.length, ok = Object.keys(S.answered).filter(id => QMAP.has(id) && S.answered[id].ok).length, km = CARDS.filter(k => S.mastered[k.id]).length, pct = Math.round((ok + km) / (qt + CARDS.length) * 100);
  const last = S.last && chOf(S.last), b = chOf('b'), nx = LEVELS[level()];
  const card = c => { const p = prog(c); return `<button class="card chc" data-go="ch/${c.id}/quick"><span class="top"><span class="no">${chName(c)}</span><span style="font-size:28px" aria-hidden="true">${c.icon}</span></span><h3>${c.title}</h3><p>${c.desc}</p><span class="sm mut">${p.q} سؤال · ${p.k} كارت · ${c.examples.length} مثال · ${p.pct}%</span>${bar(p.pct)}</button>`; };
  return `<div class="stack"><section class="hero"><span class="tag">${MAIN.length} محاضرات · ${MAIN.length} شباتر</span><h1>راجع Algorithms من غير ما تتوه</h1><p>شرح مفصّل لكل نقطة، أمثلة مشروحة خطوة خطوة، كروت، و${qt} سؤال بشرح لكل إجابة. كله من السلايدات والشيتات وبنفس العمق اللي أخدناه.</p><div class="row"><button class="btn p" data-go="ch/${last ? last.id : 1}/quick">${last ? 'كمّل ' + chName(last) : 'ابدأ من شابتر 1'}</button><button class="btn" data-go="exam">ادخل امتحان</button><button class="btn" data-go="capsule">كبسولة ليلة الامتحان</button></div></section>
  <section class="g3 info"><div class="card blue"><b>امتحان 50 سؤال</b><span>35 اختيار من متعدد + 15 صح وغلط، في 75 دقيقة</span></div><div class="card blue"><b>كل الشباتر متوزعة بالتساوي</b><span>وكل مرة بيتسحب امتحان جديد عشوائي</span></div><div class="card blue"><b>غلطاتك بتتجمع لوحدها</b><span>في بنك الأخطاء لحد ما تحلها صح</span></div></section>
  <section class="card"><div class="row sp"><h2 class="h">تقدمك</h2><span class="mut">المستوى ${level()}: ${LEVELS[level() - 1][1]}${nx ? ` · باقي ${nx[0] - S.xp} XP للي بعده` : ''}</span></div><div style="margin-top:12px">${bar(pct)}</div><div class="stats">${[[pct + '%', 'من المادة'], [`${ok}/${qt}`, 'سؤال صح'], [`${km}/${CARDS.length}`, 'كارت متقن'], [Object.keys(S.mistakes).length, 'في بنك الأخطاء'], [S.history.length, 'اختبار خلصته']].map(([a, l]) => `<div class="stat"><b dir="ltr">${a}</b><span>${l}</span></div>`).join('')}</div></section>
  <h2 class="h">الشباتر</h2><section class="g3">${MAIN.map(card).join('')}</section>
  ${b ? `<h2 class="h">بونص: مراجعة Java</h2><p class="mut" style="margin:-14px 0 0">من شيت 1 و2. برّه الشباتر التسعة ومش داخل في الامتحان الكامل.</p><section class="g3">${card(b)}</section>` : ''}
  <h2 class="h">الأوسمة</h2><section class="g3">${BADGES.map(([id, e, n, d]) => `<div class="badge ${S.badges[id] ? '' : 'off'}"><span class="e" aria-hidden="true">${e}</span><div><b>${n}</b><span>${d}${S.badges[id] ? ' · اتفتح' : ''}</span></div></div>`).join('')}</section>
  <div><button class="btn d" data-act="reset">امسح كل تقدمي</button></div></div>`;
};
const TABS = [['quick', 'الطرق بسرعة'], ['summary', 'الشرح'], ['cards', 'الكروت'], ['examples', 'أمثلة محلولة'], ['questions', 'الأسئلة']];
V.ch = (id, tab) => {
  const c = chOf(id) || MAIN[0]; tab = TABS.some(t => t[0] === tab) ? tab : 'quick'; if (tab === 'quick' && !QUICK[c.id]) tab = 'summary';
  const p = prog(c), all = CHAPTERS, ix = all.indexOf(c);
  const step = (d, l) => all[ix + d] ? `<button class="btn" data-go="ch/${all[ix + d].id}/quick">${l}: ${chName(all[ix + d])}</button>` : '<span></span>';
  return `<div class="stack"><section class="ban"><div class="row sp"><span class="sm">${chName(c)} · ${c.src}</span><button class="btn s" data-act="chtest" data-ch="${c.id}">اختبر نفسك في ${c.id === 'b' ? 'البونص' : 'الشابتر'}</button></div><h1>${c.title}</h1><p>${c.desc}</p><p class="sm">${p.ok} من ${p.q} سؤال · ${p.km} من ${p.k} كارت</p></section>
  <div class="tabs" role="tablist" aria-label="أقسام الشابتر">${TABS.filter(([k]) => k !== 'quick' || QUICK[c.id]).map(([k, l]) => `<button class="tab" role="tab" id="tab-${k}" aria-controls="panel" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}" data-go="ch/${c.id}/${k}">${l}</button>`).join('')}</div>
  <div role="tabpanel" id="panel" aria-labelledby="tab-${tab}" class="stack">${T[tab](c)}</div><div class="row sp">${step(-1, 'السابق')}${step(1, 'التالي')}</div></div>`;
};
const exSteps = st => st.map((s, j) => `<div class="step"><b>${j + 1}</b><div>${fmt(s)}</div></div>`).join('');
const exFull = x => `<details class="exd" open><summary><span class="ex-tag">مثال</span><span class="ex-t">${fmt(x.t)}</span><span class="chip src">${x.src}</span></summary><div class="exd-b"><div>${fmt(x.q)}</div>${fmt(BOX('why', 'بنفكر إزاي؟', x.idea))}${exSteps(x.steps)}${fmt(BOX('exam', 'اللي تطلع بيه', x.end))}</div></details>`;
const T = {
  quick: c => { const q = QUICK[c.id];
    return `<nav class="card toc" id="toc" aria-label="الطرق"><h2 class="h">كل الطرق بسرعة</h2><p class="mut">كل طريقة في كام خطوة ومثال صغير. عايز تفاصيل أكتر؟ افتح "الشرح".</p><div class="pills">${q.map((m, i) => `<button class="tl" data-act="toc" data-to="m-${i}">${fmt(m[0])}</button>`).join('')}</div></nav>`
      + q.map(([n, w, st, ex, t], i) => `<section class="card sum" id="m-${i}"><h3>${fmt(n)}</h3><p>${fmt(w)}</p><ol>${st.map(x => `<li>${fmt(x)}</li>`).join('')}</ol>${fmt(BOX('why', 'مثال سريع', ex))}${t ? `<p><b>الوقت:</b> ${fmt(t)}</p>` : ''}<button class="tl up" data-act="toc" data-to="toc">↑ كل الطرق</button></section>`).join(''); },
  summary: c => {
    const has = c.notes && c.notes.length;
    const toc = Object.entries(c.topics).map(([k, l]) => { const ss = c.summary.map((s, i) => [s, i]).filter(([s]) => s.topic === k); return ss.length ? `<li><b>${l}</b><div class="pills">${ss.map(([s, i]) => `<button class="tl" data-act="toc" data-to="sec-${i}">${fmt(s.h)}</button>`).join('')}</div></li>` : ''; }).join('');
    const list = (id, cls, h, xs) => `<section class="tricks ${cls}" id="${id}"><h3>${h}</h3><ul>${xs.map(t => `<li>${fmt(t)}</li>`).join('')}</ul></section>`;
    return `<nav class="card toc" id="toc" aria-label="محتويات الشابتر"><h2 class="h">هتذاكر إيه هنا؟</h2><p class="mut">${c.summary.length} جزء شرح و${c.examples.length} مثال مشروح. ذاكر بالترتيب، أو دوس على الجزء اللي محتاجه.</p><ul>${toc}</ul><div class="row"><button class="btn s p" data-act="toc" data-to="tricks">خلاصة الشابتر</button>${has ? '<button class="btn s" data-act="toc" data-to="notes">تصحيح السلايدات</button>' : ''}<button class="btn s" data-act="exall" aria-pressed="false">اقفل حلول الأمثلة</button></div></nav>`
      + c.summary.map((s, i) => `${i && c.summary[i - 1].topic === s.topic ? '' : `<h2 class="h topic">${c.topics[s.topic]}</h2>`}<section class="card sum" id="sec-${i}"><h3>${fmt(s.h)}</h3>${fmt(s.b)}${s.ex.map(n => exFull(c.examples[n])).join('')}<button class="tl up" data-act="toc" data-to="toc">↑ المحتويات</button></section>`).join('')
      + list('tricks', '', 'خلاصة الشابتر: اللي لازم تفتكره', c.tricks) + (has ? list('notes', 'note', 'تصحيح على السلايدات والنوتس', c.notes) : '');
  },
  cards: c => {
    let ks = CARDS.filter(k => k.ch === c.id); if (cardOrder) ks = cardOrder.map(id => ks.find(k => k.id === id));
    const n = ks.length, left = ks.filter(k => !S.mastered[k.id]).length; if (onlyLeft) ks = ks.filter(k => !S.mastered[k.id]);
    return `<div class="row sp"><span class="mut">اتقنت ${n - left} من ${n}. دوس على الكارت عشان تقلبه.</span><span class="row"><button class="pf" data-act="left" aria-pressed="${onlyLeft}">اللي لسه بس (${left})</button><button class="btn s" data-act="mix" data-ch="${c.id}">لخبط الترتيب</button></span></div>${ks.length ? `<div class="fcs">${ks.map(k => `<div class="fc ${S.mastered[k.id] ? 'ok' : ''}" data-k="${k.id}"><button class="fc-in" data-act="flip" aria-expanded="false"><span class="face f"><div>${fmt(k.f)}</div></span><span class="face b" aria-hidden="true"><div>${fmt(k.b)}</div></span></button><button class="btn s" data-act="master" data-k="${k.id}" aria-pressed="${!!S.mastered[k.id]}">${S.mastered[k.id] ? '✓ متقن' : 'اتقنته'}</button></div>`).join('')}</div>` : `<div class="card empty"><div class="e">🎉</div><h3>خلصت كل كروت الشابتر</h3></div>`}`;
  },
  examples: c => {
    const ks = Object.entries(c.topics).filter(([k]) => c.examples.some(x => x.topic === k)), t = F.ex || 'all';
    const pf = (v, l, n) => `<button class="pf" data-act="flt" data-k="ex" data-v="${v}" aria-pressed="${t === v}">${l} (${n})</button>`;
    return `<section class="card flt"><p class="mut" style="margin:0">نفس أمثلة الشرح، بس الحل مقفول: حاول الأول، وبعدين افتح خطوة خطوة.</p><div class="pills" role="group" aria-label="الموضوع">${pf('all', 'الكل', c.examples.length)}${ks.map(([k, l]) => pf(k, l, c.examples.filter(x => x.topic === k).length)).join('')}</div></section>` + c.examples.map((x, i) => {
      if (t !== 'all' && x.topic !== t) return '';
      const n = exStep[i] || 0, all = x.steps.length;
      return `<article class="card ex" id="ex-${i}"><div class="ex-h"><h3>${fmt(x.t)}</h3><span class="chip src">${x.src}</span></div><div style="margin:10px 0">${fmt(x.q)}</div>${n ? fmt(BOX('why', 'بنفكر إزاي؟', x.idea)) : ''}${exSteps(x.steps.slice(0, n))}${n >= all ? fmt(BOX('exam', 'اللي تطلع بيه', x.end)) : ''}<div class="row" style="margin-top:12px">${n < all ? `<button class="btn s p" data-act="step" data-x="${i}">${n ? 'الخطوة اللي بعدها' : 'ابدأ الحل'} (${n}/${all})</button><button class="btn s" data-act="stepall" data-x="${i}">وريني الحل كله</button>` : `<button class="btn s" data-act="step0" data-x="${i}">اقفل الحل وحاول لوحدك</button>`}</div></article>`;
    }).join('');
  },
  questions: c => {
    const base = QUESTIONS.filter(q => q.ch === c.id), list = base.filter(q => {
      const a = S.answered[q.id];
      return (F.type === 'all' || (F.type === 'tf') === q.tf) && (F.topic === 'all' || q.topic === F.topic) && (F.diff === 'all' || q.diff === +F.diff) && (F.kind === 'all' || q.kind === F.kind) && (F.st === 'all' || (F.st === 'new' ? !a || F.keep === q.id : a && !a.ok || F.keep === q.id));
    });
    const pf = (k, v, l) => `<button class="pf" data-act="flt" data-k="${k}" data-v="${v}" aria-pressed="${String(F[k]) === String(v)}">${l}</button>`;
    const sel = (k, l, o) => `<label class="sel">${l}<select data-f="${k}"><option value="all">الكل</option>${o.map(([v, t]) => `<option value="${v}" ${F[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
    const kinds = Object.entries(KIND).filter(([k]) => base.some(q => q.kind === k));
    return `<section class="card flt"><div class="row"><div class="pills" role="group" aria-label="نوع السؤال">${pf('type', 'all', 'كل الأنواع')}${pf('type', 'mcq', 'اختياري')}${pf('type', 'tf', 'صح / غلط')}</div><div class="pills" role="group" aria-label="الصعوبة">${pf('diff', 'all', 'كل المستويات')}${[1, 2, 3].map(d => pf('diff', d, DIFF[d])).join('')}</div></div><div class="row">${sel('topic', 'الموضوع', Object.entries(c.topics))}${sel('kind', 'نوع التفكير', kinds)}${sel('st', 'الحالة', [['new', 'لسه ماتحلتش'], ['bad', 'غلطت فيها']])}</div><div class="row sp"><span class="mut" role="status">${list.length} من ${base.length} سؤال</span><button class="btn s" data-act="redo" data-ch="${c.id}">ابدأ أسئلة الشابتر من الأول</button></div></section>${list.length ? list.map((q, i) => { const a = S.answered[q.id]; return qCard(q, { pick: a ? a.pick : null, reveal: !!a, ord: order(q), scope: 'ch', num: i + 1, retry: !!a }); }).join('') : '<div class="card empty"><h3>مفيش أسئلة بالفلتر ده</h3><p class="mut">غيّر الفلتر فوق.</p></div>'}`;
  }
};
V.capsule = () => `<div class="stack"><section class="ban"><h1>كبسولة ليلة الامتحان</h1><p>كل القوانين والـ complexities والمقارنات في صفحة واحدة.</p></section>${CAPSULE.map(t => `<section class="card"><h2 class="h" style="font-size:21px;color:var(--pr)">${t.t}</h2><div class="tw" tabindex="0"><table class="cap"><thead><tr>${t.head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(x => `<td>${isAr(x) ? fmt(x) : opt(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`).join('')}</div>`;
let mist = {}; /* answers given on the mistakes page during this visit */
V.mistakes = () => {
  const ids = [...new Set([...Object.keys(S.mistakes), ...Object.keys(mist)])].filter(id => QMAP.has(id)), left = Object.keys(S.mistakes).length;
  return `<div class="stack"><section class="ban"><h1>بنك الأخطاء</h1><p>كل سؤال غلطت فيه بييجي هنا. حلّه صح يخرج وتاخد 20 XP.</p></section>${ids.length ? `<p class="mut" style="margin:0" role="status">باقي ${left} سؤال</p>` + ids.map((id, i) => qCard(QMAP.get(id), { pick: id in mist ? mist[id] : null, reveal: id in mist, ord: order(QMAP.get(id)), scope: 'mis', num: i + 1, retry: id in mist && mist[id] !== QMAP.get(id).correct })).join('') : '<div class="card empty"><div class="e">✨</div><h3>مفيش أخطاء</h3><p class="mut">أي سؤال تغلط فيه هتلاقيه هنا.</p><button class="btn p" data-go="exam">جرّب امتحان</button></div>'}</div>`;
};

/* ---------- exam ---------- */
function drawFull() {
  const pick = (tf, n) => {
    const base = Math.floor(n / MAIN.length), extra = new Set(shuffle(MAIN.map(c => c.id)).slice(0, n % MAIN.length));
    return MAIN.flatMap(c => shuffle(QUESTIONS.filter(q => q.ch === c.id && q.tf === tf)).slice(0, base + (extra.has(c.id) ? 1 : 0)));
  };
  return [...shuffle(pick(true, 15)), ...shuffle(pick(false, 35))];
}
function startExam(qs, title, mins, full) {
  E = { title, full, mode: setup.mode, qs: qs.map(q => ({ id: q.id, ord: q.tf ? [0, 1] : shuffle(q.options.map((_, i) => i)), pick: null, flag: false })), i: 0, left: mins * 60, total: mins * 60, paused: false };
  R = null; go('exam');
}
const clock = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function runTimer() {
  clearInterval(tick);
  tick = setInterval(() => {
    if (!E || E.paused || route[0] !== 'exam') return;
    E.left--; const t = $('#tm'); if (t) { t.textContent = clock(E.left); t.classList.toggle('low', E.left < 300); }
    if (E.left <= 0) { toast('الوقت خلص'); finish(); }
  }, 1000);
}
function finish() {
  clearInterval(tick);
  if (E.mode === 'sim') E.qs.forEach(x => { if (x.pick != null) record(QMAP.get(x.id), x.pick, true); });
  const ok = E.qs.filter(x => x.pick === QMAP.get(x.id).correct).length, pct = Math.round(ok / E.qs.length * 100);
  R = { ...E, ok, pct }; E = null; rFilter = 'all';
  if (pct >= 90) S.high++; if (R.full) S.bestFull = Math.max(S.bestFull, pct);
  S.history = [{ d: Date.now(), t: R.title, pct, n: R.qs.length }, ...S.history].slice(0, 30);
  checkBadges(); save(); if (pct >= 85) { confetti(); beep('win'); }
  render(true);
}
const grade = p => p >= 85 ? 'امتياز' : p >= 75 ? 'جيد جدًا' : p >= 65 ? 'جيد' : p >= 50 ? 'مقبول' : 'محتاج مراجعة';
V.exam = () => E ? examOn() : R ? examRes() : examSet();
function examSet() {
  const m = (k, t, d) => `<button class="card modec" data-act="mode" data-m="${k}" aria-pressed="${setup.mode === k}"><h3>${t}</h3><p>${d}</p></button>`;
  const h = S.history.slice(0, 5);
  return `<div class="stack"><section class="ban"><h1>الامتحانات</h1><p>اختار النظام الأول، وبعدين نوع الاختبار.</p></section><h2 class="h">1. النظام</h2><section class="g2">${m('sim', 'محاكاة الفاينال', 'مفيش تصحيح غير في الآخر، والوقت بيعدّ.')}${m('now', 'تصحيح فوري', 'كل إجابة بشرحها على طول، ومينفعش تغيّرها.')}</section>
  <h2 class="h">2. الاختبار</h2><section class="card row sp"><div><h3>الامتحان الكامل</h3><p class="mut" style="margin:0">50 سؤال: 15 صح وغلط + 35 اختياري من الشباتر التسعة، 75 دقيقة</p></div><button class="btn p" data-act="full">ابدأ الامتحان</button></section>
  <section class="card stack"><h3>اختبار على شابتر</h3><div class="row"><label class="sel">الشابتر<select id="tch">${CHAPTERS.map(c => `<option value="${c.id}" ${String(setup.ch) === String(c.id) ? 'selected' : ''}>${chName(c)}: ${c.title}</option>`).join('')}</select></label><button class="btn" data-act="quick" data-n="15">15 سؤال سريع</button><button class="btn" data-act="quick" data-n="0">الشابتر كله</button></div></section>
  ${h.length ? `<section class="card"><h3>آخر نتايجك</h3>${h.map(x => `<div class="crow"><span>${x.t} <span class="mut sm">(${x.n} سؤال)</span></span><span class="mut sm">${new Date(x.d).toLocaleDateString('ar-EG')}</span><b dir="ltr">${x.pct}%</b></div>`).join('')}</section>` : ''}</div>`;
}
function examOn() {
  const x = E.qs[E.i], q = QMAP.get(x.id), done = E.qs.filter(y => y.pick != null).length, now = E.mode === 'now';
  const cls = (y, i) => { const a = y.pick != null; return [i === E.i ? 'c' : '', y.flag ? 'fg' : '', a ? (now ? (y.pick === QMAP.get(y.id).correct ? 'r' : 'w') : 'a') : ''].join(' '); };
  return `<div class="stack"><section class="card row sp"><div><h2 class="h" style="font-size:20px">${E.title}</h2><span class="mut">${now ? 'تصحيح فوري' : 'محاكاة'} · جاوبت ${done} من ${E.qs.length}</span></div><div class="row"><span class="tm ${E.left < 300 ? 'low' : ''}" id="tm" role="timer">${clock(E.left)}</span><button class="btn s" data-act="pause">${E.paused ? 'كمّل' : 'وقف مؤقت'}</button></div></section>
  ${E.paused ? '<div class="card empty"><div class="e">⏸️</div><h3>الامتحان واقف</h3><p class="mut">الأسئلة مخفية لحد ما تكمّل.</p><button class="btn p" data-act="pause">كمّل الامتحان</button></div>' : `<div class="exg"><div class="stack">${qCard(q, { pick: x.pick, reveal: now && x.pick != null, ord: x.ord, scope: 'exam', num: `${E.i + 1} / ${E.qs.length}` })}<div class="row sp"><button class="btn" data-act="jump" data-i="${E.i - 1}" ${E.i ? '' : 'disabled'}>السابق</button><button class="btn" data-act="flag" aria-pressed="${x.flag}">${x.flag ? '🚩 شيل العلامة' : '🚩 علّم للمراجعة'}</button>${E.i < E.qs.length - 1 ? `<button class="btn p" data-act="jump" data-i="${E.i + 1}">التالي</button>` : '<button class="btn p" data-act="submit">سلّم الامتحان</button>'}</div></div>
  <aside class="card sticky"><h3>خريطة الأسئلة</h3><div class="navg">${E.qs.map((y, i) => `<button class="${cls(y, i)}" data-act="jump" data-i="${i}" aria-label="سؤال ${i + 1}${y.pick != null ? '، متجاوب' : ''}${y.flag ? '، عليه علامة' : ''}">${i + 1}</button>`).join('')}</div><button class="btn p" style="width:100%" data-act="submit">سلّم الامتحان</button><button class="btn d" style="width:100%;margin-top:8px" data-act="quit">اخرج من غير تصحيح</button></aside></div>`}</div>`;
}
function examRes() {
  const by = CHAPTERS.map(c => { const l = R.qs.filter(x => QMAP.get(x.id).ch === c.id); return { c, n: l.length, ok: l.filter(x => x.pick === QMAP.get(x.id).correct).length }; }).filter(x => x.n);
  const list = R.qs.map((x, i) => ({ x, i, ok: x.pick === QMAP.get(x.id).correct })).filter(y => rFilter === 'all' || (rFilter === 'ok') === y.ok);
  const no = R.qs.filter(x => x.pick == null).length, pf = (v, l) => `<button class="pf" data-act="rf" data-v="${v}" aria-pressed="${rFilter === v}">${l}</button>`;
  return `<div class="stack"><section class="card score"><h1 class="h">${R.title}</h1><div class="big" dir="ltr">${R.pct}%</div><h2 class="h" style="font-size:20px">${grade(R.pct)}</h2><p class="mut">${R.ok} صح · ${R.qs.length - R.ok - no} غلط · ${no} من غير إجابة · الوقت <span class="m" dir="ltr">${clock(R.total - Math.max(0, R.left))}</span></p><div class="row" style="justify-content:center"><button class="btn p" data-act="newexam">اختبار جديد</button><button class="btn" data-go="mistakes">بنك الأخطاء</button></div></section>
  <section class="card"><h3>نتيجتك في كل شابتر</h3>${by.map(b => { const p = Math.round(b.ok / b.n * 100); return `<div class="crow"><span>${chName(b.c)}: ${b.c.title}</span>${bar(p)}<b dir="ltr">${b.ok}/${b.n}</b></div>`; }).join('')}</section>
  <div class="row sp"><h2 class="h">مراجعة الإجابات</h2><div class="pills">${pf('all', 'الكل')}${pf('bad', 'الغلط')}${pf('ok', 'الصح')}</div></div>${list.map(({ x, i }) => qCard(QMAP.get(x.id), { pick: x.pick, reveal: true, ord: x.ord, scope: 'rev', num: i + 1 })).join('') || '<div class="card empty"><h3>مفيش أسئلة هنا</h3></div>'}</div>`;
}

/* ---------- render + routing ---------- */
function drawNav() {
  document.documentElement.dataset.theme = S.theme;
  const n = Object.keys(S.mistakes).filter(id => QMAP.has(id)).length, cur = route[0];
  const L = [['home', 'الرئيسية'], [`ch/${S.last || 1}/quick`, 'الشباتر'], ['capsule', 'الكبسولة'], ['mistakes', `بنك الأخطاء${n ? `<span class="cnt">${n}</span>` : ''}`], ['exam', E ? 'كمّل الامتحان' : 'الامتحانات']];
  $('#navlinks').innerHTML = L.map(([r, l]) => `<button data-go="${r}" ${r.split('/')[0] === cur ? 'aria-current="page"' : ''}>${l}</button>`).join('');
  $('#xpPill').textContent = `${LEVELS[level() - 1][1]} · ${S.xp} XP`;
  const t = $('#btnTheme'), s = $('#btnSound');
  t.innerHTML = S.theme === 'dark' ? ICON.sun : ICON.moon; t.setAttribute('aria-label', S.theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن');
  s.innerHTML = S.sound ? ICON.on : ICON.off; s.setAttribute('aria-label', S.sound ? 'اقفل الصوت' : 'شغّل الصوت');
}
function render(top) {
  const [v, a, b] = route; drawNav();
  $('#main').innerHTML = (V[v] || V.home)(a, b);
  if (top) { scrollTo({ top: 0, behavior: 'instant' }); }
}
const go = r => { if (location.hash === '#' + r) onRoute(); else location.hash = r; };
function onRoute() {
  const h = decodeURIComponent(location.hash.slice(1)); if (h === 'main') return;
  const old = route; route = (h || 'home').split('/'); if (!V[route[0]]) route = ['home'];
  if (old[0] !== 'ch' || route[0] !== 'ch' || old[1] !== route[1]) resetF();
  if (route[0] !== 'mistakes') mist = {};
  if (route[0] === 'ch' && chOf(route[1])) { S.last = chOf(route[1]).id; save(); }
  if (route[0] === 'exam' && E) runTimer();
  const sameCh = old[0] === 'ch' && route[0] === 'ch' && old[1] === route[1];
  const hadTab = document.activeElement && document.activeElement.classList.contains('tab');
  render(!sameCh); if (sameCh && hadTab) { const t = $('.tab[aria-selected=true]'); if (t) t.focus({ preventScroll: true }); }
}
/* redraw one question card in place, so the page does not jump */
function redrawQ(id, html) { const el = document.getElementById('q-' + id); if (el) { el.outerHTML = html; const f = document.querySelector(`#q-${CSS.escape(id)} .exp`); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); } } }

/* ---------- actions ---------- */
const quick = (id, n) => { const c = chOf(id), l = shuffle(QUESTIONS.filter(q => q.ch === c.id)), qs = n ? l.slice(0, n) : l; startExam(qs, `اختبار ${chName(c)}`, Math.ceil(qs.length * 1.5), false); };
const guard = fn => E ? ask('عندك امتحان شغال', 'لو بدأت اختبار جديد هتخسر إجاباتك في الحالي.', 'ابدأ الجديد', fn, true) : fn();
const A = {
  theme() { S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); drawNav(); },
  sound() { S.sound = !S.sound; save(); drawNav(); beep('ok'); },
  yes() { const f = modalYes; closeModal(); if (f) f(); }, no() { closeModal(); },
  reset() { ask('تمسح كل تقدمك؟', 'الإجابات والكروت والأوسمة ونتايج الامتحانات هتتمسح ومش هترجع.', 'امسح', () => { const { theme, sound } = S; S = { ...fresh(), theme, sound }; E = R = null; save(); render(true); toast('اتمسح التقدم'); }, true); },
  flip(b) { const c = b.closest('.fc'), on = c.classList.toggle('fl'); b.setAttribute('aria-expanded', on); c.querySelector('.f').setAttribute('aria-hidden', on); c.querySelector('.b').setAttribute('aria-hidden', !on); beep('flip'); },
  master(b) {
    const k = b.dataset.k; S.paidCards = S.paidCards || {};
    if (S.mastered[k]) delete S.mastered[k]; else { S.mastered[k] = 1; if (!S.paidCards[k]) { S.paidCards[k] = 1; addXp(10); } beep('ok'); }
    checkBadges(); save();
    if (onlyLeft) render(); else { const on = !!S.mastered[k]; b.closest('.fc').classList.toggle('ok', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '✓ متقن' : 'اتقنته'; drawNav(); }
  },
  left() { onlyLeft = !onlyLeft; render(); },
  mix(b) { cardOrder = shuffle(CARDS.filter(k => String(k.ch) === b.dataset.ch).map(k => k.id)); render(); },
  toc(b) { const el = document.getElementById(b.dataset.to); el.scrollIntoView(); el.tabIndex = -1; el.focus({ preventScroll: true }); },
  exall(b) { const off = b.getAttribute('aria-pressed') !== 'true'; document.querySelectorAll('.exd').forEach(d => { d.open = !off; }); b.setAttribute('aria-pressed', off); b.textContent = off ? 'افتح حلول الأمثلة' : 'اقفل حلول الأمثلة'; },
  step(b) { const i = b.dataset.x; exStep[i] = (exStep[i] || 0) + 1; render(); const n = $(`#ex-${i} [data-act]`); if (n) n.focus({ preventScroll: true }); },
  stepall(b) { exStep[b.dataset.x] = 999; render(); }, step0(b) { exStep[b.dataset.x] = 0; render(); $(`#ex-${b.dataset.x}`).scrollIntoView(); },
  flt(b) { F[b.dataset.k] = b.dataset.v; F.keep = null; render(); const n = $(`[data-act=flt][data-k=${b.dataset.k}][data-v="${b.dataset.v}"]`); if (n) n.focus({ preventScroll: true }); },
  redo(b) { ask('تبدأ أسئلة الشابتر من الأول؟', 'إجاباتك في الشابتر ده هتتمسح، والـ XP هيفضل زي ما هو.', 'ابدأ من الأول', () => { QUESTIONS.forEach(q => { if (String(q.ch) === b.dataset.ch) { const a = S.answered[q.id]; if (a) { S.paidQ = S.paidQ || {}; if (a.paid) S.paidQ[q.id] = 1; delete S.answered[q.id]; } delete orders[q.id]; } }); save(); render(); }); },
  pick(b) {
    const q = QMAP.get(b.dataset.q), i = +b.dataset.i, s = b.dataset.scope;
    if (s === 'exam') { const x = E.qs[E.i]; if (E.mode === 'now') { if (x.pick != null) return; x.pick = i; record(q, i); } else x.pick = x.pick === i ? null : i; render(); const n = E.mode === 'now' ? $('.exp') : $(`.o[data-i="${i}"]`); if (n) { n.tabIndex = n.tabIndex < 0 ? -1 : 0; n.focus({ preventScroll: true }); } return; }
    if (S.paidQ && S.paidQ[q.id] && !S.answered[q.id]) S.answered[q.id] = { ok: false, paid: true };
    record(q, i);
    const num = b.closest('.q').querySelector('.chip').textContent;
    if (s === 'mis') mist[q.id] = i; else F.keep = q.id;
    redrawQ(q.id, qCard(q, { pick: i, reveal: true, ord: order(q), scope: s, num, retry: s === 'ch' || i !== q.correct }));
  },
  retry(b) {
    const q = QMAP.get(b.dataset.q), el = b.closest('.q'), num = el.querySelector('.chip').textContent, s = route[0] === 'mistakes' ? 'mis' : 'ch';
    if (s === 'mis') delete mist[q.id]; else { const a = S.answered[q.id]; S.paidQ = S.paidQ || {}; if (a && a.paid) S.paidQ[q.id] = 1; delete S.answered[q.id]; save(); }
    delete orders[q.id]; redrawQ(q.id, qCard(q, { pick: null, reveal: false, ord: order(q), scope: s, num })); const f = $(`#q-${CSS.escape(q.id)} .o`); if (f) f.focus({ preventScroll: true });
  },
  mode(b) { setup.mode = b.dataset.m; setup.ch = $('#tch').value; render(); $(`[data-m=${setup.mode}]`).focus({ preventScroll: true }); },
  full() { startExam(drawFull(), 'الامتحان الكامل', 75, true); },
  quick(b) { quick($('#tch').value, +b.dataset.n); },
  chtest(b) { guard(() => { E = R = null; setup.ch = b.dataset.ch; go('exam'); }); },
  jump(b) { E.i = +b.dataset.i; render(); }, flag() { const x = E.qs[E.i]; x.flag = !x.flag; render(); $('[data-act=flag]').focus({ preventScroll: true }); },
  pause() { E.paused = !E.paused; render(); },
  submit() { const n = E.qs.filter(x => x.pick == null).length; ask('تسلّم الامتحان؟', n ? `فاضل ${n} سؤال من غير إجابة، وهيتحسبوا غلط.` : 'جاوبت على كل الأسئلة.', 'سلّم', finish); },
  quit() { ask('تخرج من الامتحان؟', 'مفيش نتيجة هتتسجل.', 'اخرج', () => { E = null; clearInterval(tick); render(true); }, true); },
  newexam() { R = null; render(true); }, rf(b) { rFilter = b.dataset.v; render(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-act]'); if (!b) { if (e.target.id === 'modal') closeModal(); return; }
  if (b.dataset.go) go(b.dataset.go); else A[b.dataset.act](b);
});
document.addEventListener('change', e => { const k = e.target.dataset.f; if (k) { F[k] = e.target.value; F.keep = null; render(); $(`[data-f=${k}]`).focus({ preventScroll: true }); } });
document.addEventListener('keydown', e => {
  if (!$('#modal').hidden) {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { const b = [...document.querySelectorAll('#modal button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); }
    return;
  }
  if (e.target.classList && e.target.classList.contains('tab') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const t = [...document.querySelectorAll('.tab')], i = t.indexOf(e.target); t[(i + (e.key === 'ArrowLeft' ? 1 : t.length - 1)) % t.length].click();
  }
});
addEventListener('beforeunload', e => { if (E) e.preventDefault(); });
addEventListener('hashchange', onRoute);
onRoute();
