/* eQ Care V3 prototype. SCREENS and HEADER come from js/screens.js (built from /screens). */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $('#stage'), view = $('#view'), txt = e => e.textContent.replace(/\s+/g, ' ').trim();
let status = '', query = '', page = null, pops = [], timer = null, zoom = 1, pin = '', last, tests = {}, place = 'Main site';
const store = { get v() { try { return localStorage.eqView || 'classic' } catch { return 'classic' } }, set v(x) { try { localStorage.eqView = x } catch {} } };
const orbit = () => store.v === 'orbit';
const home = m => HOME[m][orbit() ? 1 : 0];

/* ---------- routing: #to-page--popup--popup ---------- */
const behind = id => { const k = Object.keys(BEHIND).filter(k => id.startsWith(k)).sort((a, b) => b.length - a.length)[0]; return k ? BEHIND[k] : home(SCREENS[id].module) };
function url(p, o = []) { return '#to-' + [p, ...o].join('--') }
function go(p, o = []) { const h = url(p, o); if (location.hash !== h) history.pushState(null, '', h); render() }
function render() {
  last = location.hash;
  let ids = location.hash.replace(/^#(to-)?/, '').split('--').filter(i => SCREENS[i]);
  if (!ids.length) ids = [home('dashboard')];
  if (SCREENS[ids[0]].kind !== 'page') ids.unshift(behind(ids[0]));
  closeMenu();
  if (page !== ids[0]) showPage(ids[0]);
  pops = ids.slice(1).filter(i => SCREENS[i].kind !== 'page');
  showPop();
}
function showPage(id) {
  const s = SCREENS[id], prev = SCREENS[page]; page = id; pin = status = query = ''; tests = {}; clearInterval(timer);
  if (s.view !== 'any') store.v = s.view;
  for (const l of $$('link[data-css]')) l.media = l.dataset.css === s.css ? 'all' : 'not all';
  view.innerHTML = s.html; document.title = s.title + ' · eQ Care';
  nav(s.module); prepare(view); fluid(view); size(); scrollTo(0, 0);
  if (id === 'bookings' || id === 'bookings-orbit-all') upcoming();
  if (s.module === 'console') at(place);
  if (/dashboard|reports/.test(s.module) && !/empty/.test(id)) { DATA.hold(view); DATA.apply(view, s.module) }
  if (/audit|bookings/.test(s.module) && !/-(empty|filter)$/.test(id) && $('.seg.f', view) && DATA.PERIOD[s.module].r !== '30 days') within(s.module);
  MOTION.page(view, prev, s);
  if (id === 'console-wash') wash();
  if (id === 'console-done' && sec) done();
}
/* Review and Start early speak about the booking whose button was pressed */
let chosen = null;
function about(box) {
  if (!chosen || !/^console-(review|start-early)$/.test(pops.at(-1))) return;
  const c = chosen.children, own = e => e.firstChild.nodeValue.trim(), [day, time] = own(c[4]).replace(/^[A-Z][a-z]{2} /, '').split(', '), [who, what] = $$('.vh p', box), bd = $('.bd', box), plus = $('.cap', c[3]);
  bd.textContent = bd.textContent.replace(/\d{1,2} [A-Z][a-z]{2} \d{4}, \d\d:\d\d/, `${day} ${/Jan/.test(day) ? 2027 : 2026}, ${time}`);
  $('.vh b', box).textContent = txt(c[1]); who.textContent = txt($('.nmx', c[2])); what.textContent = [own(c[3]), plus && txt(plus).replace('+ ', ''), txt($('.cap', c[4])).split(',')[0]].filter(Boolean).join(', ');
}
function showPop() {
  const ov = $('#ov'), id = pops.at(-1); document.body.style.overflowY = id ? 'hidden' : '';
  const box = $('.in', ov), was = ov.hidden || ov.matches('.shut') ? '' : box.firstElementChild?.className; if (!id) { if (!ov.hidden) MOTION.close(ov, () => { ov.hidden = true; box.innerHTML = '' }); return }
  ov.hidden = false; box.innerHTML = SCREENS[id].html; POPUP.dress(box.firstElementChild); about(box); prepare(box); sizePop(); ov.scrollTop = 0;
  const d = box.firstElementChild; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', SCREENS[id].title); d.tabIndex = -1; d.style.outline = 'none'; d.focus({ preventScroll: true });
  MOTION.open(ov, d, was);
}

/* ---------- same scaling as eQ Business: fits the window's height, stretches to its width ---------- */
function size() {
  document.documentElement.classList.toggle('fit', innerWidth >= 864);   /* narrower windows scroll sideways and keep the scrollbar */
  zoom = Math.max(.6, Math.min(document.documentElement.clientWidth / 1440, innerHeight / 900));
  const h = innerHeight / zoom, fixed = $('.scr,main,.imp>.body', view), css = document.documentElement.style;
  stage.style.zoom = zoom;
  if (page) stage.style.height = (fixed ? h : Math.max(SCREENS[page].h, h)) + 'px';
  css.setProperty('--h', h + 'px'); css.setProperty('--w', Math.max(1440, document.documentElement.clientWidth / zoom) + 'px'); sizePop();
}
/* the boxes under an Orbit View heading scroll on their own; charts stretch with their box */
function fluid(root) {
  const main = $('main', root); if (main) main.before(...$$('.title,.ctl', main));
  const body = $('.imp>.body', root), m = $('.imp>.mnu', root); if (body && m) { m.style.left = m.offsetLeft + 'px'; m.style.top = m.offsetTop - body.offsetTop + 'px'; body.append(m) }   /* an open menu moves with its button */
  const p = $('.panel,.pan', root);
  if (p) { const s = document.createElement('div'), all = [...p.children], from = all.findIndex(e => e.matches('.sec')) + 1; s.className = 'scr'; s.append(...all.slice(from)); p.append(s) }
  for (const c of $$('.ch,.pl0', root)) {
    const w0 = parseFloat(c.style.width) || (SCREENS[page].view === 'orbit' ? 782 : 727), a = parseFloat($('.gl2', c)?.style.left) || 40;
    const at = [...c.children].filter(e => e.style.left && !e.matches('.gl2')).map(e => { const mid = /matrix/.test(getComputedStyle(e).transform) ? 0 : e.offsetWidth / 2; return [e, (parseFloat(e.style.left) + mid - a) / (w0 - a), mid] });
    for (const [e, k, mid] of at) e.style.left = `calc(${a - mid}px + (100% - ${a}px) * ${k.toFixed(4)})`;
    for (const e of $$('.gl2', c)) e.style.width = `calc(100% - ${a}px)`;
  }
}
function sizePop() {
  const box = $('#ov .in'), d = box.firstElementChild; if (!d) return;
  const vh = innerHeight / zoom; box.style.zoom = zoom;
  if (d.classList.contains('drw')) { d.style.top = '16px'; d.style.height = Math.max(480, vh - 32) + 'px'; box.style.height = vh + 'px' }
  else { const h = d.offsetHeight; d.style.setProperty('top', Math.max(24, (vh - h) / 2) + 'px', 'important'); box.style.height = Math.max(vh, h + 48) + 'px' }
}

/* ---------- header ---------- */
function nav(m) {
  const n = $('header nav'), from = $('button.on', n)?.textContent.trim(); n.innerHTML = '';
  for (const [g, items] of Object.entries(NAV)) {
    const on = items.some(i => i[0] === m), b = document.createElement('button'), one = items.length === 1;   /* a single page needs no menu */
    b.innerHTML = (on ? '<img src="assets/navdot.svg" width="6" height="6" alt="">' : '') + (one ? items[0][1] : g + '<img src="assets/chev.svg" width="12" height="12" alt="">');
    b.className = on ? 'on' : ''; if (one) { b.onclick = () => go(home(items[0][0])); n.append(b); continue } b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.onclick = e => { e.stopPropagation(); const open = b.getAttribute('aria-expanded') === 'true'; closeMenu(); if (!open) menu(b, items, m) };
    n.append(b);
  }
  MOTION.nav(n, from);
}
function menu(b, items, m) {
  const d = document.createElement('div'); d.className = 'menu'; b.setAttribute('aria-expanded', 'true');
  d.innerHTML = items.map(([id, t]) => `<a href="${url(id === 'console' && !signed ? 'console-pin' : home(id))}" class="${id === m ? 'cur' : ''}">${t}</a>`).join('');
  $('header').append(d); MOTION.menu(d, txt(b)); d.style.left = (b.getBoundingClientRect().left - $('header').getBoundingClientRect().left) / ratio() + 'px'; $('a', d).focus();
}
/* some browsers report zoomed rects, some do not */
const ratio = () => $('header').getBoundingClientRect().width / $('header').offsetWidth || 1;
function closeMenu() { PICK.close(); $$('.menu:not(.out)').forEach(MOTION.menuOut); $$('header nav button[aria-haspopup]').forEach(b => b.setAttribute('aria-expanded', 'false')) }
let signed = false;

/* ---------- clicks ---------- */
const CLICK = '.mb,.new,.cta,.btn:not(.srch),.node,.seg span,.sgt span,.sg span,.nop,.kp span,.bak,.xx,.tog,.bxk,.pick,.stq span,.chk,.pgd em,.pgn em,.a1:not(.th),.e1:not(.th),.s5>div,.imp2';
const find = (rules, t, root) => { for (const [sel, re, to] of rules || []) { const e = t.closest(sel); if (e && root.contains(e) && (!re || re.test(txt(e)))) return [to, e] } };
const byPrefix = id => Object.keys(FLOW).filter(k => id === k || (k.endsWith('-') && id.startsWith(k))).sort((a, b) => b.length - a.length).flatMap(k => FLOW[k]);
function prepare(root) {
  const popup = root !== view, id = popup ? pops.at(-1) : page;
  for (const e of $$(CLICK, root)) mark(e);
  const rules = popup ? byPrefix(id) : [...byPrefix(id), ...(FLOW[SCREENS[id].module] || [])];
  for (const [sel, re] of rules) for (const e of $$(sel, root)) if (!re || re.test(txt(e))) mark(e);
  $$('.seg.v span', root).forEach((e, i) => e.setAttribute('aria-label', i % 2 ? 'Classic View' : 'Orbit View'));
  $$('.xx', root).forEach(e => e.setAttribute('aria-label', 'Close'));
  $$('.tog', root).forEach(e => { e.setAttribute('role', 'switch'); e.setAttribute('aria-checked', !/\b(f|off)\b/.test(e.className)); e.style.cursor = 'pointer' });
  for (const i of $$('img[src$="chev.svg"]', root)) drop0(i.parentNode, 'listbox');
  for (const e of $$('.fi', root)) if ($('img[src$="cal.svg"]', e)) drop0(e, 'dialog');
  for (const e of $$('.seg.f:not(.fl) span', root)) if ($('img[src$="cal.svg"]', e)) drop0(e, 'dialog');
  $$('.pgd em,.pgn em', root).forEach((e, i) => e.setAttribute('aria-label', i % 2 ? 'Next page' : 'Previous page'));
}
const drop0 = (e, kind) => { mark(e); e.classList.add('drop'); e.setAttribute('aria-haspopup', kind); e.setAttribute('aria-expanded', 'false') };
function mark(e) { if (e.matches('.x')) { e.setAttribute('aria-disabled', 'true') } if (!e.hasAttribute('role')) { e.setAttribute('role', 'button'); e.tabIndex = 0 } }

function run(target, el) {
  for (const t of target.split(' | ')) {
    if (t.startsWith('toast:')) toast(t.slice(6));
    else if (t === 'csv') csv();
    else if (t === 'check') check(el);
    else if (t === 'menu') { const v = txt(el), k = $$('.flt .drop', view).findIndex(b => own(b) === 'All records' || own(b) === 'All types'); go(SCREENS[page].module); choose($$('.flt .drop', view)[k], v) }
    else if (t === 'copy') { const f = $('input', el.parentNode)?.value || $('.code', el.closest('.card'))?.textContent; navigator.clipboard?.writeText(f || '').then(() => toast('Copied.'), () => toast('Your browser blocked copying.')) }
    else if (t === '-') go(page, pops.slice(0, -1));
    else if (t === '--') go(page);
    else if (t[0] === '+') go(page, [...pops, t.slice(1)]);
    else if (t[0] === '=') go(page, [...pops.slice(0, -1), t.slice(1)]);
    else if (t[0] === '@') go(home(t.slice(1)));
    else go(t);
  }
}
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return;
  if (t.closest('#find')) return;
  if (!t.closest('.menu')) closeMenu();
  if (t.closest('header')) return header(t);
  const ov = t.closest('#ov');
  if (ov) { if (t === ov || t.matches('.in')) return run('-'); return hit(t, $('.in', ov), pops.at(-1), true) }
  if (t.closest('#view')) hit(t, view, page, false);
});
function header(t) {
  const h = $$('header .hr .btn'), i = h.indexOf(t.closest('.btn'));
  if (t.closest('.logo,.nm')) go(home('dashboard'));
  else if (t.closest('.hl .btn')) { store.v = 'orbit'; go(home(SCREENS[page].module)) }
  else if (i === 0) drop(h[0], page, false);
  else if (i === 1) finder(); else if (i === 2) go(home('settings'));
  else if (i === 3) PICK.list(h[3], DROPS.ALERTS.map(([t, to, s]) => ({ t, s, to })), null, (t, o) => go(home(o.to)), ['Notifications', 'What needs attention']);
  else if (i === 4) PICK.list(h[4], [{ t: 'Company settings', to: 'settings' }, { t: 'Team', to: orbit() ? 'settings-orbit-team' : 'settings-team' }, { t: 'Sign out of the console', to: 'console-pin' }], null, (t, o) => { if (o.to === 'console-pin') signed = false; go(o.to) }, ['Alex Berg', 'Admin at eqCare']);
}
function hit(t, root, id, popup) {
  const el = s => { const e = t.closest(s); return e && root.contains(e) ? e : null }; let e;
  if (t.matches('input,textarea') || el('.srch')) { el('.srch')?.querySelector('input').focus(); return }
  if (el('.x')) return;
  /* controls that keep their own state */
  if (el('.mpt.auto .mb')) return again();
  if (!popup && (e = el('.seg.f:not(.fl) span'))) return period(e);
  if (e = el('.seg.s span')) { DATA.P.cur = txt(e); return figures() }
  if (e = el('.drop')) return drop(e, id, popup);
  if (e = el('.seg.v span')) { const o = [...e.parentNode.children].indexOf(e) === 0; return swap(o) }
  if (e = el('.node')) { const m = SCREENS[id].module; return go(`${m}-orbit-${ORBIT[m][$$('.node', root).indexOf(e)]}`) }
  if (e = el('.kp span')) return key(e);
  if (e = el('.tog')) { const on = e.getAttribute('aria-checked') !== 'true'; e.setAttribute('aria-checked', on); e.classList.remove('f', 'off'); e.classList.toggle('off0', !on); return }
  if (e = el('.stq span')) return extra(e);
  if (id === 'console-wash' && (e = el('.run .mb'))) return pause(e);
  if ((e = el('.chk,.rx p,.ad p,.tg p')) && !el('.mb')) { check($('i,.bxk', e)); if (id === 'booking-new') DROPS.total(root); return }
  if (!popup) chosen = el('.row.c');
  const r = find(byPrefix(id), t, root) || (!popup && find(FLOW[SCREENS[id].module], t, root));
  if (r) return run(r[0], r[1]);
  if (e = el('.bxk')) return check(e);
  if (e = el('.sgt span,.sg span,.seg span,.s5>div')) return seg(e, id, popup);
  if (!popup) {
    if (e = el('.iv:not(.th)')) return run('+' + invoice(txt(e)));
    if (e = el('.a1:not(.th)')) { const s = txt(e); return run(/Invoice/.test(s) ? '+audit-invoice-details' : /Add-on/.test(s) ? '+audit-addon-details' : '+audit-booking-details') }
    if (e = el('.e1:not(.th)')) return run(/Skipped/.test(txt(e)) ? '+email-skipped-details' : '+email-sent-details');
    if (SCREENS[id].module === 'services' && el('.mb') && (e = el('.svc,.row'))) return run(/Privat|premium|Private/i.test(txt(e)) ? '+service-private' : '+service-edit');
    if (/-filter$/.test(id) && !el('.mnu')) return go(SCREENS[id].module);
  }
  const a = find(popup ? ALL_POPUPS : ALL_PAGES, t, root); if (a) run(a[0], a[1]);
}
const invoice = s => /Draft/.test(s) ? 'invoice-draft' : /Ready/.test(s) ? 'invoice-ready' : /Void/.test(s) ? 'invoice-void' : /Paid/.test(s) ? 'invoice-paid' : 'invoice-sent';
function swap(o) {
  const s = SCREENS[page]; if ((s.view === 'orbit') === o) return; store.v = o ? 'orbit' : 'classic';
  const p = PAIRS.find(p => p[o ? 0 : 1] === page); go(p ? p[o ? 1 : 0] : home(s.module));
}
function check(i) {
  if (!i) return; const on = !i.classList.contains('o'); i.classList.toggle('o', on);
  if (i.matches('.chk i')) { i.style.background = on ? '#8fe6c3' : ''; i.style.borderColor = on ? '#8fe6c3' : '' }
  i.innerHTML = on ? '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#0f1518" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 6.300 2.400 2.400 4.600-5"/></svg>' : '';
  i.style.display = 'grid'; i.style.placeItems = 'center';
}
function seg(e, id, popup) {
  const name = txt(e).replace(/\s*\d+$/, ''), m = SCREENS[id].module;
  const set = popup && id.startsWith('site-') ? TABS.site : /^company-/.test(id) ? TABS.company : /^person-/.test(id) ? TABS.person : TABS[m];
  const names = [...e.parentNode.children].map(x => txt(x).replace(/\s*\d+$/, ''));
  if (set && set[name] && names.every(n => set[n])) return popup ? run('=' + set[name].slice(1)) : go(set[name]);
  const c = e.parentNode.matches('.s5') ? 'sel' : e.parentNode.matches('.seg') ? 'on' : 'o';
  for (const x of e.parentNode.children) x.classList.toggle(c, x === e);
  if (!popup) { status = /^all/i.test(txt(e)) ? '' : txt(e).match(/^[A-Za-z-]+/)[0]; filter() }
}

