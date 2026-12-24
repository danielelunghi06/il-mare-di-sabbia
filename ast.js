// confronta l'albero sintattico di due cartelle js, ignorando posizioni e formato
const espree = require('espree'), fs = require('fs'), path = require('path');
const [a, b] = process.argv.slice(2);
const strip = n => {
  if (Array.isArray(n)) return n.map(strip);
  if (n && typeof n === 'object') {
    if (n instanceof RegExp) return String(n);
    const o = {};
    for (const k in n) if (!['start', 'end', 'range', 'loc', 'raw'].includes(k)) o[k] = strip(n[k]);
    if (o.type === 'EmptyStatement') return null;
    return o;
  }
  return typeof n === 'bigint' ? String(n) : n;
};
const clean = n => { if (Array.isArray(n)) return n.filter(x => x !== null).map(clean); if (n && typeof n === 'object') { for (const k in n) n[k] = clean(n[k]); } return n; };
let ok = true;
for (const f of fs.readdirSync(a)) {
  const p = d => JSON.stringify(clean(strip(espree.parse(fs.readFileSync(path.join(d, f), 'utf8'), { ecmaVersion: 2024, sourceType: 'script' }))));
  const same = p(a) === p(b); ok = ok && same; console.log(f, same ? 'uguale' : 'DIVERSO');
}
process.exit(ok ? 0 : 1);
