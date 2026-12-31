/* Motion from eQ Business. app.js calls MOTION.page, .list, .popup, .nav and .menuOut. Styles are in css/motion.css.
   Opening a page: the head rises, boxes appear one by one with a glow line, content sharpens from blur, figures count up.
   Orbit View: categories fly in; picking another one sends a spark to the globe, a ripple, and swaps readout and panel. */
const MOTION = (() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.16,1,.3,1)', $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const SVG = 'http://www.w3.org/2000/svg', later = [];
let io, epoch = 0, first = new Set();
const wait = (f, ms) => later.push(setTimeout(f, ms));

/* ---------- content sharpens; never a filter on a glass box ---------- */
const glass = n => n.matches('.g') || $('.g', n);
function each(n, fn, depth = 0) {
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE|svg)$/i.test(n.tagName) || n.matches('.eqg,.ptl,' + ROW)) return;   /* rows have their own wave */
  if (glass(n)) { if (depth < 4) for (const c of n.children) each(c, fn, depth + 1); return }
  fn(n);
}
const swapIn = (n, delay) => each(n, e => e.animate([{ opacity: 0, scale: '1.08', filter: 'blur(6px)' }, { opacity: 1, scale: '1', filter: 'blur(0)' }], { duration: 624, delay, easing: EASE, fill: 'backwards' }));
const blurIn = (n, delay) => each(n, e => e.animate([{ filter: 'blur(12px)', opacity: .2 }, { filter: 'blur(0)', opacity: 1 }], { duration: 900, delay, easing: EASE, fill: 'backwards' }), 1);
/* fades each box by itself: a fade on a parent switches off the glass blur of the boxes in it, and leaves it off */
function rise(n, frames, o) { if (!n.matches('.g') && $('.g', n)) { for (const c of n.children) rise(c, frames, o); return } n.animate(frames, { easing: EASE, fill: 'backwards', ...o }) }
const up = (n, y, duration) => rise(n, [{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: '0 0' }], { duration });
const list = nodes => { if (!RM) nodes.forEach((n, i) => swapIn(n, Math.min(i, 14) * 45)) };

/* the rows of a list come from the front, one after another: each is a tile near the viewer that fades in, drops and opens into its row */
const ROW = '.row:not(.th),.s2>div,.s3>div,.s4>div,.s5>div,.w7>div,.nt>div,.strip>.cell,.top3>p', rowsIn = r => $$(ROW + ',.svc', r).filter(e => e.offsetParent);
const at = (y, z, tilt, wide) => `perspective(900px) translateY(${y}px) translateZ(${z}px) rotateX(${tilt}deg) scaleX(${wide})`;
function wave(rows, delay = 0) {
  if (RM) return;
  rows.forEach((r, i) => {
    r.getAnimations().forEach(a => a.cancel());
    const tile = !r.matches('.g') ? { backgroundColor: '#2b373d', borderRadius: '16px', boxShadow: 'inset 0 0 0 1px #ffffff38' } : {};
    r.animate([
      { opacity: 0, transform: at(-46, 150, -34, .8), ...tile, easing: 'cubic-bezier(.3,.6,.35,1)' },
      { opacity: 1, transform: at(-12, 60, -10, .92), ...tile, offset: .45, easing: 'cubic-bezier(.3,.1,.3,1)' },
      { opacity: 1, transform: at(4, 0, 2, 1), offset: .8, easing: 'ease-out' },
      { opacity: 1, transform: at(0, 0, 0, 1) }
    ], { duration: 950, delay: delay + Math.min(i, 14) * 80, fill: 'backwards' });
  });
}
/* a whole box comes from the front the same way, only calmer because it is bigger */
const front = (e, delay) => e.animate([
  { opacity: 0, transform: at(-44, 130, -14, .9), easing: 'cubic-bezier(.3,.6,.35,1)' },
  { opacity: 1, transform: at(-10, 44, -4, .97), offset: .5, easing: 'cubic-bezier(.3,.1,.3,1)' },
  { opacity: 1, transform: at(0, 0, 0, 1) }
], { duration: 900, delay, fill: 'backwards' });
/* every box under root, in order, each with its rows right behind it; headings and small buttons rise as before */
function land(root, small) {
  const all = [], rest = [];
  (function walk(n) {
    if (n.matches('.eqg,.ptl') || !n.offsetParent) return;
    if (n.matches('.g') && n.offsetHeight > 56 && n.offsetWidth > 120) all.push(n);
    else if (!n.matches('.g') && $('.g', n)) [...n.children].forEach(walk); else rest.push(n);
  })(root);
  if (small) rest.forEach(n => up(n, 14, 700)); rest.forEach(count);
  all.forEach((e, i) => { const d = 40 + Math.min(i, 10) * 100; front(e, d); wave($$(ROW, e).filter(x => x.offsetParent), d + 200); charts(e, d + 260); wait(() => { count(e); glow(e); $$('.card', e).forEach(glow) }, d + 60) });   /* figures and bars start when their box shows */
}

