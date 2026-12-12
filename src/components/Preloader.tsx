import { useEffect, useRef } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { REDUCED } from "@/lib/env";
import { imageOf, siteStore } from "@/lib/siteConfig";
import { LogoMark } from "./Logo";

// The curtain is an SVG path. Flat at the bottom, then a belly, then gone off the top.
const FLAT = "M0 0 H100 V100 Q50 100 0 100 Z";
const BELLY = "M0 0 H100 V62 Q50 112 0 62 Z";
const GONE = "M0 0 H100 V0 Q50 0 0 0 Z";

const loadImage = (src: string) =>
  new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });

type Props = { onReveal: () => void; onDone: () => void };

/**
 * A heartbeat draws across the screen and passes through the badge. The counter reflects real
 * work: fonts and the hero photograph. When both are in, the blue curtain lifts.
 */
export function Preloader({ onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const shape = useRef<SVGPathElement>(null);
  const ecg = useRef<SVGPathElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const sub = useRef<HTMLParagraphElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    const assets = Promise.race([
      Promise.all([document.fonts.ready, loadImage(imageOf(siteStore.snapshot(), "hero").src)]),
      new Promise((r) => setTimeout(r, 7000)),
    ]);

    const ctx = gsap.context(() => {
      const count = { v: 0 };
      const paint = () => {
        if (counter.current) counter.current.textContent = String(Math.round(count.v));
      };

      if (REDUCED) {
        gsap.set([badge.current, name.current, sub.current], { autoAlpha: 1 });
        assets.then(() => {
          if (!alive) return;
          onReveal();
          gsap.to(root.current, { autoAlpha: 0, duration: 0.5, onComplete: onDone });
        });
        return;
      }

      const split = SplitText.create(name.current!, { type: "lines,chars", mask: "lines" });

      const intro = gsap.timeline();
      intro
        .fromTo(ecg.current, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.7, ease: "power1.inOut" }, 0.1)
        .from(badge.current, { scale: 0.55, autoAlpha: 0, duration: 1, ease: "back.out(1.7)" }, 0.55)
        .from(split.chars, { yPercent: 118, duration: 0.95, stagger: 0.022, ease: "power4.out" }, 0.95)
        .from(sub.current, { autoAlpha: 0, y: 12, duration: 0.7, ease: "power3.out" }, 1.45)
        .from(foot.current, { autoAlpha: 0, duration: 0.6 }, 0.4)
        .to(count, { v: 86, duration: 2.1, ease: "power2.out", onUpdate: paint }, 0);

      const exit = gsap.timeline({ paused: true, onComplete: onDone });
      exit
        .to(count, { v: 100, duration: 0.45, ease: "power1.out", onUpdate: paint })
        .to(
          [stage.current, foot.current],
          { yPercent: -18, autoAlpha: 0, duration: 0.6, ease: "power2.in" },
          "+=0.2"
        )
        .to(shape.current, { attr: { d: BELLY }, duration: 0.6, ease: "power2.in" }, "<0.1")
        .to(shape.current, { attr: { d: GONE }, duration: 0.95, ease: "power3.out" })
        .add(onReveal, "<0.15");

      Promise.all([
        assets,
        new Promise<void>((resolve) => intro.eventCallback("onComplete", () => resolve())),
      ]).then(() => {
        if (alive) exit.play();
      });
    }, root);

    return () => {
      alive = false;
      ctx.revert();
    };
  }, [onReveal, onDone]);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[300] text-white"
      role="status"
      aria-live="polite"
      aria-label="Loading Unconditional Love Foundation"
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path ref={shape} d={FLAT} fill="#0b2e8a" />
      </svg>

      <div ref={stage} className="relative flex h-full flex-col items-center justify-center px-6">
        <div className="relative flex w-[min(94vw,900px)] items-center justify-center">
          <svg
            className="absolute top-1/2 left-0 w-full -translate-y-1/2"
            viewBox="0 0 900 120"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={ecg}
              d="M0 60 H170 L196 60 L216 22 L246 100 L270 60 L292 60 L304 48 L316 60 H600 L626 60 L646 18 L678 104 L704 60 H900"
              stroke="#fff"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div ref={badge} className="relative rounded-full bg-ulf p-2.5">
            <LogoMark tone="white" cavity="#0b2e8a" className="h-[clamp(88px,15vw,150px)] w-[clamp(88px,15vw,150px)]" />
          </div>
        </div>

        <h2
          ref={name}
          className="font-display mt-10 max-w-[18ch] text-center text-[clamp(2.1rem,6.6vw,5.2rem)] leading-[0.95] font-semibold tracking-[-0.024em] md:max-w-none"
        >
          Unconditional Love Foundation
        </h2>
        <p ref={sub} className="mt-5 text-[1.1rem] text-white/80">
          Born2SaveLife
        </p>
      </div>

      <div
        ref={foot}
        className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-6 md:px-10 md:pb-9"
      >
        <p className="font-display flex items-start leading-none font-semibold tracking-[-0.035em] tabular-nums text-[clamp(4.5rem,15vw,11rem)]">
          <span ref={counter}>0</span>
          <span className="mt-[0.12em] ml-1 text-[0.28em] text-white/50">%</span>
        </p>
        <p className="max-w-[15rem] pb-3 text-right text-[1.05rem] leading-snug text-white/80">
          Care, schooling and health, with dignity.
        </p>
      </div>
    </div>
  );
}
