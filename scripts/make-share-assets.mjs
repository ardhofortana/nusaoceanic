// Builds the share image and PNG icons in public/.
// Run once after changing the mark: node scripts/make-share-assets.mjs
// Needs Playwright with Chromium for the share image (text uses Albert Sans).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const pub = path.join(root, 'public');
const svg = fs.readFileSync(path.join(pub, 'favicon.svg'));

for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-512.png', 512]]) {
  await sharp(svg, { density: 512 }).resize(size, size).png().toFile(path.join(pub, name));
}

const font = fs
  .readFileSync(path.join(root, 'node_modules/@fontsource-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2'))
  .toString('base64');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
html,body{margin:0;width:1200px;height:630px;background:#0B2E4A;color:#fff;font-family:A}
.b{position:absolute;left:88px;bottom:96px;display:flex;align-items:center;gap:36px}
.n{font-size:112px;font-weight:500;letter-spacing:-0.05em;line-height:1}
.t{position:absolute;left:88px;top:88px;font-size:30px;color:#B9C8D4;letter-spacing:-0.01em}
</style></head><body>
<div class="t">Indonesian seafood sourcing agent</div>
<div class="b"><svg width="120" height="120" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M2.6 18.5c3.35 0 3.35-3 6.7-3s3.35 3 6.7 3 3.35-3 6.7-3 3.35 3 6.7 3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg><span class="n">Nusa Oceanic</span></div>
</body></html>`;

const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(pub, 'og.png') });
await browser.close();
console.log('share assets written to public/');
