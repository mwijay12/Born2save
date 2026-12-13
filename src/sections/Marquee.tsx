import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { scrollState } from "@/lib/scroll";
import { REDUCED } from "@/lib/env";
import { HeartMark } from "@/components/Logo";

type RowProps = { words: string[]; reverse?: boolean; outline?: boolean; mark: string };

/**
 * One line of giant type on a belt. It never stops, but it answers the scroll: it speeds up, leans
 * into the direction you're moving, and turns around when you scroll back up.
 */
function Row({ words, reverse = false, outline = false, mark }: RowProps) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || REDUCED) return;
    let x = 0;
    let vel = 0;
    let half = 0;
    const resize = new ResizeObserver(([entry]) => {
      half = entry.contentRect.width / 2;
    });
    resize.observe(el);
    const setX = gsap.quickSetter(el, "x", "px");
    const setSkew = gsap.quickSetter(el, "skewX", "deg");
    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs, 50) / 1000;
      vel += (Math.max(-60, Math.min(60, scrollState.velocity)) - vel) * 0.12;
      const speed = 55 + Math.abs(vel) * 18;
      const dir = (reverse ? 1 : -1) * (vel < -0.5 ? -1 : 1);
      x += dir * speed * dt;
      if (!half) return;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      setX(x);
      setSkew(-vel * 0.12);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    });
    visibility.observe(el);
    return () => {
      visibility.disconnect();
      resize.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [reverse]);

  const items = [...words, ...words];
  return (
    <div className="overflow-hidden" aria-hidden="true">
      <div ref={track} className="flex w-max will-change-transform">
        {[0, 1].map((g) => (
          <div key={g} className="flex shrink-0 items-center">
            {items.map((w, i) => (
              <span key={i} className="flex items-center">
                <span
                  className={`font-display px-[0.3em] text-[clamp(4rem,12.5vw,11.5rem)] leading-[1.08] font-semibold tracking-[-0.035em] ${
                    outline ? "outline-text" : ""
                  }`}
                >
                  {w}
                </span>
                <HeartMark mono={mark} className="h-[clamp(1.8rem,4.6vw,4.2rem)] w-auto" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  return (
    <section data-cursor-mode="blob" className="relative overflow-hidden bg-ulf py-6 text-white md:py-12" aria-label="What we stand for">
      <h2 className="sr-only">Compassion, dignity, hope, community, empowerment</h2>
      <Row words={["Compassion", "Dignity", "Hope"]} mark="#ffffff" />
      <Row words={["Community", "Empowerment", "Care"]} reverse outline mark="#ff8f86" />
    </section>
  );
}
