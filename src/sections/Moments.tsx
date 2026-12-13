import { useSiteConfig } from "@/lib/siteConfig";
import { MaskText } from "@/components/MaskText";
import { Typewriter } from "@/components/TextFx";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Slide } from "@/components/ui/webgl-transition-slider";

const Slider = lazy(() => import("@/components/ui/webgl-transition-slider"));

export function Moments() {
  const gallery = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: "1200px" });
    observer.observe(gallery.current!);
    return () => observer.disconnect();
  }, []);
  const config = useSiteConfig();
  const slides: Slide[] = config.gallery
    .filter((g) => g.src)
    .map((g) => ({ src: g.src, alt: g.alt, title: g.title, caption: g.caption }));
  return (
    <section id="moments" data-cursor-mode="ring" className="relative bg-night pt-24 text-white md:pt-44">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 pb-10 md:flex-row md:items-end md:justify-between md:px-10 md:pb-20">
        <MaskText
          as="h2"
          className="font-display max-w-[12ch] text-[clamp(2.8rem,7.4vw,7rem)] leading-[1.04] font-medium tracking-[-0.03em]"
        >
          Moments that keep us going.
        </MaskText>
        <p className="max-w-[24rem] text-[1.2rem] leading-[1.55] text-white/80 md:text-[1.3rem]">
          <Typewriter phrases={["Drag, swipe or use the arrows."]} once typeMs={42} />
        </p>
      </div>

      <div ref={gallery} data-cursor="Drag" className="h-[74svh] min-h-[500px] w-full md:h-[84svh]">
        {near && <Suspense fallback={null}>
          <Slider
            slides={slides.length ? slides : [{ src: config.gallery[0]?.src ?? "", alt: "Moments", title: "Together", caption: "Nobody faces hard times alone." }]}
            effect="liquid"
            intensity={0.75}
            duration={1.15}
            autoplay={3.6}
            className="h-full w-full"
          />
        </Suspense>}
      </div>
    </section>
  );
}
