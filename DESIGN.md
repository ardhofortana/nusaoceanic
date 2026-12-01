# Design direction

Reading this as: a B2B credibility site for US seafood buyers, in an editorial large-type style with a spec-sheet structure. Dial: ENERGY 2 / RHYTHM 2 / MOTION 2.

- **ENERGY 2:** large, tight headings and a full-bleed photo hero say hello clearly; the palette and body stay calm, as the brief asks ("clean, calm, trustworthy, not flashy").
- **RHYTHM 2:** a consistent left index column and ruled rows, with deliberate breaks: sand bands, the navy "Who you contract with" panel, the photo-backed Contact section.
- **MOTION 2** (raised from 1 at the owner's request, 1 Dec 2026: "smooth, minimalist, elegant"): one reveal style, scroll-linked depth, two quiet WebGL backgrounds, small feedback on controls. Details below.

## Reference

The owner liked the hero, typography and spacing of the Nordå Framer template (norda.framer.website). Taken as inspiration, not copied: full-bleed photo hero with the headline bottom-left and a small caption bottom-right, a large-type scale with negative tracking, a narrow text column offset to the right of a section index, generous section spacing, ruled accordion rows. Not taken: its corner "+" marks, zigzag logo, slide counter, hidden desktop menu, marquee, partner logo grid, testimonials.

## Decisions and reasons

| Decision | Reason |
|---|---|
| Palette navy `#0B2E4A`, teal `#127C8C`, sand `#F5F2EC`, ink `#1E2A33`, white | From the brief. Teal is the only accent, used for the primary "Request a quote" action and focus rings; links use a darker teal `#0E6B79` so they pass AA on sand too. |
| Light theme only, no toggle | The owner's brief fixes a light palette for a B2B credibility site; there is no user need for a dark mode. |
| Albert Sans (variable, self-hosted) | Brief asks for one clean Google Fonts sans. Albert Sans is the reference's face, reads well at 18px, and has the tight, confident large sizes the hero needs. Self-hosted so no third-party request blocks render. |
| Type scale: hero H1 100 px > section H2 72 px > panel titles 52 px > subtitles 36 px > body 18 px > small 14 px (on phones 44 / 38 / 30 / 22 / 17 / 14) | Owner request (1 Dec 2026): the hero headline is the largest text on the page and section titles sit below it. Each level is a clear step down, at every width (measured). |
| Eyebrow above each section title, then the title (the nav name) and an optional subtitle; hairline ruled rows below | The eyebrow carries a short fact the title does not say (who it is for, what the steps are, what the documents cover), never a number or the title again. Numbers appear only where order means something: the five steps of How we work. |
| One heading pattern for every section: index label, large title (the nav name), optional subtitle, all on the left edge | Owner asked for consistent titles; one shared component (`SectionHead`) keeps them identical across Why us, Products, How we work, Quality, About, FAQ and Contact. |
| Products as equal cards in a carousel | The range will grow; the products are peers, so the cards are uniform on purpose and order carries the hierarchy. Three fit on laptops, so the arrows only appear when there are more; phones swipe with a peek of the next card. Each photo sits in a hairline frame so white-background photos keep their edge. |
| Navy panel for "Who you contract with" | The most important honesty point on the site (you contract with the exporter, the agent's fee is paid by the exporter) gets the strongest contrast block. |
| Hero: owner's photo of the three core products on ice, full-bleed, copy in navy on the photo's empty side (left) | The photo shows exactly what the site sells (squid, baby octopus, snapper), with the food on the right and empty ice on the left, so the headline goes there. A soft light wash behind the copy and the nav keeps every text element at or above WCAG AA (measured on the rendered photo). On phones and tablets the copy sits on the photo's own ice-blue tone with the food below it, so the headline never covers the products. |
| Logo: the owner's wordmark (navy text, teal wave through the O), traced to SVG | Supplied by the owner on 1 Dec 2026, replacing the interim wave mark. One inline SVG: text in the logo's navy `#022249` and wave `#019FA2` on light backgrounds, white text and the brighter wave `#00BBB2` on navy (footer, open mobile menu). Favicon is the O-and-wave on navy. The site's UI teal stays `#127C8C`, because white text on the logo teal would fail contrast on buttons. |
| Radius 4px on buttons, inputs and the form panel; 0 on images and sections | One small radius for controls only, so photos and bands keep straight edges. |
| Glass on the header only, from the first scroll (white 55%, 8 px blur); no shadows or glow anywhere | Owner request. The header is the one surface that sits over every section, so frosting it keeps the nav legible while the page shows through, and it signals that the page has moved. 55% and 8 px is the lightest setting that keeps navy nav text at or above 5:1 over the darkest sections (measured; 45% drops to 4:1). One glass element keeps it within the dose cap. |

## Motion

Every movement has a job, one style per job, and none of it is needed to read or use the page.

| Motion | Purpose |
|---|---|
| Section titles rise from behind their baseline; labels, subtitles, rows and cards fade up 20 px, once, in sequence | Paces the long page and signals each new section. One style everywhere, so it reads as a rhythm, not effects. |
| Hero photo settles from 106% on load and drifts slower than the page on laptops | Gives the opening a little depth without hiding or delaying any text (LCP unaffected). |
| "Why Indonesia" band: faint depth contours (Three.js shader) that shift only as the page scrolls and bend slightly toward the pointer | The sea-chart motif ties "Indonesian waters" to the sourcing story. It never moves on its own. |
| "Who you contract with" panel: fine swell lines (Three.js shader), closer together toward the horizon, drifting slowly; the pointer lifts them slightly | Gives the site's most important honesty point a calm, unmistakably maritime setting that echoes the wave in the logo. White text stays at or above 7.9:1 over its brightest line. Moves on its own, so it shares the pause button with the Contact sea. |
| Hero entrance on first load (CSS only): header slides down, headline words rise from their baseline one after another, subtitle and buttons fade up, photo settles from 106 % | A composed first impression in about 1.8 s; the layout never shifts (words animate inside their final positions). LCP stays at 2.0 s in Lighthouse mobile. |
| Contact section: a night-sea surface (Three.js shader) with slow soft light and a ripple under the pointer | Calm backdrop for the one action that matters; replaces the last AI placeholder photo. Text stays at or above 6:1 contrast over its brightest light. It moves on its own, so it has a Pause/Play button; one button pauses every moving background, the choice is remembered per visitor, and each stops when off screen or in a hidden tab. |
| Nav underline grows on hover; buttons press to 97%; product photos ease to 104.5% on hover; FAQ answers open and close smoothly | Feedback that a control responded. |

Rules: everything is off with `prefers-reduced-motion` (both shaders draw one still frame, the pause button hides, all content is visible at once). Three.js (116 KB gzip) loads only when a WebGL section comes within 600 px of the screen; without WebGL the CSS backgrounds stay. If the motion script fails, a timer shows all content after 3 s.
