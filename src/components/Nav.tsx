import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Phone, Sun, X } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { COARSE, REDUCED } from "@/lib/env";
import { goTo, goTop, lockScroll } from "@/lib/scroll";
import { toggleTheme } from "@/lib/theme";
import { NAV_LINKS } from "@/lib/content";
import { useSiteConfig, digits, whatsapp } from "@/lib/siteConfig";
import { LogoMark } from "./Logo";
import { Button } from "./Button";
import { Scramble } from "./TextFx";

/**
 * One slim bar: badge and name on the left, navigation and controls on the right, with a
 * hairline of progress along its bottom edge. It hides while you read down and returns
 * the moment you scroll up.
 */
export function Nav({ ready }: { ready: boolean }) {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const openRef = useRef(false);
  const wasOpen = useRef(false);
  const [dark, setDark] = useState(false);
  const { org } = useSiteConfig();

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    if (!COARSE && !REDUCED) gsap.set(bar.current, { yPercent: -170 });
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!COARSE && !REDUCED) gsap.to(bar.current, { yPercent: 0, duration: 1.1, ease: "power4.out", delay: 0.35 });

    let last = window.scrollY;
    let hidden = false;
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      const dy = y - last;
      if (Math.abs(dy) < 6) return;
      last = y;
      const hide = dy > 0 && y > 420 && !openRef.current;
      if (hide !== hidden) {
        hidden = hide;
        gsap.to(bar.current, { yPercent: hide ? -170 : 0, duration: 0.6, ease: "power3.out", overwrite: "auto" });
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ready]);

  // Full-screen menu for phones: a circle of blue opens from the button.
  useEffect(() => {
    const m = menu.current;
    if (!m) return;
    const items = m.querySelectorAll(".menu-item");
    const foot = m.querySelector(".menu-foot");
    gsap.set(m, { autoAlpha: 0, clipPath: "circle(0% at 90% 38px)" });
    gsap.set(items, { yPercent: 115 });
    gsap.set(foot, { autoAlpha: 0, y: 24 });
    const t = gsap.timeline({ paused: true });
    t.set(m, { autoAlpha: 1 })
      .to(m, { clipPath: "circle(150% at 90% 38px)", duration: 0.95, ease: "power3.inOut" })
      .to(items, { yPercent: 0, duration: 0.9, stagger: 0.07, ease: "power4.out" }, "-=0.5")
      .to(foot, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.55");
    t.eventCallback("onReverseComplete", () => gsap.set(m, { autoAlpha: 0 }));
    tl.current = t;
    return () => {
      t.kill();
    };
  }, []);

  useEffect(() => {
    openRef.current = open;
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    lockScroll(open);
    const t = tl.current;
    if (!t) return;
    if (open) t.timeScale(1).play();
    else t.timeScale(1.5).reverse();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    window.setTimeout(() => goTo(href), open ? 450 : 0);
  };

  const switchTheme = (e: React.MouseEvent) => {
    setDark((d) => !d);
    toggleTheme({ x: e.clientX, y: e.clientY });
  };

  const iconBtn =
    "grid h-10 w-10 place-items-center rounded-full text-ink/70 transition-colors duration-300 hover:bg-ink/5 hover:text-ink";

  return (
    <>
      <header ref={bar} data-cursor-mode="native" className="pointer-events-none fixed inset-x-0 top-0 z-[100] px-3 pt-3 md:px-6 md:pt-4">
        <div className="pointer-events-auto relative mx-auto flex max-w-[1400px] items-center justify-between gap-4 overflow-hidden rounded-full bg-[var(--nav)] py-1.5 pr-1.5 pl-1.5 shadow-[0_10px_40px_-18px_rgba(6,17,44,0.55)] ring-1 ring-ink/5 backdrop-blur-xl md:pl-2">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              goTop();
            }}
            className="flex shrink-0 items-center gap-2.5 rounded-full"
            aria-label="Unconditional Love Foundation, back to top"
          >
            <LogoMark size={42} />
            <span className="font-sans hidden text-[0.95rem] leading-none font-semibold tracking-[-0.02em] text-ink sm:block">
              Unconditional Love Foundation
            </span>
          </a>

          <div className="flex min-w-0 items-center gap-1 md:gap-2">
            <nav className="hidden items-center lg:flex" aria-label="Primary">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(l.href);
                  }}
                  className="rounded-full px-3.5 py-2 text-[1rem] font-medium text-ink/75 transition-colors duration-300 hover:bg-ink/5 hover:text-ink"
                >
                  <Scramble text={l.label} />
                </a>
              ))}
            </nav>

            <a
              href={`tel:${digits(org.phone)}`}
              className="hidden items-center gap-2 rounded-full py-2 pr-3.5 pl-3 text-[1rem] font-medium text-ink/75 transition-colors duration-300 hover:text-ink xl:flex"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">{org.phone}</span>
            </a>

            <span className="mx-1 hidden h-6 w-px bg-ink/10 sm:block" aria-hidden="true" />

            <button type="button" onClick={switchTheme} className={iconBtn} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
              {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            <Button href="#contact" variant="solid" className="hidden !min-h-10 !px-5 !text-[0.98rem] lg:inline-flex" magnetic={false}>
              Get in touch
            </Button>

            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid h-10 w-10 place-items-center rounded-full bg-ulf text-white md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <span
            ref={progress}
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-signal"
          />
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={menu}
        className="invisible fixed inset-0 z-[90] flex flex-col justify-between bg-ulf px-6 pt-28 pb-8 text-white md:hidden"
        aria-hidden={!open}
        {...(!open ? { inert: true } : {})}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {NAV_LINKS.map((l) => (
            <span key={l.href} className="block overflow-hidden">
              <a
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  go(l.href);
                }}
                className="menu-item font-sans block py-1 text-[clamp(3rem,15vw,5rem)] leading-[1.02] font-semibold tracking-[-0.04em]"
              >
                {l.label}
              </a>
            </span>
          ))}
        </nav>
        <div className="menu-foot flex flex-col gap-3">
          <Button href={`tel:${digits(org.phone)}`} variant="light" magnetic={false} className="w-full">
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {org.phone}
          </Button>
          <Button
            href={whatsapp(org.phone, "Hello Unconditional Love Foundation, I would like to learn more about your work.")}
            external
            variant="ghost"
            magnetic={false}
            className="w-full"
          >
            Message on WhatsApp
          </Button>
        </div>
      </div>
    </>
  );
}