/* ---------- search and status filter work on the rows that are on the page ---------- */
view.addEventListener('input', e => { if (e.target.matches('.q')) { query = e.target.value.trim().toLowerCase(); filter(true) } });
const foot = new WeakMap();
function filter(typing) {
  const rows = $$('.row:not(.th),.svc', view), shown = []; let n = 0;
  const scope = $$('.card', view).filter(c => $('.row.th', c)).at(-1), list = scope && !$('.svc', view) ? $$('.row:not(.th)', scope) : rows, all = Object.values(tests).filter(Boolean);
  const st = { Scheduled: 'Scheduled|Waiting', Services: 'Service', Add: 'Add-on' }[status] || status;
  for (const r of list) {
    const s = txt(r), ok = (!r.dataset.next || !!tests.next || status === 'Scheduled') && (!query || s.toLowerCase().includes(query)) && (!st || !/Wash|Maintenance/.test(st) && new RegExp(st, 'i').test(s) || /Wash|Maintenance/.test(st) && /mainten|oil|service/i.test(s) === (st === 'Maintenance')) && all.every(f => f === true || f(r));
    r.hidden = !ok; n += ok; if (ok) shown.push(r);
  }
  typing ? MOTION.list(shown) : (MOTION.wave(shown), shown.forEach(MOTION.count)); $$('.nores,.mpt.auto', scope || view).forEach(e => e.remove());
  const f = scope && $('.pgd', scope), on = query || status || all.length;
  if (f) { if (!foot.has(f)) foot.set(f, f.innerHTML); f.innerHTML = on ? `<span>Showing ${n ? '1–' + n : 0} of ${n}</span><div><em class="x">‹</em>Page 1 of 1<em class="x">›</em></div>` : foot.get(f) }
  if (!n && list.length) {
    const d = document.createElement('div'), last = list.at(-1), plain = last.matches('.svc') || SCREENS[page].module === 'dashboard'; d.className = plain ? 'nores' : 'mpt auto'; d.style.gridColumn = '1/-1';
    if (plain) d.textContent = 'Nothing on this page matches.';
    else { d.innerHTML = '<h3>Nothing matches</h3><p>Try clearing filters or broadening your search.</p><span class="mb">Clear filters</span>'; mark($('.mb', d)) }
    last.after(d);
  }
}
/* back to the page as designed */
function again() { const p = page; page = null; showPage(p) }