/* ---------- figures count up from zero ---------- */
const NUM = /^(\s*)([−\-+]?)(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:,(\d+))?(\s+[A-Za-z][A-Za-z ,.&()'·-]*|\s*(?:kr|SEK|%))?(\s*)$/;
const DATE = /^\s*\d+\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/, live = new WeakSet();
function count(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const found = [];
  while (n = w.nextNode()) if (/\d/.test(n.nodeValue) && !live.has(n) && !n.parentNode.closest('style,button,input,textarea,.fi,.drop,.btn,.seg,.sgt,.sg,.kp,.tim,.pgd,.pgn,.yl,.yl2,.xl,.xl2,.mb,.stq,.stepper,.code,.plate')) found.push(n);
  found.forEach(run);
}
function run(node) {
  const src = node.nodeValue, m = NUM.exec(src); if (!m) return mixed(node, src); if (DATE.test(src) || /^0\d|^\d{8}/.test(m[3])) return;   /* not dates, phone or company numbers */
  const sep = (m[3].match(/[ \u00a0\u202f]/) || [''])[0], dec = m[4] ? m[4].length : 0;
  const target = parseFloat(m[3].replace(/[ \u00a0\u202f]/g, '') + (dec ? '.' + m[4] : '')); if (!target) return;
  const fmt = v => { const s = v.toFixed(dec).split('.'); return m[1] + m[2] + (sep ? s[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s[0]) + (dec ? ',' + s[1] : '') + (m[5] || '') + m[6] };
  tick(node, src, q => fmt(target * q));
}
function tick(node, src, at) {
  const t0 = performance.now(); live.add(node); let shown = node.nodeValue = at(0);
  requestAnimationFrame(function step(now) {
    if (node.nodeValue !== shown) return live.delete(node);   /* the page changed this text itself */
    const p = Math.min(1, Math.max(0, now - t0) / 1200);
    shown = node.nodeValue = p < 1 ? at(1 - (1 - p) ** 3) : src;
    if (p < 1) requestAnimationFrame(step); else live.delete(node);
  });
}

/* only an amount at the start of the text, after a comma or dot, or after a currency; never dates, times, plates, ids, addresses or the length of the period */
const PART = /(^|[\s(−+·-])(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:,(\d+))?(?![\d:.,–#/-]*\d)(?=m\b|s\b|%|[\s,.)]|$)/g;
function mixed(node, src) {
  if (src.length > 70 || node.parentNode.closest('.live,.drop,.fi,.pn,.plt,.pl9,#ov')) return; const parts = []; let k = 0;
  const shape = src.replace(PART, (all, pre, n, dec, pos) => {
    const before = src.slice(0, pos + pre.length), after = src.slice(pos + all.length);
    if (!/(^|[,·↘↗]|\b(DKK|NOK|SEK|EUR|Total|time)|\d(m|h| min))[\s−+-]*$/.test(before)) return all;
    if (/^\s(\d|to\b)/.test(after) || /^\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|days\b|november|december)/i.test(after) || /^0\d/.test(n)) return all;
    parts.push([n, dec]); return pre + '\u0001' + (k++) + '\u0002';
  });
  if (!parts.length) return;
  tick(node, src, q => shape.replace(/\u0001(\d+)\u0002/g, (_, i) => {
    const [n, dec] = parts[i], sep = (n.match(/[ \u00a0\u202f]/) || [''])[0], v = (parseFloat(n.replace(/[ \u00a0\u202f]/g, '') + (dec ? '.' + dec : '')) * q).toFixed(dec ? dec.length : 0).split('.');
    return (sep ? v[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep) : v[0]) + (dec ? ',' + v[1] : '');
  }));
}

/* ---------- glow line, bars, rings, particles ---------- */
function glow(e) {
  if (!e.matches('.card') || e.dataset.eqg) return; e.dataset.eqg = 1;
  for (const c of ['eqg eqg-b', 'eqg']) { const s = document.createElement('span'); s.className = c; s.setAttribute('aria-hidden', 'true'); e.append(s); s.addEventListener('animationend', () => s.remove()) }
}
function charts(root, delay) {
  const old = $$('.m-gx,.m-gy,.m-arcs', root); old.forEach(e => e.classList.remove('m-gx', 'm-gy', 'm-arcs')); if (old.length) root.offsetWidth;   /* start again from empty */
  const go = (e, c, d) => { e.classList.add(c); e.style.animationDelay = (delay / 1000 + d).toFixed(2) + 's' };
  $$('.track>i,.tk>u,.stack>i,.stk>i,.pbar:not(.glow)>i,.brw i,.top3 em>u', root).forEach((e, i) => go(e, 'm-gx', Math.min(i, 9) * .1));
  $$('.bar,.bar0,.bz,.b0', root).forEach((e, i) => go(e, 'm-gy', i * .03));
  $$('circle[stroke-dasharray][transform]', root).forEach(e => go(e, 'm-arcs', 0));
  wait(() => $$('.bar', root).forEach(particles), delay + 1150);
}
function particles(bar) {
  if ($('.ptl', bar)) return; const h = bar.offsetHeight, w = bar.offsetWidth; if (h < 18 || w < 4) return;
  const box = document.createElement('span'), col = '#8FE6C3'; box.className = 'ptl'; box.setAttribute('aria-hidden', 'true');
  for (let i = Math.max(4, Math.min(18, Math.round(h * w / 700))); i--;) {
    const p = document.createElement('b'), s = (1.8 + Math.random() * 2.2).toFixed(1) + 'px', t = 2.2 + Math.random() * 2.2;
    p.style.cssText = `width:${s};height:${s};left:${(10 + Math.random() * 80).toFixed(0)}%;background:color-mix(in srgb,${col} 45%,#fff);box-shadow:0 0 5px ${col},0 0 11px ${col};--d:${h + 8}px;--x:${((Math.random() - .5) * w * .35).toFixed(1)}px;--o:${(.55 + Math.random() * .45).toFixed(2)};--t:${t.toFixed(2)}s;--w:${(-Math.random() * t).toFixed(2)}s`;
    box.append(p);
  }
  bar.append(box);
}

/* ---------- boxes appear one by one, further ones on scroll ---------- */
function isBox(e) {
  if (e.closest('.node,.rdo,.m-stage,svg')) return false;
  const r = e.getBoundingClientRect(); if (r.width < 120 || r.height < 56) return false;
  const c = getComputedStyle(e);
  if (c.position === 'fixed' || c.display === 'none' || parseFloat(c.borderTopLeftRadius) < 8) return false;
  return parseFloat(c.borderTopWidth) > 0 || parseFloat(c.borderLeftWidth) > 0 || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none';
}
function show(e, delay) {
  front(e, delay);
  e.style.visibility = ''; for (const c of e.children) blurIn(c, delay + 60); wave($$(ROW, e).filter(r => r.offsetParent), delay + 160);
  charts(e, delay + 120); wait(() => { count(e); glow(e) }, delay + 120);
}
function boxes(root) {
  let all = $$('div,section,article,li', root).filter(isBox); const set = new Set(all);
  all = all.filter(e => { let d = 0, p = e.parentElement; while (p && p !== root) { if (set.has(p)) d++; p = p.parentElement } return d <= 1 });
  const t0 = performance.now(); let queue = [], q = 0;
  const flush = () => {
    q = 0; const base = performance.now() - t0 < 600 ? 180 : 0, at = new Map(queue.map(e => [e, e.getBoundingClientRect()]));
    queue.sort((a, b) => Math.round(at.get(a).top / 40) - Math.round(at.get(b).top / 40) || at.get(a).left - at.get(b).left);
    queue.forEach((e, i) => show(e, base + Math.min(i, 14) * 90)); queue = [];
  };
  io = new IntersectionObserver(es => { for (const x of es) if (x.isIntersecting) { io.unobserve(x.target); queue.push(x.target) } if (queue.length && !q) q = requestAnimationFrame(flush) }, { threshold: .05 });
  for (const e of all) { e.style.visibility = 'hidden'; io.observe(e) }
}

/* ---------- Orbit View stage ---------- */
const make = (cls, css) => { const e = document.createElement('i'); e.className = cls; e.style.cssText = css || ''; e.setAttribute('aria-hidden', 'true'); return e };
const back = d => { const n = d.match(/-?[\d.]+/g), p = i => n[i] + ',' + n[i + 1]; return `M${p(6)} C${p(4)} ${p(2)} ${p(0)}` };
function stage(root, swap) {
  const svg = $('svg', root), orb = svg?.previousElementSibling, picked = svg && $('path[stroke-dasharray="6 6"]', svg); if (!picked) return;
  if (!swap) epoch = performance.now();
  root.classList.toggle('m-swap', swap); root.style.setProperty('--t0', (swap ? (epoch - performance.now()) / 1000 : 0).toFixed(2) + 's');
  svg.classList.add('m-stage'); orb.classList.add('m-stage', 'm-orb'); orb.style.background = orb.style.background.replace(/conic-gradient\((?:[^()]|\([^()]*\))*\),?\s*/, ''); orb.append(make('m-radar'));
  const group = (cls, items) => { const g = document.createElementNS(SVG, 'g'); g.setAttribute('class', cls); items.forEach(i => { if (Array.isArray(i)) { const c = document.createElementNS(SVG, 'circle'); ['cx', 'cy', 'r', 'fill', 'stroke', 'stroke-opacity'].forEach((k, j) => i[j] != null && c.setAttribute(k, i[j])); g.append(c) } else { if (!g.parentNode) i.before(g); g.append(i) } }); return g };
  group('m-slow', [$('circle[r="343"]', svg)]);
  group('m-rev', [$('circle[r="425"]', svg), [276, 529, 2.5, '#8fe6c3'], [-149, 104, 2, '#6fd8ec']]);
  $('.m-rev', svg).after(group('m-mid', [[-149, 529, 362, null, '#8fe6c3', .08], [213, 529, 3, '#8fe6c3']]));
  $('path[stroke="url(#gg)"]', svg).classList.add('m-gauge');
  $$('path[d*="A380,380"],text', svg).forEach(e => e.classList.add('m-arc'));
  picked.removeAttribute('stroke-dasharray'); picked.classList.add('m-flow');
  const d = picked.getAttribute('d'), end = d.match(/-?[\d.]+/g).slice(-2), fx = make('m-fx'), path = p => `offset-path:path('${p}')`;
  [[5, 0], [4, .8], [3, 1.6]].forEach(([s, w]) => fx.append(make('m-mote', `width:${s}px;height:${s}px;animation-delay:${w}s;${path(d)}`)));
  fx.append(make('m-dot', `left:${end[0]}px;top:${end[1]}px`));
  if (swap) fx.append(make('m-zap', path(back(d))));
  svg.after(fx); orb.after(make('m-ring m-wave'), make('m-ring m-wave w2')); if (swap) orb.after(make('m-ring m-rip'));
  $$('.node', root).forEach((n, i) => {
    if (n.style.borderColor || /solid/.test(n.style.border)) n.classList.add('m-on');
    if (!swap) { n.classList.add('m-fly'); n.style.animationDelay = (.3 + i * .08).toFixed(2) + 's'; n.addEventListener('animationend', e => { if (e.target === n && e.animationName === 'm-fly') n.classList.remove('m-fly') }) }
  });
  count($('.rdo', root));
}

/* ---------- called by app.js ---------- */
function page(root, prev, now) {
  later.splice(0).forEach(clearTimeout); io?.disconnect(); if (RM) return;
  const same = prev && prev.module === now.module && prev.view === now.view, orbit = !!$('.rdo', root), swap = same && orbit;
  if (orbit) stage(root, swap);
  if (!same) $$('.title,.ctl', root).forEach(e => up(e, 16, 900));
  if (swap) { const p = $('.panel,.pan', root); land(p, true); return }
  if (same) { const b = $('.body,main', root); if (b) { land(b, false); return } }
  boxes(orbit ? $('.panel,.pan', root) : root);
}
/* drawers slide in from the right, dialogs rise, both leave the same way */
let closing, bye = 0;
const move = d => d.matches('.drw') ? [{ transform: 'translateX(110%)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translateY(4%)' }, { opacity: 1, transform: 'none' }];
const time = d => ({ duration: d.matches('.drw') ? 450 : 300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
function open(ov, d, was) {
  clearTimeout(bye); closing = null; ov.classList.remove('shut'); if (RM) return;
  if (was && was === d.className) return list([...($('.db', d) || d).children]);
  if (!was) { ov.classList.add('pre'); ov.offsetWidth; ov.classList.remove('pre') }
  d.animate(move(d), { ...time(d), fill: 'backwards' }); wave(rowsIn(d), 220); charts(d, 300);
}
function close(ov, done) {
  const d = $('.in', ov).firstElementChild; if (!d || RM) return done(); if (closing === d) return; closing = d;
  ov.classList.add('shut'); d.animate(move(d).reverse(), time(d)); bye = setTimeout(() => { closing = null; ov.classList.remove('shut'); done() }, time(d).duration);
}
function nav(n, from) {
  const on = $('.on', n); if (!on) return; const at = e => [e.offsetLeft, e.offsetWidth], ind = make('m-ind'), put = p => { ind.style.width = p[1] + 'px'; ind.style.transform = `translateX(${p[0]}px)` };
  const prev = from && [...n.querySelectorAll('button')].find(b => b.textContent.trim() === from); n.prepend(ind);
  const to = () => at(on);
  if (prev && prev !== on && !RM) { put(at(prev)); ind.offsetWidth; put(to()) } else { ind.style.transition = 'none'; put(to()); ind.offsetWidth; ind.style.transition = '' }
  document.fonts?.ready.then(() => ind.isConnected && put(to()));
}
function menu(d, key) { [...d.children].forEach((a, i) => a.style.setProperty('--i', i)); if (!first.has(key)) { first.add(key); d.classList.add('first') } }
function menuOut(d) { if (RM) return d.remove(); d.classList.add('out'); setTimeout(() => d.remove(), 120) }
/* figures and charts of an open page changed */
function fresh(root) { if (RM) return; charts(root, 0); count(root); wave(rowsIn(root)) }
return { page, fresh, list, wave, count, open, close, nav, menu, menuOut };
})();
