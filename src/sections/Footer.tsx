import { useEffect, useRef, useState } from "react";
import { ArrowUp, Download, Settings2 } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { REDUCED } from "@/lib/env";
import { goTo, goTop } from "@/lib/scroll";
import { NAV_LINKS } from "@/lib/content";
import { useSiteConfig, digits } from "@/lib/siteConfig";
import { downloadPartnershipPack } from "@/lib/pdf";
import { AltrawareLogo, HeartMark, LogoMark } from "@/components/Logo";
import { Scramble, WeightField } from "@/components/TextFx";

/** Echoes the foundation's step-and-repeat event backdrop: the badge and tagline, tiled. */
function Backdrop() {
  return (
    <div className="footer-pattern pointer-events-none absolute inset-0 grid grid-cols-3 content-around gap-y-10 overflow-hidden opacity-[0.07] md:grid-cols-6" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <div key={i} className="flex flex-col items-center gap-2 text-white">
          <HeartMark mono="#ffffff" className="h-10 w-10 md:h-14 md:w-14" />
          <span className="font-display text-base font-semibold tracking-[-0.01em]">born2savelife</span>
        </div>
      ))}
    </div>
  );
}

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const config = useSiteConfig();
  const { org } = config;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (REDUCED) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".footer-pattern", { yPercent: -10 }, { yPercent: 10, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } });
      gsap.from(".footer-word", {
        yPercent: 60,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom bottom", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={root} data-cursor-mode="blob" className="relative overflow-hidden bg-night px-4 pt-16 pb-28 text-white md:px-10 md:pt-24 md:pb-10">
      <Backdrop />
      <div className="relative mx-auto max-w-[1400px]">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-4">
              <LogoMark size={72} tone="white" cavity="#06112c" />
              <p className="font-display text-[1.7rem] leading-[1.02] font-semibold tracking-[-0.02em]">
                Unconditional Love
                <span className="block text-[1.1rem] font-medium text-white/60">Foundation</span>
              </p>
            </div>
            <p className="mt-8 max-w-sm text-[1.15rem] leading-[1.55] text-white/75">
              Care, schooling and health support for orphans, widows, elders and young people in Tanzania.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setBusy(true);
                  void downloadPartnershipPack(config)
                    .catch(() => undefined)
                    .finally(() => setBusy(false));
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-[0.9rem] font-medium text-white/85 transition-colors hover:border-white hover:text-white disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {busy ? "Preparing..." : "Partnership pack (PDF)"}
              </button>
              <a
                href="#/admin"
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.9rem] font-medium text-white/45 transition-colors hover:bg-white/5 hover:text-white/80"
              >
                <Settings2 className="h-4 w-4" aria-hidden="true" /> Admin
              </a>
            </div>
          </div>

          <nav className="md:col-span-3" aria-label="Footer">
            <ul className="space-y-1">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(l.href);
                    }}
                    className="font-display inline-block py-1 text-[1.6rem] font-medium tracking-[-0.02em] text-white/85 transition-colors hover:text-white"
                  >
                    <Scramble text={l.label} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <a href={`tel:${digits(org.phone)}`} className="font-display text-[1.6rem] font-medium tracking-[-0.02em] tabular-nums hover:text-[#ff8f86]">
              {org.phone}
            </a>
            {org.email && (
              <a href={`mailto:${org.email}`} className="mt-2 block break-all text-[1rem] text-white/70 hover:text-white">
                {org.email}
              </a>
            )}
            <p className="mt-3 text-[1.1rem] text-white/70">{org.location || "Tanzania"}</p>
          </div>
        </div>

        <div className="overflow-hidden pt-20 md:pt-28">
          <p className="footer-word font-display text-[clamp(3rem,15vw,13rem)] leading-[0.85] tracking-[-0.04em] whitespace-nowrap text-white/90">
            <WeightField text="Born2SaveLife" />
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-6 text-[1rem] text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p>© {new Date().getFullYear()} {org.name}</p>
            <p className="mt-1 text-white/50">Photos: Pexels, until the foundation’s own arrive.</p>
            <a
              href="https://altra.tanzaniareach.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-2 text-[0.9rem] text-white/65 transition-colors hover:text-white"
            >
              <AltrawareLogo size={22} />
              <span>
                Engineered by <strong className="font-medium text-white/90">Altraware Technology Ltd</strong>
              </span>
            </a>
          </div>
          <button
            type="button"
            onClick={goTop}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3 whitespace-nowrap transition-colors hover:text-white"
          >
            Back to top
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
