import { pexelsCors, photoCandidates } from "@/lib/photoDelivery";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { REDUCED } from "@/lib/env";
import { useSiteConfig, imageOf } from "@/lib/siteConfig";
import { MaskText } from "@/components/MaskText";
import { LensRings } from "@/components/Illustrations";
import { Button } from "@/components/Button";

export function Belief() {
  const root = useRef<HTMLElement>(null);
  const config = useSiteConfig();
  const image = imageOf(config, "belief");

  useEffect(() => {
    if (REDUCED) return;
    const ctx = gsap.context(() => {
      const trigger = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo(".belief-bg", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: trigger });
      gsap.fromTo(".belief-lens", { rotation: -30 }, { rotation: 60, ease: "none", scrollTrigger: trigger });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-cursor-mode="spot" className="relative isolate overflow-hidden bg-ulf-deep px-4 pt-28 pb-48 text-white md:px-10 md:pt-52 md:pb-72">
      <div className="absolute inset-0 -z-10">
        <div className="belief-bg absolute inset-x-0 -top-[8%] h-[116%]">
          <img
            src={image.src}
            crossOrigin={pexelsCors(image.src)}
            srcSet={photoCandidates(image.src)}
            sizes="100vw"
            alt={image.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-ulf-deep/82" />
        <div className="absolute inset-0 bg-gradient-to-t from-ulf-deep via-transparent to-ulf-deep/60" />
      </div>

      <div className="pointer-events-none absolute top-1/2 -right-[28%] -z-10 w-[130vw] max-w-[1100px] -translate-y-1/2 md:-right-[10%]">
        <LensRings className="belief-lens h-auto w-full text-white/20" />
      </div>

      <div className="mx-auto max-w-[1400px]">
        <MaskText
          as="blockquote"
          className="font-display max-w-[13ch] text-[clamp(2.8rem,8.4vw,8.4rem)] leading-[1.04] font-medium tracking-[-0.03em] text-balance text-white"
        >
          Everyone deserves dignity, hope and purpose.
        </MaskText>
        <p className="mt-9 max-w-[46ch] text-[1.25rem] leading-[1.6] text-white/85 md:mt-14 md:text-[1.4rem]">
          That belief decides where we go, who we sit with and what we build together.
        </p>
        <div className="mt-10 md:mt-12">
          <Button href="#contact" variant="light" arrow className="!h-[4.25rem] !px-9 !text-[1.1rem] font-semibold md:!text-[1.2rem]">
            Stand with us
          </Button>
        </div>
      </div>
    </section>
  );
}
