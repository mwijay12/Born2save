import { useEffect, useRef, type ComponentType } from "react";
import { gsap } from "@/lib/gsap";
import { useSiteConfig, imageOf, type ImageKey } from "@/lib/siteConfig";
import { MaskText } from "@/components/MaskText";
import { MosaicImage } from "@/components/MosaicImage";
import { CareIllustration, EducationIllustration, HealthIllustration } from "@/components/Illustrations";

type Area = {
  id: string;
  title: string;
  body: string;
  tags: string[];
  imgKey: ImageKey;
  tone: string;
  chip: string;
  Art: ComponentType<{ className?: string }>;
};

const AREAS: Area[] = [
  {
    id: "care",
    title: "Community care",
    body: "Practical help and steady company for orphans, widows and elders, so nobody faces hardship alone.",
    tags: ["Orphans", "Widows", "Elders"],
    imgKey: "care",
    tone: "bg-ulf text-white",
    chip: "bg-white/12 ring-1 ring-white/25",
    Art: CareIllustration,
  },
  {
    id: "education",
    title: "Education",
    body: "School support and mentoring that help children and young people build skills and confidence.",
    tags: ["Children", "Young people", "Skills"],
    imgKey: "education",
    tone: "bg-signal text-white",
    chip: "bg-white/15 ring-1 ring-white/30",
    Art: EducationIllustration,
  },
  {
    id: "health",
    title: "Health and empowerment",
    body: "Health support, plus skills and income paths that let young people and women stand on their own.",
    tags: ["Wellbeing", "Youth", "Women"],
    imgKey: "health",
    tone: "bg-mist text-ink",
    chip: "ring-1 ring-ink/20",
    Art: HealthIllustration,
  },
];

const TOP = 88;
const STEP = 14;

/**
 * Three panels that stack like pages in a folder. Each one stays pinned while the next slides over it,
 * and sinks back and dims as it is covered. The line drawings are drawn in as each panel arrives.
 */
export function Focus() {
  const root = useRef<HTMLElement>(null);
  const config = useSiteConfig();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>(".focus-panel");
      panels.forEach((panel, i) => {
        const paths = panel.querySelectorAll("[data-draw]");
        gsap.fromTo(
          paths,
          { drawSVG: "0%" },
          {
            drawSVG: "100%",
            duration: 1.9,
            ease: "power2.inOut",
            stagger: 0.1,
            scrollTrigger: { trigger: panel, start: "top 72%", once: true },
          }
        );

        const next = panels[i + 1];
        if (next) {
          const scrub = { trigger: next, start: "top bottom", end: `top ${TOP + (i + 1) * STEP}`, scrub: true };
          gsap.to(panel.querySelector(".panel-inner"), { scale: 0.94, ease: "none", scrollTrigger: scrub });
          gsap.to(panel.querySelector(".panel-shade"), { opacity: 0.5, ease: "none", scrollTrigger: scrub });
        }
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="work" data-cursor-mode="ring" className="relative bg-paper px-3 pb-24 md:px-6 md:pb-44">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-6 px-1 pt-6 pb-12 md:flex-row md:items-end md:justify-between md:px-4 md:pb-24">
          <MaskText
            as="h2"
            className="font-display max-w-[12ch] text-[clamp(2.8rem,7.4vw,7rem)] leading-[0.95] font-semibold tracking-[-0.04em]"
          >
            Three ways we help.
          </MaskText>
          <p className="max-w-[26rem] text-[1.2rem] leading-[1.55] text-ink/75 md:text-[1.3rem]">
            Someone to lean on, a chance to learn, and the health to keep going.
          </p>
        </div>

        {AREAS.map((a, i) => {
          const image = imageOf(config, a.imgKey);
          return (
          <article
            key={a.id}
            className="focus-panel sticky mb-[5vh] last:mb-0"
            style={{ top: `${TOP + i * STEP}px` }}
            aria-labelledby={`area-${a.id}`}
          >
            <div
              className={`panel-inner relative flex h-[calc(100svh-7.5rem)] max-h-[820px] min-h-[500px] origin-top flex-col gap-4 overflow-hidden rounded-[2rem] p-5 md:flex-row md:gap-10 md:rounded-[2.75rem] md:p-10 ${a.tone}`}
            >
              <div className="flex flex-col gap-4 md:w-[56%] md:justify-between md:gap-0">
                <div className="flex items-start justify-between gap-4">
                  <h3
                    id={`area-${a.id}`}
                    className="font-display max-w-[9ch] text-[clamp(2.5rem,6.2vw,6rem)] leading-[0.92] font-semibold tracking-[-0.035em]"
                  >
                    {a.title}
                  </h3>
                  <a.Art className="h-auto w-24 shrink-0 opacity-90 md:w-60 lg:w-72" />
                </div>
                <div>
                  <p className="max-w-[28rem] text-[1.15rem] leading-[1.55] opacity-90 md:text-[1.3rem]">{a.body}</p>
                  <ul className="mt-4 flex flex-wrap gap-2 md:mt-6">
                    {a.tags.map((t) => (
                      <li key={t} className={`rounded-full px-4 py-2 text-[1rem] font-medium ${a.chip}`}>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <MosaicImage
                src={image.src}
                alt={image.alt}
                position={image.position ?? "50% 50%"}
                cols={6}
                rows={7}
                className="min-h-[130px] flex-1 rounded-[1.4rem] md:rounded-[2rem]"
              />
              <div className="panel-shade pointer-events-none absolute inset-0 bg-night opacity-0" />
            </div>
          </article>
          );
        })}
      </div>
    </section>
  );
}