/** Phones only: a thumb-reach bar with the two actions people actually want. */
export function MobileBar({ ready }: { ready: boolean }) {
  const [show, setShow] = useState(false);
  const { org } = useSiteConfig();

  useEffect(() => {
    if (!ready) return;
    const onScroll = () => {
      const contact = document.getElementById("contact");
      const cTop = contact ? contact.getBoundingClientRect().top : Infinity;
      setShow(window.scrollY > window.innerHeight * 0.85 && cTop > window.innerHeight * 0.6);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ready]);

  return (
    <div
      className={`fixed inset-x-3 bottom-3 z-[80] flex gap-2 rounded-full bg-[var(--nav)] p-1.5 shadow-[0_16px_44px_-14px_rgba(6,17,44,0.6)] ring-1 ring-ink/5 backdrop-blur-xl transition-all duration-500 md:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0"
      }`}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <a
        href={`tel:${digits(org.phone)}`}
        className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ulf text-[0.95rem] font-semibold text-white"
      >
        <Phone className="h-4 w-4" aria-hidden="true" />
        Call us
      </a>
      <a
        href={whatsapp(org.phone, "Hello Unconditional Love Foundation, I would like to learn more about your work.")}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-night text-[0.95rem] font-semibold text-white"
      >
        Message us
      </a>
    </div>
  );
}
