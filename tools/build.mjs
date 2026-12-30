// Packs /screens/*.html into js/screens.js so the site runs without a server. Run: node tools/build.mjs
import fs from 'node:fs';
const dir = new URL('../screens/', import.meta.url), S = {};
for (const { id, ...s } of JSON.parse(fs.readFileSync(new URL('index.json', dir), 'utf8')))
  S[id] = { ...s, html: fs.readFileSync(new URL(id + '.html', dir), 'utf8').trim() };
const head = fs.readFileSync(new URL('_header.html', dir), 'utf8');
fs.writeFileSync(new URL('../js/screens.js', import.meta.url), `/* Built by tools/build.mjs. Edit the files in /screens instead. */\nconst HEADER = ${JSON.stringify(head)};\nconst SCREENS = ${JSON.stringify(S, null, 1)};\n`);
console.log(Object.keys(S).length + ' screens packed');
