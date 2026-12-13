import { compactHeroQuery, heroSource } from './src/lib/photoDelivery';
import type { Plugin } from 'vite';
import { DEFAULT_CONFIG, IMAGE_SLOTS, imageOf } from './src/lib/siteConfig';

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Crawlers and messaging apps need public defaults, not one editor's localStorage. */
export function seo(siteUrl: string, preview: boolean): Plugin {
  const base = new URL(siteUrl);
  if (base.protocol !== 'https:' || base.href !== `${base.origin}/`) {
    throw new Error('SITE_URL must be an HTTPS origin without a path');
  }
  const absolute = (src: string) => new URL(src, base).href;
  const social = imageOf(DEFAULT_CONFIG, 'social');
  const hero = imageOf(DEFAULT_CONFIG, 'hero');
  const photos = [
    ...IMAGE_SLOTS.filter(({ key }) => key !== 'social' && key !== 'favicon')
      .map(({ key }) => imageOf(DEFAULT_CONFIG, key)),
    ...DEFAULT_CONFIG.gallery,
  ];
  const images = new Set(['/images/ulf-logo.jpg', ...photos.map(photo => photo.src)].map(absolute));
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${base.href}</loc>
${[...images].map(src => `    <image:image><image:loc>${escape(src)}</image:loc></image:image>`).join('\n')}
  </url>
</urlset>\n`;
  const robots = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base.href}sitemap.xml\n`;

  return {
    name: 'foundation-seo',
    transformIndexHtml(html) {
      return html.replace(/__SITE__/g, base.href)
        .replace(/__CARD__/g, escape(absolute(social.src)))
        .replace(/__CARD_ALT__/g, escape(social.alt))
        .replace('__HERO__', escape(hero.src))
        .replace('__COMPACT_HERO__', escape(heroSource(hero.src, true)))
        .replace(/__COMPACT_QUERY__/g, compactHeroQuery)
        .replace('__ROBOTS__', preview ? 'noindex, follow' : 'index, follow, max-image-preview:large')
        .replace('<!-- photos -->', () => photos.map(({ src, alt }) =>
          `<img src="${escape(src)}" alt="${escape(alt)}" crossorigin="anonymous" loading="lazy" width="600" style="max-width:100%;height:auto;margin:1rem auto">`
        ).join('\n'));
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    },
  };
}
