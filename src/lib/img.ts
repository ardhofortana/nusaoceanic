import type { ImageMetadata } from 'astro';

// Every image in src/assets/img, looked up by file name from src/data/site.ts.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/img/*.{jpg,jpeg,png,webp,avif}', { eager: true });

export function img(file: string): ImageMetadata {
  const hit = Object.entries(files).find(([k]) => k.endsWith(`/${file}`));
  if (!hit) throw new Error(`Image not found in src/assets/img: ${file}`);
  return hit[1].default;
}
