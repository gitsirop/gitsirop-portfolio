import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', 'premium-watches.html', 'mellowday.html', '404.html'];
const jsFiles = ['js/theme-init.js', 'js/app.js', 'js/project.js'];

async function exists(file) {
  try { await access(path.join(root, file), constants.F_OK); return true; }
  catch { return false; }
}

for (const pageName of pages) {
  test(`${pageName}: has complete base shell`, async () => {
    const html = await readFile(path.join(root, pageName), 'utf8');
    assert.match(html, /<html lang="ru"/);
    assert.match(html, /id="preloader"/);
    assert.match(html, /class="site-header/);
    assert.match(html, /id="theme-drawer"/);
    assert.match(html, /id="cookie-note"/);
    assert.match(html, /css\/styles\.css/);
    assert.match(html, /js\/app\.js/);
  });
}

test('all local HTML, CSS, JavaScript and media references resolve', async () => {
  for (const pageName of pages) {
    const html = await readFile(path.join(root, pageName), 'utf8');
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);
    for (const ref of refs) {
      if (/^(?:https?:|mailto:|tel:|data:|#|javascript:)/i.test(ref)) continue;
      const clean = decodeURIComponent(ref.split('#')[0].split('?')[0]);
      if (!clean) continue;
      assert.equal(await exists(clean), true, `${pageName} has missing local reference: ${clean}`);
    }
  }
});

test('project links point to the published project and case repositories', async () => {
  const premium = await readFile(path.join(root, 'premium-watches.html'), 'utf8');
  const mellow = await readFile(path.join(root, 'mellowday.html'), 'utf8');
  for (const url of [
    'https://gitsirop.github.io/premium-watches-case-study/',
    'https://github.com/gitsirop/premium-watches-case-study',
    'https://gitsirop.github.io/premium-watches-portfolio/',
    'https://github.com/gitsirop/premium-watches-portfolio'
  ]) assert.ok(premium.includes(url), `Premium page misses ${url}`);
  for (const url of [
    'https://gitsirop.github.io/mellowday-case-study/',
    'https://github.com/gitsirop/mellowday-case-study',
    'https://gitsirop.github.io/mellowday/',
    'https://github.com/gitsirop/mellowday'
  ]) assert.ok(mellow.includes(url), `MELLOWDAY page misses ${url}`);
});

test('Telegram channel is linked from the site', async () => {
  const urls = await Promise.all(pages.map((name) => readFile(path.join(root, name), 'utf8')));
  assert.ok(urls.every((html) => html.includes('https://t.me/+BT0KQpVUJtA5ZTcy')));
  assert.ok(urls[0].includes('@gitsirop_portfolio')); 
});

test('required project assets and deployment files are present', async () => {
  for (const file of [
    'media/premium-watches-preview.webp', 'media/mellowday-preview.webp', 'media/favicon.svg',
    'css/styles.css', 'js/theme-init.js', 'js/app.js', 'js/project.js', '.gitignore', 'LICENSE', 'README.md',
    '.github/workflows/pages.yml', 'robots.txt', '.nojekyll', 'ATTRIBUTION.md', 'PROJECTS-VERIFICATION.md', 'tests/NODE-SMOKE-RESULTS.md'
  ]) assert.equal(await exists(file), true, `Missing ${file}`);
  const premiumSize = (await stat(path.join(root, 'media/premium-watches-preview.webp'))).size;
  const mellowSize = (await stat(path.join(root, 'media/mellowday-preview.webp'))).size;
  assert.ok(premiumSize < 250_000, 'Premium screenshot should stay compressed');
  assert.ok(mellowSize < 250_000, 'MELLOWDAY screenshot should stay compressed');
});

test('JavaScript files pass Node syntax checks', async () => {
  for (const file of jsFiles) await execFileAsync(process.execPath, ['--check', path.join(root, file)]);
});
