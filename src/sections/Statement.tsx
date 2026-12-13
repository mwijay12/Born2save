import { pexelsCors, photoCandidates } from "@/lib/photoDelivery";
import { Fragment, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { REDUCED } from "@/lib/env";
import { useSiteConfig, imageOf, type SiteImage } from "@/lib/siteConfig";
import { Button } from "@/components/Button";

type Phrase = { photo?: SiteImage; words: string };

/** The statement of purpose. Each word darkens as you scroll through it, like reading by lamplight. */
export function Statement() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const config = useSiteConfig();
  const phrases: Phrase[] = [
    { words: "We are a Tanzanian foundation for people facing hard times." },
    { photo: imageOf(config, "pillA"), words: "We care for orphans, widows and elders," },
    { photo: imageOf(config, "pillB"), words: "and open doors for young people." },
    { photo: imageOf(config, "pillC"), words: "Love is where we start." },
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
          className="font-display max-w-[13.5em] text-[clamp(1.85rem,6.6vw,6.5rem)] leading-[1.12] font-medium tracking-[-0.012em] text-ink"
        >
          {phrases.map(({ photo, words }) => {
            const [first, ...rest] = words.split(" ");
            return (
              <Fragment key={words}>
                {/* Keep each photo and its first word on the same line. */}
                <span className="inline-flex items-baseline whitespace-nowrap">
                  {photo && (
                    <img
                      className="sw sw-pill mr-[0.22em] shrink-0 h-[0.74em] w-[1.5em] rounded-full object-cover"
                      src={photo.src}
                      crossOrigin={pexelsCors(photo.src)}
                      srcSet={photoCandidates(photo.src)}
                      sizes="clamp(45px, 10vw, 156px)"
                      alt={photo.alt}
                      loading="lazy"
                      aria-hidden="true"
                    />
                  )}
                  <span className="sw">{first}</span>
                </span>
                {rest.map((word, index) => (
                  <Fragment key={index}>
                    {" "}<span className="sw">{word}</span>
                  </Fragment>
                ))}{" "}
              </Fragment>
            );
          })}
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
