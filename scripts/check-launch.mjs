// Pre-launch gate. Run after `npm run build`:  npm run check:launch
// Exits with code 1 while anything below still FAILs.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
if (!fs.existsSync(dist)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const htmlFiles = fs.readdirSync(dist, { recursive: true }).filter((f) => String(f).endsWith('.html'));
const results = [];
const check = (ok, label, detail = '') => results.push({ ok, label, detail });

const visibleText = (html) =>
  html
    .replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ');

const pages = htmlFiles.map((f) => {
  const html = fs.readFileSync(path.join(dist, f), 'utf8');
  const metas = [...html.matchAll(/<meta[^>]+content="([^"]*)"/g)].map((m) => m[1]).join(' ');
  return { f: String(f), html, text: visibleText(html), metas };
});

for (const p of pages) {
  const all = `${p.text} ${p.metas}`;
  const ph = [...new Set(all.match(/\[[^\]]{1,200}\]/g) ?? [])];
  check(ph.length === 0, `${p.f}: no [placeholder] text`, ph.length ? `${ph.length} left: ${ph.slice(0, 6).join(' ')}${ph.length > 6 ? ' …' : ''}` : '');

  const suffix = all.match(/Nusa Oceanic,?\s*(Inc\.?|LLC|Ltd\.?|Co\.|Corp\.?|PT)\b|\bPT\.?\s+Nusa Oceanic/i);
  check(!suffix && !p.html.includes('legalName'), `${p.f}: no legal suffix or legalName`, suffix?.[0] ?? '');

  const agentWords = all.match(/our (factory|plant|fleet|facility)/gi) ?? [];
  const manu = (all.match(/manufacturer/gi) ?? []).length - (all.match(/Are you the manufacturer\?/g) ?? []).length;
  check(agentWords.length === 0 && manu === 0, `${p.f}: agent wording (no "our factory/plant/fleet/facility", "manufacturer" only in the FAQ question)`, [...agentWords, manu ? `manufacturer x${manu}` : ''].filter(Boolean).join(', '));

  const red = all.match(/red snapper/gi) ?? [];
  const redOk = red.length === 0 || (red.length === 1 && /not\s*“?"?red snapper/i.test(all));
  check(redOk, `${p.f}: "red snapper" only in the labeling sentence`, `${red.length} found`);

  const excluded = all.match(/\b(clams?|mussels?|leatherjacket)\b/gi) ?? [];
  check(excluded.length === 0, `${p.f}: no clams, mussels or leatherjacket`, excluded.join(', '));

  const newCo = all.match(/\b(startup|start-up|new company|founded in|established in|since (19|20)\d\d)\b/gi) ?? [];
  check(newCo.length === 0, `${p.f}: company not described as new, no founding year`, newCo.join(', '));

  check(!all.includes('—'), `${p.f}: no em dash in text`);

  const aiImgs = (p.html.match(/data-placeholder="ai"/g) ?? []).length + (p.html.match(/class="ai-tag"/g) ?? []).length;
  check(aiImgs === 0, `${p.f}: no AI placeholder images`, aiImgs ? `${aiImgs} AI placeholder markers` : '');

  check(/<title>[^<]{10,}<\/title>/.test(p.html) && /<meta name="description" content="[^"]{20,}"/.test(p.html), `${p.f}: title and meta description`);
}

const home = pages.find((p) => p.f === 'index.html');
if (home) {
  const ep = home.html.match(/data-endpoint(?:="([^"]*)")?/);
  check(!!ep?.[1], 'index.html: inquiry form endpoint set (src/data/site.ts formEndpoint)');
  check(
    home.html.includes('class="cf-turnstile"') || fs.existsSync(path.join(dist, 'inquiry.php')),
    'index.html: spam protection (inquiry.php: honeypot, time on page, rate limit; or Turnstile)',
  );
  check(/href="https:\/\/wa\.me\/\d{8,15}"/.test(home.html), 'index.html: WhatsApp link with a real number (whatsappNumber)');
  check(home.html.includes('application/ld+json') && !home.html.includes('ratingValue'), 'index.html: Organization JSON-LD, no ratings');
}

for (const f of ['sitemap-index.xml', 'robots.txt', 'og.png', 'favicon.svg']) {
  check(fs.existsSync(path.join(dist, f)), `dist/${f} exists`);
}

let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.label}${r.detail ? `  (${r.detail})` : ''}`);
}
console.log(`\n${failed ? `${failed} check(s) failing: not ready to launch.` : 'All checks pass. Also run the manual checks in README.md.'}`);
process.exit(failed ? 1 : 0);
