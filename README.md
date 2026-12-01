# Nusa Oceanic website

One-page static site for Nusa Oceanic, an Indonesian seafood sourcing agent. Built with [Astro](https://astro.build); the output in `dist/` is plain HTML, CSS and a small script.

## Run it

Requires Node 22.23 or newer.

```bash
npm install
npm run dev        # local dev server at http://localhost:4321
npm run build      # static build into dist/
npm run preview    # serve dist/ locally
npm run check:launch   # pre-launch gate, run after build
```

## Where things live

| What | File |
|---|---|
| Every value the owner fills or confirms (all `[brackets]`) | `src/data/site.ts` |
| Product cards (carousel) | `src/data/products.ts` |
| Spec table rows | `src/data/site.ts` (`specs`) |
| Images and captions | `src/data/site.ts` (`images`), files in `src/assets/img/` |
| Sections, one component each | `src/components/` |
| Colors, type scale, spacing | `src/styles/global.css` |
| Header, mobile menu, form, carousel, scroll reveals | `src/scripts/site.ts` |
| WebGL backgrounds (Three.js shaders) | `src/scripts/sea-gl.ts`; a section opts in with `data-sea="water"` or `data-sea="contours"` |
| Privacy notice | `src/pages/privacy.astro` |
| Share image and icons | `public/` (rebuild with `node scripts/make-share-assets.mjs`) |

Each section is its own component, so `/products`, `/how-we-work`, `/quality`, `/about` and `/contact` can later become separate pages by placing the same component in a new file under `src/pages/`.

## Adding a product

Put the photo in `src/assets/img/` (3:2 landscape works best, at least 1200 px wide) and add an entry to `src/data/products.ts` with its name, text and image. The carousel shows three cards on laptops, two on tablets and one with a peek of the next on phones; the arrow buttons appear by themselves once the cards no longer fit. Add the product's row to `specs` in `src/data/site.ts` and its checkbox in `src/components/Contact.astro` if buyers should be able to pick it in the form.

## Placeholders

Anything still in `[square brackets]` shows on the page with a yellow highlight, so it is easy to spot in review. Fill each value in `src/data/site.ts`. Claims that only need a yes are flags under `confirmed`: set one to `true` and its `[confirm]` marker disappears everywhere it is used.

## Photos

The hero photo (`hero-catch.jpg`: squid, baby octopus and snapper on ice) was supplied by the owner (1500 px, upscaled to 2560 px with Real-ESRGAN blended with the original so it stays sharp on Full HD; served as AVIF at quality 45, 149 KB at 1920 px). The squid, octopus and snapper photos were also supplied by the owner (2000 px; the snapper is trimmed to a 3:2 frame, served as AVIF/WebP at quality 55, about 40–60 KB at 1200 px). The Contact background is no longer a photo: it is a WebGL shader (see DESIGN.md, Motion), so the site has no AI-generated images left. If an AI stand-in is ever added again, mark it `placeholder: true`: it then shows a visible "AI placeholder" label and the launch check fails until a real photo replaces it.

A hero entry also takes `tone` (`light`: dark text on a bright photo; `dark`: white text over a shade), `focus` (which part of the photo stays in view when cropped), `align` (the photo's empty side, where the text goes) and `tint` (background behind the text on phones, sampled from the photo).

To replace one with a real photo:

1. Put the file in `src/assets/img/`.
2. In `src/data/site.ts`, set that entry's `file`, `alt` and `caption`, and `placeholder: false`.

The `packing`, `partnerFacility` and `founder` slots are `null`, so they stay hidden. Filling one in the same way makes it appear. A partner facility photo is always captioned "Partner facility".

## Inquiry form

1. Create a form with a service that emails each submission to `sales@nusaoceanic.com` (Formspree, Netlify Forms, a Cloudflare Pages Function or similar).
2. Paste its endpoint URL into `formEndpoint` in `src/data/site.ts`.
3. The honeypot field is named `_gotcha`, which Formspree filters automatically. Other services may need it configured.
4. For Turnstile, put the public site key in `turnstileSiteKey`. The token only protects the form if your form service (or a Pages Function) verifies it server-side; check that before relying on it, or use the service's own CAPTCHA.

Until an endpoint is set, submitting shows "This form is not connected yet. Please email sales@nusaoceanic.com", so nothing is silently lost.

## Deploy (cPanel hosting)

The site is hosted on the owner's cPanel account (LiteSpeed). `public/.htaccess` ships with the build and handles clean URLs (`/privacy`), `www` to apex, the 404 page, caching and basic security headers.

### How a change goes live

1. Commit the change, then run `bash scripts/publish.sh`. It builds the site and pushes the result to the `deploy` branch (built files only, plus `deploy.txt` with the source commit).
2. On the server, a cron job runs `deploy/cpanel-pull.sh` every 5 minutes. When the `deploy` branch has a new commit, it downloads that exact commit and copies it into `public_html`. No passwords or tokens are involved; the repository is public.
3. Rollback: put an earlier `deploy` commit back on the branch; the next cron run publishes it.

The server log is `~/.nusaoceanic-deploy/deploy.log`. The live version is at `https://nusaoceanic.com/deploy.txt`.

### One-time server setup

1. **SSL.** cPanel > Security > SSL/TLS Status > Run AutoSSL (or Let's Encrypt SSL). The domain's DNS must point to the hosting server.
2. **Pull script.** File Manager > home folder (`/home/nusaocea`) > + File > `deploy-nusaoceanic.sh` > Edit > paste the contents of `deploy/cpanel-pull.sh` > Save.
3. **Cron job.** Advanced > Cron Jobs > Common Settings "Once Per Five Minutes" > command `/bin/bash /home/nusaocea/deploy-nusaoceanic.sh >/dev/null 2>&1` > Add New Cron Job.
4. **Force HTTPS.** cPanel > Domains > turn on Force HTTPS Redirect for `nusaoceanic.com` once the certificate is valid. (HTTPS is not forced in `.htaccess`, so visitors are never sent to a certificate warning.)
5. **Do not delete or overwrite the email DNS records** (MX, SPF, DKIM, DMARC) in Zone Editor. Start DMARC at `p=none`.

Owner decision, 30 Nov 2026: the site goes live on `nusaoceanic.com` before placeholders are filled, because the domain has no traffic yet. The launch check below still applies before the domain is used in outreach email.

Cloudflare Pages also works: build command `npm run build`, output `dist`, `NODE_VERSION=22.23.5`.

## Before launch

`npm run build && npm run check:launch` must end with "All checks pass". It covers: no `[placeholder]` text, no AI placeholder images, no legal suffix or `legalName`, agent wording only, "red snapper" only in the labeling sentence, no excluded species, no founding year or "new company" wording, no em dashes, form endpoint, Turnstile and WhatsApp number set, sitemap, robots, share image.

Still checked by hand:

- [ ] Send a real inquiry; it arrives at sales@nusaoceanic.com and is not in spam
- [ ] Email DNS records still intact after connecting hosting
- [ ] HTTPS works; `www` and apex resolve to one canonical URL
- [ ] Lighthouse mobile: performance, accessibility and SEO 90+
- [ ] WhatsApp link opens the right number
- [ ] Owner has permission to publish every real photo

## Related notes

- `COPY-CHANGES.md`: every place the site copy differs from the approved brief, and why.
- `DESIGN.md`: design direction and the reason behind each major decision.