/* ---------- dropdowns, dates and periods: options are in drops.js, the menus in pick.js, the figures in data.js ---------- */
const label = b => [...b.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim()) || b.lastChild;
const own = b => label(b).textContent.replace(/\s+/g, ' ').trim();
function drop(b, id, popup) {
  if (b.getAttribute('aria-haspopup') === 'dialog') return PICK.date(b, own(b), DATA.REP, v => { label(b).nodeValue = v });
  const o = DROPS.options(b, id, SCREENS[id].module, popup, popup ? $('#ov') : view); if (!o) return;
  PICK.list(b, o.list, own(b), v => choose(b, v, o, id, popup));
}
function choose(b, v, o, id = page, popup = false) {
  o ||= DROPS.options(b, id, SCREENS[id].module, popup, view); if (!o || own(b) === v) return;
  if (o.key != null && !popup && /-(empty|filter)$/.test(page)) { const k = $$('.flt .drop', view).indexOf(b); go(page.replace(/-(empty|filter)$/, '')); return choose($$('.flt .drop', view)[k], v) }
  label(b).nodeValue = v; b.classList.remove('plh'); b.classList.add('set');
  if (o.role) { b.setAttribute('aria-label', 'Role: ' + v); if (v !== 'Admin') { go(signed ? home('console') : 'console-pin'); toast('A wash operator only sees the console.') } else toast('Admin sees every module.') }
  else if (o.site) { DATA.P.site = v; figures() }
  else if (o.console) { place = v; if (/pin/.test(page)) return; if (/queue|orbit/.test(page)) again(); else go(home('console')) }
  else if (o.saved) toast('Preview only. Nothing was saved.');
  else if (o.key != null) { tests[o.key] = o.test(v); filter() }
  else if (id === 'booking-new') { const c = o.form === 'Company' && DROPS.COMPANY[v.split(', ')[0]]; if (c) $('#ov input[aria-label="Vehicle"]').value = c[1]; DROPS.total($('#ov')) }
}
function figures() { DATA.apply(view, SCREENS[page].module); if (query || status) filter(); MOTION.fresh(view) }
/* one period filter for every module: 7 days, 30 days, Custom */
function period(e) {
  const m = SCREENS[page].module, p = DATA.PERIOD[m], i = [...e.parentNode.children].indexOf(e), use = (r, c) => {
    p.r = r; if (c) p.c = c;
    if (/-(empty|filter)$/.test(page)) return go(page.replace(/-(empty|filter)$/, ''));
    m === 'dashboard' || m === 'reports' ? figures() : within(m);
  };
  if (i < 2) return use(['7 days', '30 days'][i]);
  PICK.period(e, p.r === 'custom' ? p.c : null, DATA.cfg(m), c => use('custom', c));
}
/* Audit log and Bookings: keep the rows of the chosen days */
function within(m) {
  const p = DATA.PERIOD[m], r = DATA.span(m), t = $('.title p', view); DATA.paint(view, m);
  tests.period = p.r === '30 days' ? null : e => { const d = DATA.dayIn(txt(e)); return d >= r.a && d <= r.b }; tests.next = m === 'bookings' && r.b > DATA.DASH;
  if (m === 'audit' && t) t.textContent = `${r.name}, newest first. Entries can’t be edited.`;
  filter(); if (page) MOTION.fresh(view);
}
/* bookings that are still to come, shown for a custom period that goes past today, and under Scheduled */
function upcoming() {
  const first = $('.row.b:not(.th)', view), short = SCREENS[page].view === 'orbit'; if (!first) return;
  DROPS.UPCOMING.slice().reverse().forEach(([who, plate, what, day, time, sum]) => {
    const r = first.cloneNode(true), c = r.children, set = (e, t) => { label(e).nodeValue = t }; r.hidden = true; r.dataset.next = 1;
    set(c[0], who); set(c[1], plate); c[2].textContent = what; set(c[3], short ? day.replace(' 2026', '') : day); $('.cap', c[3]).textContent = time; set(c[4], sum); set(c[5], 'Scheduled'); c[5].style.color = '#f2c94c'; first.parentNode.insertBefore(r, first);
  });
}
/* the console of another site: nothing is booked there */
function at(name) {
  const b = $('.r2 .drop', view); if (b) label(b).nodeValue = name; if (name === 'Main site' || !/queue|orbit/.test(page)) return;
  const box = $('.scr', view) || $('.body', view), d = document.createElement('div'); for (const e of box.children) e.hidden = true;
  d.className = 'g card'; d.innerHTML = '<div class="mpt auto"><h3></h3><p>New bookings for this site show up here.</p></div>'; $('h3', d).textContent = 'Nothing is booked at ' + name; box.append(d);
  const h = $('.rdo h4', view); if (h) { h.textContent = '0'; $$('.rdo>div', view).forEach((e, i) => { e.textContent = i ? '' : 'Nothing booked' }) }
}
function csv() {
  const rows = $$('.row', view).map(r => [...r.children].map(c => '"' + txt(c).replace(/"/g, '""') + '"').join(','));
  if (!rows.length) return toast('Open Services, Customers or Operators to export a table.');
  if (self !== top) return toast('CSV download works in the full site, not in this preview.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.join('\n')], { type: 'text/csv' })); a.download = page + '.csv'; a.click(); URL.revokeObjectURL(a.href); toast('CSV downloaded.');
}

/* ---------- console ---------- */
function key(e) {
  const k = txt(e); if (k === 'Clear') pin = ''; else if (/^\d$/.test(k)) pin += k; else pin = pin.slice(0, -1);
  $$('.dts i', view).forEach((d, i) => d.classList.toggle('f', i < pin.length));
  if (pin.length === 6) setTimeout(() => {
    if (page === 'console-pin-pick') go('console-pin-confirm'); else if (page === 'console-pin-confirm') { go('console-pin'); toast('PIN set. Sign in with it.') } else if (page === 'console-pin') { signed = true; go(home('console')) }
  }, 220);
}
let sec, run0;
function wash() { sec = 18 * 60 + 45; run0 = true; timer = setInterval(() => { if (!run0) return; sec++; $('.tim', view).textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); $('.pbar', view).style.setProperty('--p', Math.min(100, sec / 12) + '%') }, 1000) }
/* the finished screen shows the time the timer really stopped at */
function done() {
  const m = Math.max(1, Math.ceil(sec / 60)), d = m - 20; $('.tk9 b', view).textContent = m + ' min'; $('.ring', view).setAttribute('aria-label', `Took ${m} min of 20 expected`);
  $('.tk9 span', view).textContent = d ? Math.abs(d) + ' min ' + (d < 0 ? 'under' : 'over') + ' the expected 20' : 'Right on the expected 20'; $('.arc', view).style.setProperty('--a', Math.min(100, m * 5));
}
function pause(b) { run0 = !run0; b.textContent = run0 ? 'Pause' : 'Resume'; $('.pbar', view).classList.toggle('still', !run0); const s = $('.run .st', view); s.lastChild.textContent = run0 ? 'Wash running' : 'Paused' }
function extra(e) {
  const q = e.parentNode, b = $('b', q), n = Math.max(0, parseInt(b.textContent) + (e === q.firstElementChild ? -5 : 5)); b.textContent = n + ' min';
  $('b', q.previousElementSibling).textContent = n ? n + ' extra minutes' : 'No extra time';
}

/* ---------- screen finder ---------- */
function finder() {
  if ($('#find')) return; const d = document.createElement('div'); d.id = 'find';
  d.innerHTML = '<div role="dialog" aria-label="Find a screen"><input placeholder="Find a screen" aria-label="Find a screen"><ul></ul></div>'; document.body.append(d);
  const inp = $('input', d), names = Object.fromEntries(Object.values(NAV).flat());
  const draw = () => {
    const q = inp.value.toLowerCase().split(/\s+/); let last = '';
    $('ul', d).innerHTML = Object.values(NAV).flat().flatMap(([m]) => Object.entries(SCREENS).filter(([, s]) => s.module === m)).filter(([, s]) => q.every(w => (names[s.module] + ' ' + s.title + ' ' + s.view).toLowerCase().includes(w))).map(([id, s]) => (s.module !== last ? `<h4>${names[last = s.module]}</h4>` : '') + `<li><a href="${url(id)}" data-id="${id}">${s.title}<span>${s.kind !== 'page' ? 'Popup' : s.view === 'orbit' ? 'Orbit View' : s.view === 'classic' ? 'Classic View' : 'Both views'}</span></a></li>`).join('') || '<li class="nores">No screen has that name.</li>'
  };
  draw(); inp.oninput = draw; inp.focus();
  d.onclick = e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); d.remove(); go(a.dataset.id) } else if (e.target === d) d.remove() };
  d.onkeydown = e => { if (e.key === 'Enter' && e.target === inp) $('a', d)?.click() };
}

