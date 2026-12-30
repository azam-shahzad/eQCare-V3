/* What every dropdown offers. DROPS.options(button, screen id, module) gives:
   { list: the options, filter: (choice) => row test or null, site/role: what to change }   or null when it only changes its own text.
   A filter with no test (the first option) shows everything again. */
const DROPS = (() => {
const txt = e => e.textContent.replace(/\s+/g, ' ').trim();
const TEAM = ['Axel', 'Emil', 'Oskar Lind', 'Lars Holm', 'Maria Nordin', 'Johan F Berg', 'Nils Ek', 'Karin Dahl', 'Erik Demo', 'Sam Skift'];
const SITE = ['Main site', 'QA Site Åre', 'test', 'QA-Helsinki site'];
const PUBLIC = ['Public, visible to everyone', 'Private, only specific customers'];
const COMPANY = { 'Provtrafik Demo AB': [5, 'DEMO 401'], 'Exempelbuss Demo AB': [10, 'DEMO 201'], 'Testfrakt Demo AB': [0, 'DEMO 101'], 'Demolast Logistik AB': [0, 'DEMO 301'], 'QA-Rounding AB': [10, 'QA5432'], 'Övningsåkeriet Demo AB': [0, 'DEMO 601'], 'Fiktiva Transporter Demo AB': [0, 'DEMO 502'], 'QA-Nordic Freight AB': [10, 'QAA111'], 'Exempel Kyl & Frys Demo AB': [0, 'DEMO 801'] };
const SERVICE = { 'Truck wash': [1200, 30], 'Bus wash': [1600, 45], 'Trailer only': [900, 20], 'QA-Truck exterior': [500, 30], 'QA-Snow Foam': [300, 20], 'QA-Odd Price': [333.33, 10], 'Oil change': [500, 30] };
const ADDON = ['Wax finish', 'Interior clean', 'QA Tillägg', 'QA-Undercarriage', 'QA-Extra wash time', 'QA-VAT12 Add-on'];
const sp = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const AREAS = [
  { h: 'Bookings', c: '#8fb4ff', o: ['Booking', 'Vehicle'] }, { h: 'Washes', c: '#6fd8ec', o: ['Queue', 'Console'] },
  { h: 'Accounts', c: '#f2c94c', o: ['Company', 'Private customer', 'Customer access', 'Customer price', 'Subscription', 'Invoice', 'Credit note'] },
  { h: 'Setup', c: '#c89bff', o: ['Service', 'Add-on', 'Service interval', 'Product recipe', 'Bay', 'Blocked time', 'Site', 'Staff', 'Review', 'Notifications', 'Settings'] }];
const MAILS = [
  { h: 'Bookings', c: '#8fb4ff', o: ['Booking confirmation', 'Booking reminder', 'Booking completed'] }, { h: 'Invoices', c: '#f2c94c', o: ['Invoice ready', 'Invoice sent', 'Invoice overdue'] },
  { h: 'Accounts', c: '#c89bff', o: ['Customer invite', 'Welcome', 'Billing email confirmation', 'Verify email (signup)'] }];

/* form fields, by label */
const FORM = {
  Company: () => Object.entries(COMPANY).map(([n, c]) => n + (c[0] ? `, ${c[0]}% off` : '')),
  Service: (e, id) => id === 'booking-new' ? Object.entries(SERVICE).map(([n, s]) => `${n}, ${sp(s[0])} SEK, ${s[1]} min`) : id === 'interval-new' ? ['Oil change', 'QA-Maint test'] : id === 'recipe-new' && /Add-on/.test(document.querySelector('#ov .sg .o,#ov .sgt .o')?.textContent) ? ADDON : Object.keys(SERVICE),
  'Add-on': () => ADDON, Site: () => SITE, Bay: () => ['Any free bay', 'Bay 1', 'Bay 2'], 'Planned technician': () => ['Nobody yet', ...TEAM],
  Country: () => ['Sweden', 'Denmark', 'Norway', 'Finland', 'Germany'], Currency: () => ['SEK', 'DKK', 'NOK', 'EUR'], 'Foreign currency prices': () => ['DKK', 'NOK', 'EUR'],
  'Payment type': () => ['Invoice', 'Card'], 'Billing cycle': () => ['Monthly', 'Twice monthly'], 'Vehicle type': () => ['Truck', 'Bus', 'Trailer', 'Van', 'Car'],
  'Who can see this': () => PUBLIC, Language: () => ['Swedish', 'English', 'Danish', 'Norwegian'], Role: () => ['Driver', 'Admin'],
  Kind: (e, id) => /^site-/.test(id) ? ['Wash bay', 'Lift'] : ['Wash', 'Maintenance'], Bays: () => ['Wash bay', 'Lift'],
  'Time zone': () => ['Europe/Stockholm', 'Europe/Copenhagen', 'Europe/Oslo', 'Europe/Helsinki', 'Europe/Berlin'],
};

/* filters above a table, by module; the text is the first option or the page's own preset */
const has = (i, t) => r => txt(r.children[i] || r).includes(t), last = r => txt([...r.querySelectorAll('.st')].at(-1) || r), state = t => r => [...r.querySelectorAll('.st')].some(s => txt(s) === t);
const column = (root, name) => { const th = root.querySelector('.row.th'), i = th ? [...th.children].findIndex(c => txt(c) === name) : -1; return i };
const own = c => txt([...c.childNodes].find(n => n.textContent.trim()) || c);
const values = (root, i) => [...new Set([...root.querySelectorAll('.row:not(.th)')].map(r => own(r.children[i])).filter(Boolean))];
const day = (a, b) => r => { const d = DATA.dayIn(txt(r)); return d >= a && d <= b }, T = DATA.REP;
const FILTER = {
  bookings: [
    [/^(All dates|Upcoming|Today|Last \d+ days)$/, { 'All dates': null, Upcoming: r => day(T, 1e9)(r) && /Scheduled/.test(txt(r)), Today: day(T, T), 'Last 7 days': day(T - 6, T), 'Last 30 days': day(T - 29, T) }],
    [/^(All payers|Company|Direct pay|Own fleet)$/, { 'All payers': null, Company: r => txt(r.querySelector('.cap')) === 'Company', 'Direct pay': r => txt(r.querySelector('.cap')) === 'Direct pay', 'Own fleet': r => txt(r.querySelector('.cap')) === 'Own fleet' }]],
  customers: [[/./, { 'All status': null, Active: state('Active'), Inactive: state('Inactive') }]],
  invoices: [
    [/^(All sync|Synced|Not )/, { 'All sync': null, Synced: r => last(r) === 'Synced', 'Not recorded': r => last(r) === 'Not recorded', 'Not connected': r => last(r) === 'Not connected' }],
    [/^(Draft and ready|Draft|Ready)$/, { 'Draft and ready': null, Draft: state('Draft'), Ready: state('Ready') }, /send/],
    [/./, { 'All statuses': null, Draft: state('Draft'), Ready: state('Ready'), Sent: state('Sent'), Paid: state('Paid'), Void: state('Void') }, /./]],
  services: [[/kinds|^Wash|^Main/, { 'All kinds': null, Wash: has(1, 'Wash'), Maintenance: has(1, 'Maintenance') }], [/./, { 'All types': null, Service: has(1, 'Service'), 'Add-on': has(1, 'Add-on') }]],
  settings: [[/./, { 'All types': null, Admin: r => /Admin/.test(txt(r)), 'Wash operator': r => /Wash operator/.test(txt(r)) }]],
  maintenance: [[/./, Object.fromEntries(SITE.map((s, i) => [s, i ? () => false : null]))]],
};
function options(b, id, module, popup, root) {
  const now = txt(b), label = b.closest('.ff')?.querySelector('label');
  if (b.closest('.hr')) return { list: [{ t: 'Admin', s: 'Everything' }, { t: 'Wash operator', s: 'Console only' }], role: true };
  if (b.matches('.pk')) return { list: SITE };
  if (b.closest('.row')) return { list: ['Admin', 'Wash operator'], saved: true };
  if (popup && !label) return { list: FORM['Planned technician']() };
  if (label) { const f = FORM[txt(label)]; return f && { list: f(b, id), form: txt(label) } }
  if (b.matches('.site')) return { list: SITE.map(s => ({ t: s, s: DATA.SITES[s] + (DATA.SITES[s] > 1 ? ' bays' : ' bay') })), site: true };
  if (b.closest('.r2')) return { list: SITE, console: true };
  const key = [...b.parentNode.children].indexOf(b);
  if (module === 'audit') {
    if (now === 'All records' || b.dataset.kind === 'rec') { b.dataset.kind = 'rec'; const i = column(root, 'RECORD'); return { list: ['All records', ...AREAS], key, test: v => v === 'All records' ? null : r => own(r.children[i]) === v } }
    const who = now === 'Everyone' || b.dataset.kind === 'by'; b.dataset.kind = who ? 'by' : 'act'; const i = column(root, who ? 'BY' : 'WHAT HAPPENED'), all = who ? 'Everyone' : 'All actions';
    return { list: [all, ...values(root, i).sort()], key, test: v => v === all ? null : r => own(r.children[i]) === v };
  }
  if (module === 'emails') return { list: ['All types', ...MAILS], key, test: v => v === 'All types' ? null : r => txt(r).includes(v) };
  const f = (FILTER[module] || []).find(f => f[0].test(now) && (!f[2] || f[2].test(id)) && now in f[1]) || (FILTER[module] || []).find(f => now in f[1]);
  return f && { list: Object.keys(f[1]), key, test: v => f[1][v] };
}

/* the total in New booking follows its fields */
function total(root) {
  const f = n => [...root.querySelectorAll('.ff')].find(e => txt(e.querySelector('label') || e) === n), es = root.querySelector('.es'); if (!es) return;
  const s = SERVICE[txt(f('Service').querySelector('.fi')).split(',')[0]], off = /(\d+)% off/.exec(txt(f('Company')?.querySelector('.fi') || es)), pct = f('Company') && off ? +off[1] : 0; let sum = s[0], min = s[1];
  for (const p of root.querySelectorAll('.ad p')) if (p.querySelector('i').matches('.o')) { const m = /([\d ]+) SEK(?:, \+(\d+) min)?/.exec(txt(p.querySelector('span'))); sum += +m[1].replace(/ /g, ''); min += +(m[2] || 0) }
  const m = n => { const [a, b] = Math.abs(n).toFixed(2).split('.'); return (n < 0 ? '−' : '') + sp(a) + '.' + b + ' SEK' }, d = Math.round(sum * pct) / 100, vat = Math.round((sum - d) * 25) / 100, p = es.children;
  p[0].lastChild.textContent = m(sum); p[1].firstChild.nodeValue = `Discount (${pct}%)`; p[1].lastChild.textContent = m(-d); p[2].lastChild.textContent = m(vat); p[3].firstChild.nodeValue = `Total, ${min} min`; p[3].lastChild.textContent = m(sum - d + vat);
}
const ALERTS = [['7 invoices are overdue', 'invoices', 'Past their due date'], ['34 washes need review', 'console', 'Still in the queue'], ['Invoice #1041 is ready', 'invoices', '29 Dec, 16:00'], ['5 emails were skipped', 'emails', 'No recipient address']];
const UPCOMING = [['Demolast Logistik AB', 'DEMO 301', 'Truck wash', '30 Dec 2026', '08:40–09:10', '1 500 SEK'], ['Provtrafik Demo AB', 'DEMO 401', 'Bus wash', '30 Dec 2026', '10:20–11:05', '1 900 SEK'], ['Fiktiva Transporter Demo AB', 'DEMO 502', 'Trailer only', '30 Dec 2026', '13:00–13:20', '1 125 SEK'], ['Exempelbuss Demo AB', 'DEMO 202', 'Bus wash', '31 Dec 2026', '08:00–08:45', '2 000 SEK'], ['Exempel Kyl & Frys Demo AB', 'DEMO 801', 'Trailer only', '31 Dec 2026', '09:30–10:05', '1 625 SEK'], ['Exempelbuss Demo AB', 'DEMO 201', 'Bus wash', '4 Jan 2027', '09:30–10:15', '2 000 SEK'], ['Demolast Logistik AB', 'DEMO 302', 'Truck wash', '4 Jan 2027', '11:00–11:30', '1 500 SEK'], ['Testfrakt Demo AB', 'DEMO 101', 'Trailer only', '5 Jan 2027', '08:00–08:20', '1 125 SEK']];
return { options, total, COMPANY, ALERTS, UPCOMING, SITE };
})();
