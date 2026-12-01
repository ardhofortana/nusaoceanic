// Product cards in the Products carousel, in the order they appear.
// To add a product: put its photo in src/assets/img/ and add an entry here.
// `placeholder: true` marks an AI-generated stand-in photo (shows a label
// and blocks launch until replaced).
import { site, confirmTag } from './site';

export type Product = {
  name: string;
  // may contain [placeholders]; they are highlighted on the page
  text: string;
  image: { file: string; alt: string; placeholder: boolean };
};

export const products: Product[] = [
  {
    name: 'Loligo squid',
    text: 'Wild-caught Indonesian squid with firm, white flesh. Available whole or cleaned, IQF or block frozen. A dependable second source for buyers who currently import from China or Thailand.',
    image: { file: 'squid.jpg', alt: 'Close-up of whole fresh squid with speckled skin', placeholder: false },
  },
  {
    name: 'Baby octopus',
    text: 'Whole cleaned baby octopus, beak and eyes removed, IQF. Uniform sizing for foodservice and retail packs.',
    image: { file: 'octopus.jpg', alt: 'Whole cleaned baby octopus on crushed ice', placeholder: false },
  },
  {
    name: 'Snapper',
    text: 'Wild-caught Indonesian snapper, whole or as skin-on fillets. Line- and trap-caught only, so it meets US import rules on fishing gear.',
    image: { file: 'snapper.jpg', alt: 'Three whole snapper on a white background', placeholder: false },
  },
  {
    name: 'Canned tuna',
    text: `Light meat tuna (${site.tunaSpecies}): solid, chunk, flakes or shredded, in vegetable oil. Cans from 80 g to 1,750 g. Private label available${confirmTag(site.confirmed.tunaPrivateLabel)}.`,
    image: { file: 'canned-tuna.jpg', alt: 'Open can of tuna chunks in water', placeholder: false },
  },
];