/* the wheel works over the header and title too */
addEventListener('wheel', e => { const b = $('main,.imp>.body', view); if (b && !pops.length && !e.ctrlKey && !e.target.closest('main,.body,.pkm,.pfw,.menu,#ov,#find')) b.scrollTop += e.deltaY }, { passive: true });

/* ---------- keyboard, toast, start ---------- */
addEventListener('keydown', e => {
  const typing = e.target.matches?.('input,textarea');
  if (e.key === 'Escape') { if ($('#find')) $('#find').remove(); else if ($('.menu:not(.out)')) closeMenu(); else if (pops.length) run('-'); return }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button],[role=switch]')) { e.preventDefault(); e.target.click(); return }
  if (!typing && e.key === '/') { e.preventDefault(); finder(); return }
  if (!typing && $('.kp', view) && !pops.length) { if (/^\d$/.test(e.key)) key($$('.kp span', view).find(s => txt(s) === e.key)); if (e.key === 'Backspace') key($$('.kp span', view).at(-1)) }
  if (e.key === 'Tab' && pops.length) { const f = $$('#ov [tabindex="0"],#ov input,#ov textarea'), i = f.indexOf(document.activeElement); if (f.length && (e.shiftKey ? i <= 0 : i === f.length - 1)) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus() } }
});
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2800) }
$('#head').outerHTML = HEADER;
$$('header .hr .btn').forEach((b, i) => { b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', ['Role: Admin', 'Find a screen', 'Settings', 'Notifications', 'Account'][i]); if (i === 0) drop0(b, 'listbox'); if (i > 2) { b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false') } });
$$('header .hl .btn').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0 });
addEventListener('resize', size);
const sync = () => { if (last !== location.hash) render() }; addEventListener('popstate', sync); addEventListener('hashchange', sync); render();
})();
