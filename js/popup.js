/* Popups, same build as eQ Business: a header (title, line under it, Expand, Close), a body that scrolls, a footer with the
   buttons. Anything you fill in slides in from the right; a yes/no question stays a small box in the middle. */
const POPUP = (() => {
const X = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
const icon = d => `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const IN = icon('M9.5 2.5h4v4M13.5 2.5L9 7M6.5 13.5h-4v-4M2.5 13.5L7 9'), OUT = icon('M13.5 6.5h-4v-4M9.5 6.5l4-4M2.5 9.5h4v4M6.5 9.5l-4 4');
const KEY = 'eqcWide', el = (c, t = 'div') => Object.assign(document.createElement(t), { className: c });
let wide = false; try { wide = sessionStorage.getItem(KEY) === '1' } catch (e) {}

/* the drawn boxes come as one block: sort their parts into header, body and footer */
function build(d) {
  const kids = [...d.children], h2 = kids.find(e => e.matches('h2')), bd = kids.find(e => e.matches('.bd')), bt = kids.find(e => e.matches('.bt'));
  const form = kids.some(e => e.matches('.gg,.stp4')), dh = el('dh'), head = el('hd'), db = el('db'), rest = kids.filter(e => ![h2, bt].includes(e) && !e.matches('.xx') && !(form && e === bd));
  d.removeAttribute('style'); d.className = form ? 'drw frm' : 'dlg';
  head.append(h2); if (form && bd) { bd.className = 'cap'; head.append(bd) }
  for (const e of rest) e.style.margin = '0';
  dh.append(head); db.append(...rest); d.replaceChildren(dh);
  if (rest.length) d.append(db);
  if (bt) { bt.classList.add('df'); d.append(bt) }
}
function label(b, on) { b.innerHTML = on ? OUT : IN; b.title = on ? 'Narrow panel' : 'Expand panel'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', on) }
function dress(d) {
  if (d.matches('.dlg')) build(d);
  const dh = d.querySelector('.dh'), tools = el('ibs'), x = el('xx ib', 'span'); dh.querySelector('.xx')?.remove();
  if (!dh.querySelector('.hd')) { const head = el('hd'); head.append(...dh.children); dh.append(head) }
  x.innerHTML = X; x.title = 'Close (Esc)';
  if (d.matches('.drw')) {
    const b = el('ib xp', 'button'); b.type = 'button'; b.tabIndex = 0; d.classList.toggle('eqx-wide', wide); label(b, wide);
    b.onclick = e => { e.stopPropagation(); wide = !wide; d.classList.toggle('eqx-wide', wide); label(b, wide); try { sessionStorage.setItem(KEY, wide ? '1' : '0') } catch (e) {} };
    tools.append(b);
  }
  tools.append(x); dh.append(tools);
}
return { dress };
})();
