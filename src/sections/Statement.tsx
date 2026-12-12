import { Fragment, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { REDUCED } from "@/lib/env";
import { useSiteConfig, imageOf } from "@/lib/siteConfig";
import { Button } from "@/components/Button";

type Token = string | { img: string };


/** The statement of purpose. Each word darkens as you scroll through it, like reading by lamplight. */
export function Statement() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const config = useSiteConfig();
  const TOKENS: Token[] = [
    "We are a Tanzanian foundation for people facing hard times.",
    { img: imageOf(config, "pillA").src },
    "We care for orphans, widows and elders,",
    { img: imageOf(config, "pillB").src },
    "and open doors for young people.",
    { img: imageOf(config, "pillC").src },
    "Love is where we start.",
  ];

  useEffect(() => {
    if (REDUCED || !text.current) return;
    const ctx = gsap.context(() => {
      const words = text.current!.querySelectorAll(".sw");
      const pills = text.current!.querySelectorAll(".sw-pill");
      gsap.set(words, { opacity: 0.13 });
      gsap.set(pills, { filter: "grayscale(1)" });
      gsap
        .timeline({
          scrollTrigger: { trigger: text.current, start: "top 80%", end: "bottom 55%", scrub: 0.5 },
        })
        .to(words, { opacity: 1, ease: "none", stagger: 0.12 }, 0)
        .to(pills, { filter: "grayscale(0)", ease: "none", stagger: 0.8 }, 0);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="story" data-cursor-mode="dot" className="grain-section relative bg-paper px-4 py-28 md:px-10 md:py-52">
      <div className="mx-auto max-w-[1400px]">
        <p
          ref={text}
          className="font-display max-w-[22ch] text-[clamp(2.35rem,7vw,7.2rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance text-ink md:max-w-[21ch]"
        >
          {TOKENS.map((t, i) =>
            typeof t === "string" ? (
              <Fragment key={i}>
                {t.split(" ").map((w, j) => (
                  <Fragment key={j}>
                    <span className="sw inline-block">{w}</span>{" "}
                  </Fragment>
                ))}
              </Fragment>
            ) : (
              <Fragment key={i}>
                <span
                  className="sw sw-pill mx-[0.08em] inline-block h-[0.74em] w-[1.5em] rounded-full bg-cover bg-center align-baseline"
                  style={{ backgroundImage: `url(${t.img})` }}
                  aria-hidden="true"
                />{" "}
              </Fragment>
            )
          )}
        </p>
        <div className="mt-14 md:mt-24">
          <Button
            href="#about"
            variant="outline"
            arrow
            className="!h-[4.25rem] !px-9 !text-[1.1rem] font-semibold md:!h-[4.75rem] md:!px-11 md:!text-[1.25rem]"
          >
            Meet the foundation
          </Button>
        </div>
      </div>
    </section>
  );
}
