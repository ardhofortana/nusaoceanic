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
const logoWhite = fs.readFileSync(path.join(pub, 'logo-white.svg'), 'utf8').replace('<svg ', '<svg width="760" ');
const logoNavy = fs.readFileSync(path.join(pub, 'logo.svg'), 'utf8').replace('<svg ', '<svg width="1200" ');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
html,body{margin:0;width:1200px;height:630px;background:#0B2E4A;color:#fff;font-family:A}
.b{position:absolute;left:88px;bottom:110px}
.t{position:absolute;left:88px;top:88px;font-size:30px;color:#B9C8D4;letter-spacing:-0.01em}
</style></head><body>
<div class="t">Indonesian seafood sourcing agent</div>
<div class="b">${logoWhite}</div>
</body></html>`;

const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(pub, 'og.png') });
// Raster logo for search engines (structured data), transparent background
await page.setViewportSize({ width: 1200, height: 200 });
await page.setContent(`<html><body style="margin:0;background:transparent">${logoNavy}</body></html>`);
await page.locator('svg').screenshot({ path: path.join(pub, 'logo.png'), omitBackground: true });
await browser.close();
console.log('share assets written to public/');
