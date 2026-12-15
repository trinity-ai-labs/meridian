import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const doc = new DOMParser().parseFromString(html, 'text/html');
const homepage: string = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).homepage;

const og = (p: string) => doc.querySelector(`meta[property="og:${p}"]`)?.getAttribute('content');
const tw = (n: string) => doc.querySelector(`meta[name="twitter:${n}"]`)?.getAttribute('content');

// A broken link preview shows nothing in the product and is cached publicly once shared.
describe('link preview metadata', () => {
  it('carries the og and twitter tags and one description', () => {
    const descriptions = doc.querySelectorAll('meta[name="description"]');
    expect(descriptions).toHaveLength(1);
    const description = descriptions[0].getAttribute('content');
    expect(description).toBeTruthy();
    for (const p of ['title', 'description', 'type', 'url', 'image']) expect(og(p)).toBeTruthy();
    expect(tw('card')).toBe('summary_large_image');
    for (const n of ['title', 'description', 'image']) expect(tw(n)).toBeTruthy();
    expect(og('description')).toBe(description);
    expect(tw('description')).toBe(description);
  });

  it('points urls and images under the package homepage', () => {
    expect(og('url')!.startsWith(homepage)).toBe(true);
    for (const image of [og('image')!, tw('image')!]) {
      expect(image.startsWith(homepage)).toBe(true);
      expect(image.endsWith('og-image.png')).toBe(true);
    }
  });

  it('ships a 1200x630 png image', () => {
    const png = readFileSync(join(root, 'public', 'og-image.png'));
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
});
