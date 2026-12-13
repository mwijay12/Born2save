// Keep studio uploads and custom image URLs unchanged. Only the Pexels CDN
// understands the size parameters used by the default photographs.
export function pexelsCors(src: string) {
  return src.startsWith('https://images.pexels.com/') ? 'anonymous' : undefined;
}

export function smallerPhoto(src: string, width: number, quality = 72) {
  if (!pexelsCors(src)) return src;
  const url = new URL(src);
  const original = Number(url.searchParams.get('w'));
  const height = Number(url.searchParams.get('h'));
  if (!height || original <= width) return src;
  url.searchParams.set('w', String(width));
  url.searchParams.set('h', String(Math.round(height * width / original)));
  url.searchParams.set('q', String(quality));
  return url.href;
}

export function photoCandidates(src: string) {
  if (src === '/images/ulf-community.webp') return `/images/ulf-community-small.webp 144w, ${src} 420w`;
  if (!pexelsCors(src)) return undefined;
  const original = Number(new URL(src).searchParams.get('w'));
  if (!original) return undefined;
  return [...[120, 240, 360, 480, 640, 768, 960, 1440].filter(w => w < original), original]
    .map(w => `${smallerPhoto(src, w)} ${w}w`).join(', ');
}

// The HTML preload, intro, visible image and WebGL texture must agree.
export const compactHeroQuery = '(max-width: 767px)';
export function heroSource(src: string, compact = typeof window === "undefined" || window.matchMedia(compactHeroQuery).matches) {
  return compact ? smallerPhoto(src, 1440, 55) : src;
}
