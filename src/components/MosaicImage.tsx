import { pexelsCors, photoCandidates } from "@/lib/photoDelivery";
import { useEffect, useMemo, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { REDUCED } from "@/lib/env";

type Props = {
  src: string;
  sizes?: string;
  alt: string;
  className?: string;
  cols?: number;
  rows?: number;
  /** Where the photo is anchored inside its frame. */
  position?: string;
  parallax?: boolean;
  eager?: boolean;
};

const palette = ["#0b2e8a", "#0b2e8a", "#071c57", "#0b2e8a", "#e0372f"];

/**
 * A photo hidden behind a grid of brand-coloured tiles (the colours of the foundation's step-and-repeat
 * banner). Tiles drop away at random as it scrolls into view, then the photo drifts gently as you scroll.
 */
export function MosaicImage({ src, sizes = "(max-width: 767px) 100vw, min(45vw, 640px)", alt, className = "", cols = 6, rows = 8, position = "center", parallax = true, eager }: Props) {
  const wrap = useRef<HTMLDivElement>(null);

  const cells = useMemo(
    () =>
      Array.from({ length: cols * rows }, (_, i) => {
        const h = Math.sin((i + 1) * 12.9898) * 43758.5453;
        const r = h - Math.floor(h);
        return palette[Math.floor(r * palette.length)];
      }),
    [cols, rows]
  );

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const tiles = el.querySelectorAll(".mosaic-cell");
    const drift = el.querySelector(".mosaic-drift");
    const img = el.querySelector("img");
    if (REDUCED) {
      gsap.set(tiles, { autoAlpha: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set(img, { scale: 1.22 });
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top 84%", once: true } })
        .to(tiles, { autoAlpha: 0, duration: 0.3, ease: "none", stagger: { amount: 1.1, from: "random" } }, 0)
        .to(img, { scale: 1, duration: 2, ease: "power3.out" }, 0);
      if (parallax) {
        gsap.fromTo(
          drift,
          { yPercent: -5 },
          { yPercent: 5, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }
        );
      }
    }, wrap);
    return () => ctx.revert();
  }, [parallax]);

  return (
    <div ref={wrap} className={`relative overflow-hidden bg-ulf-deep ${className}`}>
      <div className="mosaic-drift absolute inset-x-0 -top-[7%] h-[114%]">
        <img
          src={src}
          crossOrigin={pexelsCors(src)}
          srcSet={photoCandidates(src)}
          sizes={sizes}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover"
          style={{ objectPosition: position }}
        />
      </div>
      <div
        className="absolute inset-0 grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
        aria-hidden="true"
      >
        {cells.map((c, i) => (
          <span key={i} className="mosaic-cell block" style={{ background: c, boxShadow: `0 0 0 0.75px ${c}` }} />
        ))}
      </div>
    </div>
  );
}
