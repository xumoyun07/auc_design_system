import fs from 'node:fs';
import path from 'node:path';

const base = (process.env.PAGES_BASE || '/AUC-OneHUB/').replace(/\/?$/, '/');
const dist = path.resolve('dist/client');

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('pages-prepare: dist/client/index.html missing. Run vite build first.');
  process.exit(1);
}

// Public-directory references in CSS are absolute; prefix them for a project-site base.
const assetsDir = path.join(dist, 'assets');
for (const name of fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : []) {
  if (!name.endsWith('.css')) continue;
  const file = path.join(assetsDir, name);
  let css = fs.readFileSync(file, 'utf8');
  const rewritten = css.replace(/url\(\/(?!AUC-OneHUB\/)/g, 'url(' + base);
  if (rewritten !== css) fs.writeFileSync(file, rewritten);
}

// SPA fallback: GitHub Pages serves 404.html for unknown paths and keeps the URL,
// so the client router can resolve deep links under the project sub-path.
fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'));
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log('pages-prepare: base ' + base + ', 404.html and .nojekyll written');
