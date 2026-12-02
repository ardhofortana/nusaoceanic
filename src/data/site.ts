// Every value the owner must fill or confirm lives in this file.
// Anything still in [square brackets] is shown highlighted on the page,
// and `npm run check:launch` fails until it is gone.

export const site = {
  name: 'Nusa Oceanic',
  url: 'https://nusaoceanic.com',
  // No email address is shown on the site (owner, 2 Dec 2026): buyers use the
  // inquiry form, which emails both partners (public/inquiry.php), or WhatsApp.

  // Location and contact (owner, spreadsheet of 2 Dec 2026)
  city: 'Surabaya',
  street: 'International Village 1 B6/2, Citraland',
  postalCode: '60217',
  whatsappDisplay: '+62 812 3140 800',
  // Digits only, no + or spaces
  whatsappNumber: '628123140800',

  // Founder: the owner chose not to show a founder (2 Dec 2026). Fill these
  // three to bring the block back in About and Contact.
  founderName: '',
  founderEmail: '',
  founderBio: '',

  // Set to true once the owner has confirmed the claim. While false, the
  // claim is followed by a visible [confirm] marker.
  confirmed: {
    partnersCertified: true, // owner: yes (2 Dec 2026)
    quoteTerms: true, // owner: both FOB and CFR (2 Dec 2026)
    tunaDolphinSafeIssuer: true, // owner: issued by the partner (2 Dec 2026)
    crabMeatOnSite: true, // owner: keep (2 Dec 2026)
    cannedTunaOnSite: true, // owner confirmed a canned tuna supplier (1 Dec 2026)
    tunaPrivateLabel: true, // offered on the tuna supplier's own site (checked 1 Dec 2026)
  },

  // Quote and order terms. Owner answers of 2 Dec 2026; "Usually" and
  // "for example" wording is Claude's suggestion where the owner asked for one.
  replyTime: '24 hours',
  quoteTime: '48 hours',
  paymentTermsExample: '(for example, a deposit with the balance paid against shipping documents, or a letter of credit)',
  sampleCost: "at the buyer's cost",
  paymentTermsFaq: 'Terms are agreed directly with the exporter and differ from partner to partner. We confirm them with your quote.',
  minimumOrder:
    'Usually one 20 ft reefer container per order. Mixed containers of several products are possible, depending on the partner.',
  leadTime: 'Usually 3 to 5 weeks, depending on the product, the season and the packing.',
  privateLabel: 'Yes. Private label packing is available; minimum quantities depend on the product and the partner.',
  inspectionCost: "at the buyer's cost",
  tunaSpecies: 'skipjack or yellowfin',

  // Privacy notice
  privacyLastUpdated: '1 December 2026',

  // Inquiry form: handled by public/inquiry.php on the owner's hosting,
  // which emails each inquiry to both partners (see TO in that file).
  formEndpoint: '/inquiry.php',
  // Cloudflare Turnstile site key (public). Optional; the PHP handler has its
  // own honeypot, timing and rate-limit checks.
  turnstileSiteKey: '',
} as const;

export const mailingAddress = () =>
  `${site.street}, ${site.city} ${site.postalCode}, Indonesia`;

export const confirmTag = (ok: boolean, what = '') =>
  ok ? '' : what ? ` [confirm: ${what}]` : ' [confirm]';

export const waLink = () =>
  site.whatsappNumber ? `https://wa.me/${site.whatsappNumber}` : '';

// Specification table. Bracketed values are examples to replace.
export const specs = [
  // Species: owner partners' usual genus. Grades and packing: common market
  // values, marked as such. Catch method is never guessed: it is stated per lot.
  {
    product: 'Loligo squid',
    species: '<i>Uroteuthis</i> spp. (Loligo)',
    forms: 'Whole round; cleaned tube and tentacles; tubes; rings',
    sizes: 'Common grades: U/5, 5/10, 10/20, 20/40 pcs/kg',
    packing: 'Typically 1 kg IQF bags x 10, or 2 kg blocks x 6, per carton; or to your specification',
    catchMethod: 'Recorded per lot on the catch documentation',
  },
  {
    product: 'Baby octopus',
    species: '<i>Amphioctopus</i> spp.',
    forms: 'Whole cleaned, IQF',
    sizes: 'Common grades: 20/40, 40/60, 60/80 pcs/kg',
    packing: 'Typically 1 kg IQF bags x 10 per carton; or to your specification',
    catchMethod: 'Recorded per lot on the catch documentation',
  },
  {
    product: 'Snapper',
    species: '<i>Lutjanus malabaricus</i>, <i>L. argentimaculatus</i>',
    forms: 'Whole round; gutted and scaled; skin-on fillets',
    sizes: 'Whole: 300–500 g, 500–1,000 g, 1–2 kg. Fillets: 4–6, 6–8, 8–10 oz',
    packing: 'Typically IQF; fillets individually vacuum-packed in 10 lb cartons; or to your specification',
    catchMethod: 'Bottom longline or traps',
  },
  {
    product: 'Canned tuna',
    species: 'Light meat tuna: <i>Katsuwonus pelamis</i> (skipjack) or <i>Thunnus albacares</i> (yellowfin), as agreed per order',
    forms: 'Solid, chunk, flakes or shredded; in vegetable oil',
    sizes: 'Net weight per can: 80 g (2.8 oz), 100 g (3.5 oz), 160 g (5.6 oz), 165 g (5.8 oz), 185 g (6.5 oz), 1,750 g (61.7 oz)',
    packing: 'Cans per carton to your order; private label available',
    catchMethod: 'Recorded per lot; dolphin-safe documentation with every shipment',
  },
];

// Images. Files live in src/assets/img/. `placeholder: true` marks an
// AI-generated stand-in: it shows a visible "AI placeholder" label and blocks
// launch until replaced with a real photo supplied by the owner.
// To use a real photo: put the file in src/assets/img/, set `file` to its name,
// write the alt text and caption, and set `placeholder: false`.
// tone: 'light' means a bright photo with dark text on top; 'dark' the reverse.
// focus: which part of the photo stays in view when it is cropped (CSS object-position).
export type Img = {
  file: string;
  alt: string;
  caption: string;
  placeholder: boolean;
  tone?: 'light' | 'dark';
  focus?: string;
  // hero only: which side of the photo is empty, so the text goes there
  align?: 'left' | 'right';
  // hero only: background colour behind the text on phones (sampled from the photo)
  tint?: string;
};

export const images: Record<string, Img | null> = {
  hero: {
    file: 'hero-catch.jpg',
    alt: 'Whole squid, baby octopus and snapper on crushed ice with lemon slices',
    caption: '',
    placeholder: false,
    tone: 'light',
    focus: '100% 45%',
    align: 'left',
    tint: '#d3ebf9',
  },
  // Product photos are set per product in src/data/products.ts.

  // Slots below stay hidden until the owner supplies a real photo.
  packing: null, // shown next to "Checks before loading"
  partnerFacility: null, // shown in Quality; its caption is always "Partner facility"
  founder: null, // shown beside the founder's name
};
