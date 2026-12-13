import { useSiteConfig, imageOf } from "@/lib/siteConfig";
import { MaskText } from "@/components/MaskText";
import { MosaicImage } from "@/components/MosaicImage";
import { Scramble } from "@/components/TextFx";

export function About() {
  const config = useSiteConfig();
  const main = imageOf(config, "aboutMain");
  const small = imageOf(config, "aboutSmall");
  return (
    <section id="about" data-cursor-mode="native" className="relative bg-paper px-4 pt-24 pb-32 md:px-10 md:pt-40 md:pb-48">
      <div className="mx-auto grid max-w-[1400px] gap-24 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7 lg:pr-12">
          <div className="border-t border-ink/15 pt-6 md:pt-8">
            <Scramble as="h2" text="Our vision" hover={false} className="font-sans block text-[1.3rem] font-semibold tracking-[-0.02em] text-[var(--vision)] md:text-[1.5rem]" />
            <MaskText
              as="p"
              className="font-display mt-6 text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.18] font-medium tracking-[-0.03em]"
            >
              A caring, self-reliant society where everyone lives with dignity, hope and purpose.
            </MaskText>
          </div>

          <div className="mt-16 border-t border-ink/15 pt-6 md:mt-28 md:pt-8">
            <Scramble as="h2" text="Our mission" hover={false} className="font-sans block text-[1.3rem] font-semibold tracking-[-0.02em] text-[var(--mission)] md:text-[1.5rem]" />
            <MaskText
              as="p"
              className="font-display mt-6 text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.18] font-medium tracking-[-0.03em]"
            >
              We bring aid, education and health care to vulnerable communities, nurture young talent, and help young people and women earn a steady income.
            </MaskText>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <div className="relative mx-auto max-w-[30rem] lg:mr-0 lg:ml-auto">
            <MosaicImage
              src={main.src}
              sizes="min(calc(100vw - 32px), 480px)"
              alt={main.alt}
              className="aspect-[4/5] w-full rounded-t-full"
              cols={7}
              rows={9}
              position={main.position ?? "50% 30%"}
            />
            <div className="absolute -bottom-12 -left-3 w-[44%] md:-bottom-16 md:-left-16">
              <MosaicImage
                src={small.src}
                sizes="min(44vw, 212px)"
                alt={small.alt}
                className="aspect-square w-full rounded-full border-[6px] border-paper"
                cols={4}
                rows={4}
                position={small.position ?? "55% 40%"}
                parallax={false}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
