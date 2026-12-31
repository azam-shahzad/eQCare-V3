/* Everything that drops down: lists, a single date, and the Custom period.
   PICK.list(button, options, current, choose)   options: text, {t: text, s: side text}, or groups {h, c: dot colour, o: [...]}
   PICK.date(button, 'D Mon YYYY', choose)       PICK.period(button, choice, cfg, choose)
   One is open at a time. It floats above the page, so scrolling boxes and drawers never cut it off. */
const PICK = (() => {
let box = null, btn = null, was = 0, onKey = null, onClick = null;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const zoom = () => parseFloat(document.querySelector('#stage').style.zoom) || 1;
/* some browsers report zoomed rects, some do not */
const ratio = () => { const h = document.querySelector('header'); return h.getBoundingClientRect().width / h.offsetWidth || 1 };
function close(back) {
  if (!box) return false; const b = box; box = null; btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus({ preventScroll: true }); btn = null;
  if (RM) b.remove(); else { b.classList.add('out'); setTimeout(() => b.remove(), 120) } return true;
}
function open(b, el, right) {
  close(); box = el; btn = b; b.setAttribute('aria-expanded', 'true'); el.style.zoom = zoom(); el.style.left = el.style.top = '0'; document.body.append(el); place(right); was = b.getBoundingClientRect().top;
}
function place(right) {
  const z = zoom(), k = ratio(), r = btn.getBoundingClientRect(), W = innerWidth / z, H = innerHeight / z, a = { l: r.left / k, r: r.right / k, t: r.top / k, b: r.bottom / k };
  const list = box.matches('.pkm'), h = list ? box.scrollHeight + 2 : box.offsetHeight, w = box.offsetWidth, below = H - a.b - 18, above = a.t - 18, up = h > below && above > below;
  const max = up ? above : below; if (list) { box.style.maxHeight = Math.min(480, max) + 'px'; box.classList.toggle('up', up) }
  const hh = list ? Math.min(h, 480, max) : h;
  box.style.left = Math.max(12, Math.min(W - w - 12, right || a.l + w > W - 12 ? a.r - w : a.l)) + 'px';
  box.style.top = Math.max(12, Math.min(H - hh - 12, up ? a.t - hh - 6 : a.b + 6)) + 'px';
}
const div = (c, h) => { const e = document.createElement('div'); e.className = c; e.innerHTML = h || ''; return e };
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
function list(b, options, cur, choose, head) {
  const d = div('pkm'), flat = [], item = o => { o = o.t ? o : { t: o }; flat.push(o); return `<div role="option" tabindex="-1" data-i="${flat.length - 1}" aria-selected="${o.t === cur}">${esc(o.t)}${o.s ? `<small>${esc(o.s)}</small>` : ''}</div>` };
  const plain = options.filter(o => !o.o), groups = options.filter(o => o.o), group = g => `<h4><i style="background:${g.c}"></i>${esc(g.h)}</h4>` + g.o.map(item).join('');
  let h = (head ? `<div class="top">${esc(head[0])}<small>${esc(head[1])}</small></div>` : '') + plain.map(item).join('');
  if (groups.length) { const n = groups.reduce((s, g) => s + g.o.length, 0), cols = groups.length > 3 ? [[groups[0], groups[1]], [groups[2]], [groups[3]]] : groups.map(g => [g]); h += '<div class="cols">' + cols.map(c => '<div>' + c.map(group).join('') + '</div>').join('') + '</div>'; d.style.width = (n > 14 ? 640 : 600) + 'px' }
  d.innerHTML = h; d.setAttribute('role', 'listbox'); d.setAttribute('aria-label', b.getAttribute('aria-label') || b.textContent.trim());
  if (!groups.length) d.style.minWidth = Math.max(190, b.getBoundingClientRect().width / ratio()) + 'px';
  open(b, d, b.closest('.flt,.r2,.hr,.sec'));
  const all = [...d.querySelectorAll('[role=option]')], at = all.find(e => e.getAttribute('aria-selected') === 'true') || all[0]; at?.focus({ preventScroll: true }); at?.scrollIntoView({ block: 'nearest' });
  onClick = t => { const o = t.closest('[role=option]'); if (!o) return; const v = flat[o.dataset.i]; close(true); choose(v.t, v) };
  onKey = e => {
    const i = all.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to != null) { e.preventDefault(); all[(to + all.length) % all.length].focus() }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) onClick(all[i]) }
    else if (/^\S$/.test(e.key)) { const n = all.length, f = all.find((_, k) => all[(i + 1 + k) % n].textContent.trim().toLowerCase().startsWith(e.key.toLowerCase())); if (f) all[(i + 1 + all.indexOf(f)) % n].focus() }
  };
}
const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], day = s => { const m = /(\d+) (\w{3}) (\d{4})/.exec(s); return eqPick.dn(+m[3], M.indexOf(m[2]), +m[1]) };
const text = n => { const d = eqPick.dt(n); return d.getUTCDate() + ' ' + M[d.getUTCMonth()] + ' ' + d.getUTCFullYear() };
function date(b, value, today, choose) {
  const w = div('pfw float day', '<div class="pfp" role="dialog" aria-label="Pick a date"></div>'), p = w.firstChild, sel = day(value); let v = eqPick.of('m', sel);
  const arrow = (k, l, d) => `<button type="button" class="pfp-x pfp-y" data-k="${k}" aria-label="${l}"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></button>`;
  const draw = f => {
    const a = eqPick.st('m', v), n = eqPick.dt(eqPick.en('m', v)).getUTCDate(), col = (eqPick.dt(a).getUTCDay() + 6) % 7 + 1;
    p.innerHTML = `<div class="pfp-n">${arrow(-1, 'Previous month', 'M8.500 3.500L5 7l3.500 3.500')}<b aria-live="polite">${text(a).slice(2)}</b>${arrow(1, 'Next month', 'M5.500 3.500L9 7l-3.500 3.500')}</div><div class="pfp-w" aria-hidden="true">${'Mo Tu We Th Fr Sa Su'.split(' ').map(x => `<span>${x}</span>`).join('')}</div><div class="pfp-d">` +
      Array.from({ length: n }, (_, k) => { const u = a + k; return `<button type="button" data-u="${u}"${k ? '' : ` style="grid-column:${col}"`}${u === sel ? ' class="sel"' : ''}${u === today ? ' aria-current="date"' : ''}${u < today ? ' disabled' : ''} aria-label="${text(u)}">${k + 1}</button>` }).join('') + '</div>';
    if (f) p.querySelector(f)?.focus({ preventScroll: true });
  };
  draw(''); open(b, w); p.querySelector('.sel')?.focus({ preventScroll: true });
  onClick = t => { const k = t.closest('[data-k]'), u = t.closest('[data-u]'); if (k) { v += +k.dataset.k; draw(`[data-k="${k.dataset.k}"]`) } else if (u) { close(true); choose(text(+u.dataset.u)) } };
  onKey = arrows(p, '.pfp-d button:not(:disabled)');
}
/* arrow keys walk through the days */
const arrows = (p, sel) => e => { const s = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key], all = [...p.querySelectorAll(sel)].filter(x => x.offsetParent), i = all.indexOf(document.activeElement); if (s && i >= 0) { e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, i + s))].focus() } };
function period(b, choice, cfg, choose) {
  const w = div('pfw float', '<div class="pfp" role="dialog" aria-label="Custom period"></div>'), p = w.firstChild, d = eqPick.open(choice, cfg);
  eqPick.draw(p, d, cfg); open(b, w, true); p.querySelector('[data-pft="' + d.m + '"]').focus({ preventScroll: true });
  onClick = t => { const r = eqPick.click(t, d, cfg); if (r === 'close') close(true); else if (r === 'apply') { close(true); choose({ m: d.m, a: d.a, b: d.b }) } else if (r) { eqPick.draw(p, d, cfg, r); place(true) } };
  onKey = arrows(p, '.pfp-d button:not(:disabled)');
}
/* before app.js sees the event */
document.addEventListener('click', e => {
  if (!box) return; if (box.contains(e.target)) { e.stopPropagation(); onClick(e.target); return }
  const again = btn.contains(e.target); if (again || e.target.closest?.('#ov') && !e.target.closest('.drop')) { e.stopPropagation(); e.preventDefault() } close(again);
}, true);
document.addEventListener('keydown', e => {
  if (!box) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return }
  if (e.key === 'Tab') { if (box.matches('.pkm')) { e.preventDefault(); close(true) } else { const f = [...box.querySelectorAll('button:not(:disabled)')].filter(x => x.offsetParent), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus() } } e.stopPropagation(); return }
  onKey?.(e); e.stopPropagation();
}, true);
document.addEventListener('scroll', e => { if (box && e.target !== box && !box.contains(e.target) && Math.abs(btn.getBoundingClientRect().top - was) > 4) close() }, true);
addEventListener('resize', () => close());
return { list, date, period, close, get open() { return !!box } };
})();
