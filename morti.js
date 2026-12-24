// nomi dichiarati e mai usati in nessun file (funzioni, costanti, metodi, proprieta di oggetti noti, uniformi degli shader)
const fs = require('fs'), path = require('path'), acorn = require('acorn'), walk = require('acorn-walk');
const D = process.argv[2] + '/js', files = fs.readdirSync(D).filter(f => f.endsWith('.js'));
const decl = [], uso = {}, prop = {}, html = fs.readFileSync(process.argv[2] + '/index.html', 'utf8');
for (const f of files) {
	const s = fs.readFileSync(path.join(D, f), 'utf8'), a = acorn.parse(s, { ecmaVersion: 2022, locations: true });
	const dn = new Set();
	const id = (p, k) => { if (!p) return; if (p.type === 'Identifier') { decl.push([p.name, f, p.loc.start.line, k]); dn.add(p.start); } else if (p.type === 'ObjectPattern') p.properties.forEach(q => id(q.value || q.argument, k)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => id(q, k)); else if (p.type === 'AssignmentPattern') id(p.left, k); else if (p.type === 'RestElement') id(p.argument, k); };
	walk.full(a, n => { if (n.type === 'VariableDeclarator') id(n.id, 'var'); if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') id(n.id, 'fun'); if (n.type === 'MethodDefinition' && n.key.type === 'Identifier' && n.kind === 'method') decl.push([n.key.name, f, n.loc.start.line, 'metodo']); if (/Function/.test(n.type)) n.params.forEach(p => id(p, 'param')); });
	walk.full(a, n => { if (n.type === 'Identifier' && !dn.has(n.start)) uso[n.name] = (uso[n.name] || 0) + 1; if (n.type === 'MemberExpression' && !n.computed) prop[n.property.name] = (prop[n.property.name] || 0) + 1; if (n.type === 'Property' && n.shorthand) uso[n.key.name] = (uso[n.key.name] || 0) + 1; });
}
for (const [n, f, l, k] of decl) { const u = k === 'metodo' ? prop[n] || 0 : uso[n] || 0; if (!u && !(k === 'param') && !html.includes(n)) console.log(f + ':' + l, k, n); }
const tutto = files.map(f => fs.readFileSync(path.join(D, f), 'utf8')).join('\n');
for (const m of tutto.match(/^\tu[A-Z]\w*:/gm) || []) { const n = m.slice(1, -1); if ((tutto.match(new RegExp('\\b' + n + '\\b', 'g')) || []).length < 2) console.log('uniforme', n); }
