import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = file => readFileSync(`dist/${file}`, 'utf8');
const html = read('index.html');
const sitemap = read('sitemap.xml');
const once = pattern => {
  const matches = [...html.matchAll(pattern)];
  assert.equal(matches.length, 1, `Expected one ${pattern}`);
  return matches[0][1];
};
const meta = key => once(new RegExp(`<meta (?:property|name)="${key}" content="([^"]+)"`, 'g'));
assert.doesNotMatch(html, /__[A-Z_]+__/);
const base = once(/<link rel="canonical" href="([^"]+)"/g);
assert.equal(new URL(base).protocol, 'https:');
assert.equal(meta('og:url'), base);
assert.equal(meta('og:title'), meta('twitter:title'));
assert.equal(meta('og:description'), meta('twitter:description'));
assert.equal(meta('og:image:alt'), meta('twitter:image:alt'));
const card = meta('og:image');
assert.equal(card, meta('twitter:image'));
assert.ok(card.startsWith(base) && existsSync(`dist${new URL(card).pathname}`));
const ngo = JSON.parse(once(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/g));
assert.equal(ngo.url, base);
assert.equal(ngo.image, card);
assert.ok(read('robots.txt').includes(`Sitemap: ${base}sitemap.xml`));
assert.ok(sitemap.includes(`<loc>${base}</loc>`));
const images = [...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m => m[1]);
assert.ok(images.includes(ngo.logo));
assert.ok(images.length > 1, 'No photographs listed');
assert.equal(new Set(images).size, images.length);
const mobile = once(/<template id="mobile-home">([\s\S]+?)<\/template>/g);
assert.match(mobile, /<h1\b/);
assert.match(mobile, /Care, schooling and health support/);
const preload = once(/<link rel="preload" as="image" media="\(max-width: 767px\)" href="([^"]+)"/g);
assert.ok(mobile.includes(`<img src="${preload}"`), 'Mobile hero must reuse the preload');
assert.doesNotMatch(html, /<link rel="stylesheet"/);
assert.match(html, /<style>[^]*?@font-face/);
const fallback = once(/<noscript>([\s\S]+?)<\/noscript>/g);
const photos = [...fallback.matchAll(/<img src="([^"]+)" alt="[^"]+"/g)];
assert.ok(photos.length >= images.length, 'Missing fallback images or alt text');
for (const [, src] of photos) {
  const url = new URL(src, base);
  assert.ok(images.includes(url.href), `Missing from sitemap: ${src}`);
  if (url.origin === new URL(base).origin) assert.ok(existsSync(`dist${url.pathname}`), src);
}
console.log(`${base} · ${images.length} image URLs · ${meta('robots')} · SEO checks passed`);
