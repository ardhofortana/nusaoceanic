// Every value the owner must fill or confirm lives in this file.
// Anything still in [square brackets] is shown highlighted on the page,
// and `npm run check:launch` fails until it is gone.

export const site = {
  name: 'Nusa Oceanic',
  url: 'https://nusaoceanic.com',
  email: 'sales@nusaoceanic.com',

  // Location and contact
  city: '[City]',
  street: '[street]',
  postalCode: '[postal code]',
  whatsappDisplay: '[+62 …]',
  // Digits only, no + or spaces, e.g. 6281234567890. Leave '' until known.
  whatsappNumber: '',

  // Founder
  founderName: '[Your name]',
  founderEmail: '[yourname]@nusaoceanic.com',
  founderBio:
    '[One or two sentences about yourself, e.g. background, why you started Nusa Oceanic, languages spoken.]',

  // Set to true once the owner has confirmed the claim. While false, the
  // claim is followed by a visible [confirm] marker.
  confirmed: {
    partnersCertified: false, // HACCP-certified and FDA-registered (hero, reasons, FAQ, meta)
    quoteTerms: false, // FOB Indonesia or CFR to your US port
    tunaDolphinSafeIssuer: false, // "Partner cannery" issues dolphin-safe documentation
    crabMeatOnSite: false, // keep pasteurized crab meat on the site
    cannedTunaOnSite: true, // owner confirmed a canned tuna supplier (1 Dec 2026)
    tunaPrivateLabel: true, // offered on the tuna supplier's own site (checked 1 Dec 2026)
  },

  // Quote and order terms
  replyTime: 'one business day [adjust]',
  quoteDays: '[2]',
  paymentTermsExample: '[e.g. deposit plus balance against documents]',
  sampleCost: '[confirm who pays]',
  firstOrderPayment:
    '[30% deposit and 70% against a copy of the bill of lading, or a letter of credit at sight] [confirm]',
  minimumOrder:
    '[One 20 ft reefer container per order; mixed containers of several products are possible] [confirm]',
  leadTime: '[3 to 5 weeks, depending on product and season] [confirm]',
  privateLabel: '[Yes, private label packing is available for orders of one container or more] [confirm]',
  inspectionCost: '[confirm who pays]',
  tunaSpecies: 'skipjack or yellowfin [confirm]',

  // Privacy notice
  privacyLastUpdated: '[date of launch]',

  // Inquiry form. Paste the Formspree (or similar) endpoint URL here.
  formEndpoint: '',
  // Cloudflare Turnstile site key (public). Leave '' until set up.
  turnstileSiteKey: '',
} as const;

export const mailingAddress = () =>
  `${site.street}, ${site.city}, ${site.postalCode}, Indonesia`;

export const confirmTag = (ok: boolean, what = '') =>
  ok ? '' : what ? ` [confirm: ${what}]` : ' [confirm]';

export const waLink = () =>
  site.whatsappNumber ? `https://wa.me/${site.whatsappNumber}` : '';

// Specification table. Bracketed values are examples to replace.
export const specs = [
  {
    product: 'Loligo squid',
    species: '<i>Uroteuthis</i> spp. (Loligo) [confirm species]',
    forms: 'Whole round; cleaned tube and tentacles; tubes; rings',
    sizes: '[e.g. U/5, 5/10, 10/20 pcs/kg]',
    packing: '[e.g. 1 kg IQF bags x 10 per carton; 2 kg blocks x 6]',
    catchMethod: '[e.g. jigging / light lift net]',
  },
  {
    product: 'Baby octopus',
    species: '<i>Amphioctopus</i> spp. [confirm species]',
    forms: 'Whole cleaned, IQF',
    sizes: '[e.g. 20/40, 40/60, 60/80 pcs/kg]',
    packing: '[e.g. 1 kg bags x 10 per carton]',
    catchMethod: '[confirm]',
  },
  {
    product: 'Snapper',
    species: '<i>Lutjanus malabaricus</i>, <i>L. argentimaculatus</i> [confirm species]',
    forms: 'Whole round; gutted and scaled; skin-on fillets',
    sizes: '[whole: 300–500 g, 500–1,000 g, 1–2 kg; fillets: 4–6, 6–8, 8–10 oz]',
    packing: '[e.g. IQF, individually vacuum-packed fillets, 10 lb cartons]',
    catchMethod: 'Bottom longline or traps [confirm]',
  },
  {
    product: 'Canned tuna',
    species: 'Light meat tuna: <i>Katsuwonus pelamis</i> (skipjack) or <i>Thunnus albacares</i> (yellowfin) [confirm species]',
    forms: 'Solid, chunk, flakes or shredded; in vegetable oil',
    sizes: 'Net weight per can: 80 g (2.8 oz), 100 g (3.5 oz), 160 g (5.6 oz), 165 g (5.8 oz), 185 g (6.5 oz), 1,750 g (61.7 oz)',
    packing: '[cans per carton]; private label available',
    catchMethod: '[confirm]; dolphin-safe documentation with every shipment',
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
  water: { file: 'water.jpg', alt: '', caption: 'Background image', placeholder: true },

  // Slots below stay hidden until the owner supplies a real photo.
  packing: null, // shown next to "Checks before loading"
  partnerFacility: null, // shown in Quality; its caption is always "Partner facility"
  founder: null, // shown beside the founder's name
};
