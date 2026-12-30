// Every text in the code of the game, for lang.test.mjs: node --expose-internals test/texts.cjs   ({0} stands for ${...})
const acorn = require('internal/deps/acorn/acorn/dist/acorn'), fs = require('fs'), path = require('path'), src = path.join(__dirname, '../src'), out = [];
for (const f of fs.readdirSync(src)) {
  if (f === 'english.js' || f === 'lang.js') continue; const code = fs.readFileSync(path.join(src, f), 'utf8');
  const walk = (n) => {
    if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(walk); return; } if (n.type === 'ImportDeclaration') return;
    if (n.type === 'Literal' && typeof n.value === 'string') out.push([`${f}:${n.loc.start.line}`, n.value]);
    if (n.type === 'TemplateLiteral') out.push([`${f}:${n.loc.start.line}`, n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? `{${i}}` : '')).join('')]);
    for (const k in n) if (k !== 'loc' && (k !== 'value' || n.type !== 'Literal')) walk(n[k]);
  };
  walk(acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true }));
}
console.log(JSON.stringify(out));
