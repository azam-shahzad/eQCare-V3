/* Sample figures per day, so the period buttons and the site list change the page.
   Real daily figures from staging: revenue and washes, 29 Nov to 30 Dec 2026. Everything else (bookings, waiting, bays, customers, services,
   operators) is spread over those days so that 30 days gives exactly the staging totals. The 30 days before that are made up so that they
   add up to the "vs prior 30 days" percentages. Before 30 Oct 2026 there is no data.
   DATA.apply(view, screen) fills one page. The last 30 days always puts the original page back. */
const DATA = (() => {
const dn = eqPick.dn, D0 = dn(2026, 10, 29), FIRST = D0 - 30, DASH = dn(2026, 11, 29), REP = dn(2026, 11, 30), N = 62;   /* index 0 = 30 Oct, 30 = 29 Nov, 61 = 30 Dec */
const at = o => { const a = Array(N).fill(0); for (const [d, v] of Object.entries(o)) a[30 + +d] = v; return a };
const sum = a => a.reduce((s, x) => s + x, 0);
/* share a total over days by weight, whole numbers, adds up exactly */
const spread = (total, w) => { const W = sum(w) || 1; let c = 0, p = 0; return w.map(x => { c += x; const n = Math.round(total * c / W), r = n - p; p = n; return r }) };
const wash = at({ 3: 3, 4: 2, 8: 9, 10: 9, 12: 9, 18: 2, 19: 3, 29: 1, 30: 4 });
const old = Array.from({ length: N }, (_, i) => i < 30 ? [3, 0, 4, 6, 2, 5, 0][i % 7] : 0), late = i => i >= 30 && i < 61;
const before = (total, cur) => { const p = spread(total, old); return cur.map((v, i) => i < 30 ? p[i] : v) };
const some = (total, pat, prior) => { const w = Array.from({ length: N }, (_, i) => late(i) ? pat[i % pat.length] : 0); return before(prior, spread(total, w)) };
const done = spread(37, wash), bay2 = spread(11, wash.map((v, i) => i <= 49 ? v : 0));
const S = {
  rev: before(166838, at({ 1: 1250, 3: 4063, 4: 1188, 8: 3106, 10: 2044, 12: 4113, 18: 3000, 29: 1069, 30: 1856 })),
  rrev: before(163385, at({ 3: 4063, 4: 1188, 8: 3106, 10: 2044, 12: 4113, 18: 3000, 29: 1069, 30: 4781 })),
  wash: before(119, wash), done: before(105, done), bay2: before(31, bay2),
  cancel: some(54, [1, 2, 3, 0, 2, 2, 1], 62), noshow: some(7, [0, 1, 0, 0, 0, 0, 1], 9),
  wait: before(24, at({ 1: 1, 4: 1, 6: 1, 9: 1, 13: 1, 16: 1, 20: 1, 23: 1, 25: 1, 29: 1 })),
  DKK: at({ 10: 425 }), NOK: at({ 10: 520 }),
};
const SITES = { 'Main site': 2, 'QA Site Åre': 1, test: 4, 'QA-Helsinki site': 1 };
const P = { dash: { r: '30 days', c: null }, rep: { r: '30 days', c: null }, audit: { r: '30 days', c: null }, book: { r: '30 days', c: null }, site: 'Main site', cur: 'SEK' };
const CFG = { now: DASH, max: DASH, min: FIRST, y0: 2026, q: [[2026 * 12 + 10, 2026 * 12 + 10], [2026 * 12 + 11, 2026 * 12 + 11], [2026 * 12 + 9, 2026 * 12 + 11, 'All data']] };

const REPCFG = { ...CFG, now: REP, max: REP }, BOOKCFG = { ...CFG, max: dn(2027, 0, 31), q: [[2026 * 12 + 11, 2026 * 12 + 11], [2027 * 12, 2027 * 12], [2026 * 12 + 9, 2026 * 12 + 11, 'All data']] };
const PERIOD = { dashboard: P.dash, reports: P.rep, audit: P.audit, bookings: P.book }, cfg = m => m === 'dashboard' ? CFG : m === 'bookings' ? BOOKCFG : REPCFG;
const span = m => range(PERIOD[m], cfg(m).now, cfg(m));
/* the 7 days, 30 days and Custom buttons are the same in every module */
const paint = (v, m) => $$('.seg.f:not(.fl) span', v).forEach((e, i) => { const p = PERIOD[m]; e.classList.toggle('on', ['7 days', '30 days', 'custom'][i] === p.r); if (i === 2) e.lastChild.nodeValue = p.r === 'custom' ? eqPick.label(p.c, cfg(m)) : 'Custom' });

/* ---------- a period: first and last day, words for it ---------- */
function range(p, now, C = now === REP ? REPCFG : CFG) {
  const back = { '7 days': 6, '30 days': 29 }[p.r];
  if (p.r === 'custom') { const [a, b] = eqPick.range(p.c, C), t = eqPick.label(p.c, C); return words(a, b, t, / – /.test(t) ? 'from ' + t.replace(' – ', ' to ') : (p.c.m === 'd' ? 'on ' : 'in ') + t) }
  const w = { '7 days': ['Last 7 days', 'in the last 7 days'], '30 days': ['Last 30 days', 'in the last 30 days'] }[p.r];
  return words(now - back, now, w[0], w[1]);
}
const words = (a, b, name, say) => ({ a, b, n: b - a + 1, name, say, eye: name.replace(/^Last /, '').toUpperCase() });
const over = (k, r) => { let s = 0; for (let d = Math.max(r.a, FIRST); d <= Math.min(r.b, FIRST + N - 1); d++) s += S[k][d - FIRST]; return s };
const prior = r => ({ a: r.a - r.n, b: r.a - 1, n: r.n });
/* a change is only shown when the days before are in the data too */
const change = (k, r) => { const q = prior(r), p = over(k, q); return q.a < FIRST || !p ? null : (over(k, r) / p - 1) * 100 };
const sp = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), pc = v => (Math.round(v) ? v < 0 ? '−' : '+' : '') + Math.abs(Math.round(v)) + ' %', arrow = v => Math.round(v) ? v < 0 ? '↘ ' : '↗ ' : '', many = (n, w) => n + ' ' + w + (n === 1 ? '' : w === 'wash' ? 'es' : 's');
const days = n => n === 1 ? 'day' : n + ' days';

/* ---------- change an element, keep the original ---------- */
const kept = new WeakMap(), touched = new Set();
const keep = e => { if (!kept.has(e)) { kept.set(e, [e.innerHTML, e.getAttribute('style')]); } touched.add(e); return e };
const put = (e, h) => { if (e && keep(e).innerHTML !== String(h)) e.innerHTML = h };
const back = e => { const o = kept.get(e); if (o) { e.innerHTML = o[0]; o[1] == null ? e.removeAttribute('style') : e.setAttribute('style', o[1]) } touched.delete(e) };
const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const card = (root, sel, re) => $$(sel, root).find(e => re.test(e.textContent));

/* ---------- bar charts, both kinds ---------- */
function chart(c, k, r, unit) {
  const big = c.matches('.pl0'); keep(c); const H = parseFloat(kept.get(c)[0].match(/(?:top:)([\d.]+)px/)[1]), base = big ? H : 150, top = big ? 16 : 8, wide = big && !!unit, A = big ? (wide ? 64 : 36) : 40, steps = big ? 5 : 3;
  const step = r.n > 31 ? 7 : 1, v = [], M = n => eqPick.label({ m: 'd', a: n, b: n }, CFG), first = r.n > 62 ? Math.max(r.a, FIRST) : r.a;
  for (let d = first; d <= r.b; d += step) v.push([d, over(k, { a: d, b: Math.min(d + step - 1, r.b) })]);
  const max = Math.max(...v.map(x => x[1]), 0), raw = max / steps || 1, pow = 10 ** Math.floor(Math.log10(raw)), nice = [1, 2, 2.5, 5, 10].map(m => m * pow).find(m => m >= raw && Number.isInteger(m)) || Math.ceil(raw), cap = nice * steps;
  const g = big ? 'gl2' : 'gl', y = big ? 'yl2' : 'yl', x = big ? 'xl2' : 'xl', l = big ? 'vl2' : 'vl', bar = big ? 'bz' : 'bar', zero = big ? 'b0' : 'bar0', hh = t => t * (base - top) / cap;
  let h = ''; for (let i = 0; i <= steps; i++) { const t = base - hh(nice * i), n = nice * i; h += `<div class="${g}" style="top:${t}px${big ? `;left:${A}px;width:calc(100% - ${A}px)` : ''}"></div><span class="${y}" style="top:${t - 7}px${big ? `;width:${A - 12}px` : ''}">${big ? sp(n) + (unit ? ' ' + unit : '') : n >= 1000 ? String(n / 1000).replace('.', ',') + 'k' : n}</span>` }
  const n = v.length, w = Math.min(28, Math.max(8, Math.round((big ? 620 : 540) / n))), every = Math.ceil(n / 7), X = i => `calc(${A}px + (100% - ${A}px) * ${((i + .5) / n).toFixed(4)})`, mid = big ? 30 : 0; let shown = -9;
  v.forEach(([d, q], i) => {
    h += q ? `<div class="${bar}" style="left:${X(i)};margin-left:${-w / 2}px;width:${w}px;top:${base - hh(q)}px;height:${hh(q)}px"></div>` : `<div class="${zero}" style="left:${X(i)};margin-left:${-w / 2}px;width:${w}px;top:${base - (big ? 2 : 3)}px"></div>`;
    if (q && (n <= 16 || !unit || i - shown > 1 && q >= (v[i - 1]?.[1] || 0) && q >= (v[i + 1]?.[1] || 0))) { h += `<span class="${l}" style="left:${X(i)};${mid ? `margin-left:${-mid}px;` : ''}top:${base - hh(q) - (big ? 17 : 19)}px">${sp(q)}</span>`; shown = i }
    const last = i === n - 1; if (last || i % every === 0 && n - 1 - i >= every * .6) h += `<span class="${x}${last && !big ? ' on' : ''}" style="left:${X(i)};${mid ? `margin-left:${-mid}px;` : ''}top:${base + 10}px">${d === (big ? REP : DASH) && step === 1 ? 'Today' : M(d)}</span>`;
  });
  c.innerHTML = h;
}
const per = r => r.n > 31 ? 'per week' : 'per day';

/* ---------- Dashboard ---------- */
const C = 2 * Math.PI * 70, ring = (n, all, col, off) => n ? `<circle cx="86" cy="86" r="70" stroke="${col}" stroke-dasharray="${Math.max(1, C * n / all - 5)} ${C - Math.max(1, C * n / all - 5)}" stroke-dashoffset="${-2.5 - C * off / all}" transform="rotate(-90 86 86)"/>` : '';
function dashboard(v) {
  const std = P.dash.r === '30 days', r = std ? words(DASH - 30, DASH, 'Last 30 days', 'in the last 30 days') : range(P.dash, DASH), here = P.site === 'Main site', o = k => over(k, r);
  const w = o('wash'), done = here ? o('done') : 0, can = here ? o('cancel') : 0, no = here ? o('noshow') : 0, wait = here ? o('wait') : 0, all = done + can + no + wait, pct = n => all ? Math.round(n / all * 100) : 0, money = o('rev');
  put($('.title p', v), `${many(w, 'wash')} done ${r.say}`);
  const bk = $('.bkc', v), eye = $('.rdo .eye', v), rd = $$('.rdo>div', v), h4 = $('.rdo h4', v), panel = eye?.textContent.split(' ·')[0], bays = SITES[P.site];
  if (bk) {
    put($('.dn svg', bk), '<circle cx="86" cy="86" r="70" stroke="#0f151899"/>' + ring(done, all, '#8fe6c3', 0) + ring(can, all, '#f27459', done) + ring(no, all, '#f2c94c', done + can) + ring(wait, all, '#6fd8ec', done + can + no));
    put($('.dn b', bk), all); put($('.bkh .cap', bk), all ? `What happened to them ${r.say}` : `Nothing was booked ${r.say}`);
    $$('.br3', bk).forEach((e, i) => { const n = [done, can, no, wait][i]; keep($('u', e)).style.width = pct(n) + '%'; put($('b', e), n); put($('em', e), pct(n) + ' %') });
    const [free, next] = $$('.m2', v); put($('b', free), `${bays} of ${bays}`); put($('.cap', next), here ? '2 jobs today, both done' : 'No jobs today');
    const g = $('.bays', v), tpl = keep(g) && document.createElement('div'); tpl.innerHTML = kept.get(g)[0];
    const cards = Array.from({ length: bays }, (_, i) => { const e = (tpl.children[i] || tpl.children[1]).cloneNode(true), n = here ? (i ? o('bay2') : done - o('bay2')) : 0; $('h3', e).textContent = 'Bay ' + (i + 1); $('.foot .eye', e).textContent = 'WASHES, ' + r.eye; $('.foot b', e).textContent = n; if (!here) $('.foot .cap', e).textContent = 'No wash yet'; return e.outerHTML });
    g.innerHTML = cards.join(''); g.style.gridTemplateColumns = `repeat(${bays === 1 ? 2 : Math.min(bays, 2)},minmax(0,1fr))`;
  }
  const ns = $('.ns', v);
  if (ns) {
    const ch = change('rev', r), cw = change('wash', r);
    put($('h3', ns), `Revenue, ${r.name.replace(/^[LT]/, x => x.toLowerCase())}`); put($('strong', ns), `${sp(money)} <small style="font-size:.5em;color:#a9b3b8;letter-spacing:0">SEK</small>`);
    put($('.dl', ns), ch == null ? '<span style="color:#a9b3b8">No earlier days to compare with</span>' : `<span class="pill ${ch < 0 ? 'red' : 'mint'}">${arrow(ch)}${pc(ch)}</span> vs prior ${days(r.n)}`);
    const [a, b] = $$('.kpi', v); put($('.sb', a), `<b>${w}</b>` + (cw == null ? '' : `<span class="pill ${cw < 0 ? 'ora' : 'mint'}"><i></i>${arrow(cw)}${pc(cw)} vs prior ${r.n}d</span>`)); put($('.cap', a), `Washes finished ${r.say}.`);
    put($('.sb', b), `<b>${active(73, r)}</b>`);
    $$('.strip .cell', v).forEach((e, i) => { put($('.cap', e), r.name); if (i < 2) put($('.cv', e), `${o(['DKK', 'NOK'][i])}<small>${['DKK', 'NOK'][i]}</small>`) });
    const rv = $('.rv', v), key = P.cur === 'SEK' ? 'rev' : P.cur, say = eqPick.label({ m: 'd', a: r.a, b: r.b }, CFG);
    $$('.seg.s span', rv).forEach(e => e.classList.toggle('on', e.textContent === P.cur));
    put($('h3', rv), 'Revenue ' + per(r)); put($('.cap', rv), `${P.cur} ${per(r)}, ${say.replace(' – ', ' to ')}. ${o(key) ? (r.n > 31 ? 'Weeks' : 'Days') + ' without a number had no revenue.' : 'No revenue in ' + P.cur + ' on these days.'}`);
    chart($('.ch', rv), key, r, P.cur); if (std && P.cur === 'SEK') { [$('.ch', rv), $('.cap', rv), $('h3', rv)].forEach(back) }
  }
  const st = $$('.stp', v);
  if (st.length) {
    const d2 = o('done'), w2 = o('wait'), t = d2 + w2, R = 2 * Math.PI * 29;
    put($$('.sec .cap', v).find(e => /past their time/.test(e.textContent) || kept.has(e) && /past their time/.test(kept.get(e)[0])), w2 ? `${w2} booking${w2 > 1 ? 's' : ''} ${r.say.replace(/^in the/, 'from the').replace(/^(in|on) /, 'from ')} ${w2 > 1 ? 'are past their' : 'is past its'} time and still waiting.` : `Nothing from this period is waiting.`);
    st.forEach((e, i) => { const n = [w2, 0, d2][i], c = ['#f2c94c', '#6fd8ec', '#8fe6c3'][i], q = t ? n / t : 0; put($('.sv', e), `<b class="${n ? '' : 'off'}">${n}</b><span>of ${t}</span>`); put($('.ring svg', e), '<circle cx="34" cy="34" r="29" stroke="#0f1518"/>' + (n ? `<circle cx="34" cy="34" r="29" stroke="${c}" stroke-linecap="round" stroke-dasharray="${R * q} ${R}" transform="rotate(-90 34 34)"/>` : '')); put($('.ring em', e), Math.round(q * 100) + ' %'); if (i === 2) put($('.cap', e), `Washes finished ${r.say.replace('in the last 30 days', 'in 30 days')}`) });
    rows($$('.row.q:not(.th)', v), r, t);
  }
  if (panel === 'BAYS') { put(eye, 'BAYS · ' + r.eye); put(h4, all); put(rd[0], `bookings ${r.say.replace('the last ', '')}`); put(rd[1], `${done} done, ${can} cancelled`); put(rd[2], `${bays} of ${bays} bays free`) }
  if (panel === 'REVENUE') { const c = change('rev', r); put(eye, 'REVENUE · ' + r.eye); put(h4, sp(money)); put(rd[0], c == null ? r.name : `${pc(c)} vs prior ${days(r.n)}`); put(rd[1], `DKK ${o('DKK')} · NOK ${o('NOK')}`); put(rd[2], `${w} completed wash${w === 1 ? '' : 'es'}`) }
  if (panel === 'QUEUE') { put(eye, 'QUEUE · ' + r.eye); put(h4, o('wait')); put(rd[0], `waiting of ${o('wait') + o('done')} bookings`); put(rd[1], `${o('done')} done, 0 in bay`); put(rd[2], r.say) }
}
const active = (n, r) => r.n >= 30 ? n : Math.min(n, Math.round(n * Math.sqrt(over('wash', r) / 42)));
/* rows with a day in them: hide the ones outside the period */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dayIn(s) { if (/\bToday\b/.test(s)) return REP; const m = /(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?: (\d{4}))?/.exec(s); return m ? dn(+(m[3] || 2026), MON.indexOf(m[2]), +m[1]) : null }
function rows(list, r, total) {
  if (!list.length) return; let n = 0; for (const e of list) { const d = dayIn(e.textContent), ok = d == null || d >= r.a && d <= r.b; e.hidden = !ok; n += ok }
  const box = list[0].parentNode, f = $('.pgd', box); $('.nores', box)?.remove();
  if (!n) list.at(-1).insertAdjacentHTML('afterend', `<div class="nores">${total ? 'This preview has no list for these days, only the figures above.' : 'Nothing in this period.'}</div>`);
  if (f) { const pages = Math.max(1, Math.ceil(total / list.length)); put(f, `<span>Showing ${n ? '1–' + n : 0} of ${total}</span><div><em class="x">‹</em>Page 1 of ${pages}<em class="${pages > 1 ? '' : 'x'}">›</em></div>`) }
}

/* ---------- Reports ---------- */
const scale = (s, f) => s.replace(/\d{1,3}(?:[ \u00a0]\d{3})+|\d+/, x => sp(+x.replace(/[ \u00a0]/g, '') * f));
function reports(v) {
  const std = P.rep.r === '30 days'; paint(v, 'reports'); if (std) return;
  const r = range(P.rep, REP), o = k => over(k, r), w = o('wash'), m = o('rrev'), kr = sp(m) + ' kr', f = w / 42, fr = m / 23364, dl = k => { const c = change(k, r); return c == null ? '<span>No earlier days to compare with</span>' : `<span style="color:${c < 0 ? '#f28a6f' : '#8fe6c3'}">${pc(c)} vs prior ${days(r.n)}</span>` };
  const full = eqPick.label({ m: 'd', a: Math.max(r.a, r.n > 62 ? dn(2026, 0, 1) : 0), b: r.b }, CFG, true).replace(' – ', ' to ');
  put($('.title p', v), P.rep.r === 'custom' ? full : `${r.name}, ${full}`);
  const s = $$('.s4>div', v); if (s.length) { put($('b', s[0]), kr); put($('.sh', s[0]), dl('rrev')); put($('b', s[1]), w); put($('.sh', s[1]), dl('wash')); put($('b', s[2]), active(74, r)); put($('b', s[3]), w ? '1m 23s' : '—'); put($('.sh', s[3]), r.n === 1 ? 'One day only' : 'Sample figure') }
  const ops = spread(Math.round(28 * f), [12, 8, 3, 2, 2, 1]), top = card(v, '.s3>div', /Top operator/); put(top && $('b', top), w ? `QA-Operator C, ${many(ops[0] || 1, 'wash')}` : 'No washes');
  const k3 = $$('.s2>div', v); if (k3.length === 3 && /Cancelled/.test(k3[1].textContent)) [w, o('cancel'), o('noshow')].forEach((n, i) => put($('b', k3[i]), n));
  for (const e of $$('.cht', v)) { const isRev = /Revenue/.test(kept.get($('h3', e))?.[0] || $('h3', e).textContent); put($('h3', e), (isRev ? 'Revenue ' : 'Washes ') + per(r)); put($('.hd b', e), isRev ? kr : w); chart($('.pl0', e), isRev ? 'rrev' : 'wash', r, isRev ? 'kr' : '') }
  for (const e of $$('.mx', v)) { const t = e.textContent; if (/Bookings in this period/.test(t)) $$('.l b', e).forEach((b, i) => put(b, [w, o('cancel'), o('noshow')][i])); if (/Other currencies/.test(t)) $$('.l', e).forEach((l, i) => put($('span', l), `${o(['DKK', 'NOK'][i])} ${['DKK', 'NOK'][i]}`)) }
  /* tables: every line keeps its share */
  for (const t of $$('.card', v)) {
    const th = $('.row.th', t); if (!th) continue; const head = [...th.children].map(e => e.textContent), list = $$('.row:not(.th)', t); let n = 0;
    const W = head.indexOf('WASHES'), money = head.indexOf('REVENUE'), total = head.indexOf('TOTAL'), share = head.findIndex(h => /^SHARE/.test(h)), num = x => +(/[\d \u00a0]+/.exec(x) || ['0'])[0].replace(/[ \u00a0]/g, ''), was = (e, i) => kept.get(e.children[i])[0];
    const src = list.map(e => +was(e, W)), parts = spread(list.length === 1 ? w : Math.round(sum(src) * f), src), base = money < 0 ? [] : list.map((e, i) => parts[i] ? num(was(e, money)) : 0), revs = spread(list.length === 1 ? m : Math.min(m, Math.round(sum(list.map((e, i) => money < 0 ? 0 : num(was(e, money)))) * fr)), base), all = /REVENUE/.test(head[share]) ? revs : parts, whole = sum(all) || 1;
    list.forEach((e, i) => {
      e.hidden = !parts[i]; n += !!parts[i]; put(e.children[W], parts[i]);
      if (money > 0) put(e.children[money], sp(revs[i]) + ' kr' + (o('DKK') && /DKK/.test(was(e, money)) ? '<span class="cap">425 DKK, 520 NOK</span>' : ''));
      if (total > 0) put(e.children[total], scale(was(e, total), parts[i] / src[i]));
      if (share > 0) { const q = Math.round(all[i] / whole * 100) + ' %', c = e.children[share]; keep($('i', c)).style.width = q.replace(' ', ''); put($('.mu', c), q) }
    });
    $('.nores', t)?.remove(); if (!n) list.at(-1).insertAdjacentHTML('afterend', '<div class="nores">No washes in this period.</div>');
    const g = $('.pgd', t); if (g) put(g, `<span>Showing ${n ? '1–' + n : 0} of ${n}</span><div><em class="x">‹</em>Page 1 of 1<em class="x">›</em></div>`);
  }
  const eye = $('.rdo .eye', v), rd = $$('.rdo>div', v), h4 = $('.rdo h4', v); if (!eye) return; const what = eye.textContent.split(' ·')[0]; put(eye, what + ' · ' + r.eye);
  const seen = $$('.row:not(.th)', v).filter(e => !e.hidden), best = seen[0], cell = i => best ? best.children[i].textContent : '';
  if (what === 'REVENUE') { put(h4, sp(m)); put(rd[2], `${o('DKK')} DKK, ${o('NOK')} NOK`) }
  if (what === 'WASHES') { put(h4, w); put(rd[0], o('cancel') + ' cancelled'); put(rd[1], o('noshow') + ' no-show') }
  if (what === 'SERVICES') { put(h4, seen.length); put(rd[0], best ? 'Top: ' + cell(0) : 'Nothing sold'); put(rd[1], best ? cell(3).split('kr')[0] + 'kr' : '') }
  if (what === 'CUSTOMERS') { put(h4, active(74, r)); put(rd[0], best ? 'Top: ' + cell(0).split(' ')[0] : 'No washes'); put(rd[1], best ? cell(3) : '') }
  if (what === 'OPERATORS') { put(h4, seen.length); put(rd[0], `${seen.reduce((q, e) => q + +e.children[1].textContent, 0)} of ${w} washes`); put(rd[1], best ? 'Top: ' + cell(0) : '') }
  for (const e of $$('.s2>div,.s3>div', v)) { const b = $('b', e), t = e.textContent; if (!b) continue; if (/Services sold/.test(t)) put(b, seen.length); if (/ used/.test(t) && /ml/.test(b.textContent)) { keep(b); put(b, scale(kept.get(b)[0], f)) } if (/In (Danish|Norwegian)/.test(t)) put(b, /Danish/.test(t) ? o('DKK') + ' DKK' : o('NOK') + ' NOK') }
}

/* remember the page as designed, before figures start counting up */
const hold = v => { touched.clear(); for (const e of $$('*', v)) if (!e.closest('svg svg,path') && e.innerHTML.length < 40000) kept.set(e, [e.innerHTML, e.getAttribute('style')]) };
function apply(v, module) {
  for (const e of touched) if (!v.contains(e)) touched.delete(e);
  const std = module === 'dashboard' ? P.dash.r === '30 days' && P.site === 'Main site' && P.cur === 'SEK' : P.rep.r === '30 days';
  if (module === 'dashboard') paint(v, 'dashboard');
  if (std) { [...touched].forEach(back); $$('.nores', v).forEach(e => e.remove()); $$('.row', v).forEach(e => { e.hidden = false }); if (module === 'reports') reports(v); return $$('.seg.s span', v).forEach((e, i) => e.classList.toggle('on', !i)) }
  module === 'dashboard' ? dashboard(v) : reports(v);
}
return { P, PERIOD, cfg, span, paint, CFG, SITES, hold, apply, dayIn, REP, DASH };
})();
