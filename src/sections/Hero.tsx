import { useEffect, useRef, useState } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { COARSE, REDUCED } from "@/lib/env";
import { useSiteConfig, imageOf } from "@/lib/siteConfig";
import { heroSource } from "@/lib/photoDelivery";
import { LensCanvas } from "@/components/LensCanvas";
import { RotatingBadge } from "@/components/RotatingBadge";
import { Button } from "@/components/Button";
import { Typewriter } from "@/components/TextFx";

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const [hint, setHint] = useState(true);
  const config = useSiteConfig();
  const hero = imageOf(config, "hero");
  const focus = Math.min(1, Math.max(0, Number.parseFloat((hero.position ?? "62% 50%").split(" ")[0]) / 100 || 0.62));

  // The hint has done its job a moment after the first touch or movement.
  useEffect(() => {
    let timer = 0;
    const first = () => {
      timer = window.setTimeout(() => setHint(false), 2600);
    };
    window.addEventListener("pointerdown", first, { once: true, passive: true });
    window.addEventListener("pointermove", first, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", first);
      window.removeEventListener("pointermove", first);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      const title = h1.current!;
      gsap.set(title, { visibility: "visible" });
      if (REDUCED || COARSE) {
        gsap.set(".hero-fade", { autoAlpha: 1 });
        return;
      }
      const split = SplitText.create(title, { type: "lines,chars", mask: "lines" });
      gsap.from(split.chars, { yPercent: 118, duration: 0.85, ease: "power4.out", stagger: 0.02 });
      gsap.fromTo(
        ".hero-fade",
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.12, delay: 0.35 }
      );
    }, root);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section ref={root} id="top" data-cursor="hide" className="relative isolate min-h-[100svh] w-full overflow-hidden bg-night text-white">
      <LensCanvas
        src={heroSource(hero.src)}
        alt={hero.alt}
        ready={ready}
        focus={focus}
      />

      {/* Deep atmospheric fade at the bottom so the hero melts cleanly into the wave below */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-44 bg-gradient-to-b from-transparent via-night/60 to-night md:h-56"
      />

      <div className="pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-between gap-6 px-4 pt-[5.75rem] pb-20 md:px-10 md:pt-28 md:pb-32">
        <div>
          <p
            aria-hidden={!hint}
            className={`hero-fade inline-flex items-center gap-3 rounded-full bg-white/12 py-2 pr-4 pl-3 text-[1rem] text-white/90 ring-1 ring-white/20 backdrop-blur-md transition-opacity duration-700 ${
              hint ? "" : "!opacity-0"
            }`}
          >
            <span className="pulse-dot relative block h-2 w-2 rounded-full bg-signal" />
            {COARSE ? "Drag to look closer" : "Move to look closer"}
          </p>
        </div>

        <div>
          <h1
            ref={h1}
            className="mask-text font-display text-[clamp(2.3rem,min(12vw,13svh),12.5rem)] leading-[1] font-medium tracking-[-0.035em]"
          >
            <span className="block">Love without</span>
            <span className="block">conditions.</span>
          </h1>

          <div className="mt-6 flex flex-col gap-7 md:mt-10 md:flex-row md:items-end md:justify-between">
            <div className="hero-fade max-w-[34rem]">
              <p className="font-sans text-[clamp(1.25rem,2.2vw,2rem)] leading-[1.3] font-semibold tracking-[-0.025em]">
                We stand with{" "}
                <Typewriter
                  phrases={["orphans.", "widows.", "elders.", "young people.", "women building a future."]}
                  className="text-[#ff8f86]"
                  start={ready}
                />
              </p>
              <p className="mt-3 text-[1.15rem] leading-[1.55] text-white/85 md:text-[1.25rem]">
                Care, schooling and health support for families in Tanzania.
              </p>
              <div className="pointer-events-auto mt-6 flex flex-wrap gap-2.5">
                <Button href="#contact" variant="red" arrow>
                  Support our work
                </Button>
                <Button href="#work" variant="ghost">
                  See what we do
                </Button>
              </div>
            </div>
            <RotatingBadge className="hero-fade pointer-events-auto hidden text-white md:grid" size={148} />
          </div>
        </div>
      </div>
    </section>
  );
}
