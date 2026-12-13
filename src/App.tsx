import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { COARSE, REDUCED } from "@/lib/env";
import { ScrollTrigger } from "@/lib/gsap";
import { lockScroll, startSmoothScroll } from "@/lib/scroll";
import { Cursor } from "@/components/Cursor";
import { Preloader } from "@/components/Preloader";
import { Nav, MobileBar } from "@/components/Nav";
import { SectionWave } from "@/components/SectionWave";
import { SideScrollbar } from "@/components/SideScrollbar";
import { SiteMeta } from "@/components/SiteMeta";
import { LogoMark } from "@/components/Logo";
import { Hero } from "@/sections/Hero";
import { Statement } from "@/sections/Statement";
import { Marquee } from "@/sections/Marquee";
import { About } from "@/sections/About";
import { Focus } from "@/sections/Focus";
import { Moments } from "@/sections/Moments";
import { Belief } from "@/sections/Belief";
import { Contact } from "@/sections/Contact";
import { Footer } from "@/sections/Footer";

// The studio, its PDF library and its forms stay out of the public page's payload.
const AdminApp = lazy(() => import("./admin/AdminApp"));

const INTRO_KEY = "ulf.intro";
const isAdminRoute = () => typeof window !== "undefined" && window.location.hash.startsWith("#/admin");
const introSeen = () => {
  try {
    return window.sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
};

export default function App({ prerendered = false }: { prerendered?: boolean }) {
  // Keep the first client tree identical to the static mobile header and hero.
  const [shell, setShell] = useState(prerendered);
  useEffect(() => { if (prerendered) setShell(false); }, [prerendered]);
  const [admin, setAdmin] = useState(isAdminRoute);
  const [skipIntro] = useState(() => COARSE || REDUCED || introSeen());
  const [ready, setReady] = useState(skipIntro);
  const [loaded, setLoaded] = useState(skipIntro);

  useEffect(() => {
    const sync = () => setAdmin(isAdminRoute());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // The smooth scroller belongs to the public page; the studio uses native scrolling.
  useEffect(() => {
    if (admin) {
      lockScroll(false);
      document.documentElement.classList.remove("is-locked");
      return;
    }
    if (shell) return;
    const stop = startSmoothScroll();
    if (skipIntro) {
      // Also honour a link tapped while the HTML was visible before hydration.
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } else {
      lockScroll(true);
      window.scrollTo(0, 0);
    }
    return stop;
  }, [admin, skipIntro, shell]);

  const onReveal = useCallback(() => setReady(true), []);

  const onDone = useCallback(() => {
    setLoaded(true);
    lockScroll(false);
    try {
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* private mode */
    }
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    if (!shell && !admin) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, [shell, admin]);

  if (admin) {
    return (
      <>
        <SiteMeta />
        <Suspense fallback={<StudioLoading />}>
          <AdminApp />
        </Suspense>
      </>
    );
  }

  return (
    <>
      <SiteMeta />
      <Cursor />
      {!loaded && <Preloader onReveal={onReveal} onDone={onDone} />}
      <Nav ready={ready} />
      {!shell && <SideScrollbar ready={ready} />}
      <main>
        <Hero ready={ready} />
        <SectionWave overlap from="#06112c" to="var(--bg)" accent="rgba(143, 179, 232, 0.35)" variant="swell" />
        {!shell && <>
          <Statement />
          <SectionWave from="var(--bg)" to="#0b2e8a" accent="rgba(143, 179, 232, 0.3)" variant="dip" />
          <Marquee />
          <SectionWave from="#0b2e8a" to="var(--bg)" accent="rgba(143, 179, 232, 0.28)" variant="crest" />
          <About />
          <Focus />
          <SectionWave from="var(--bg)" to="#06112c" accent="rgba(143, 179, 232, 0.22)" variant="swell" />
          <Moments />
          <SectionWave from="#06112c" to="#071c57" accent="rgba(143, 179, 232, 0.24)" variant="dip" overlap blend />
          <Belief />
          <SectionWave overlap from="#071c57" to="#0b2e8a" accent="rgba(143, 179, 232, 0.3)" variant="crest" />
          <Contact />
          <SectionWave from="#0b2e8a" to="#06112c" accent="rgba(143, 179, 232, 0.22)" variant="dip" />
        </>}
      </main>
      {!shell && <Footer />}
      {!shell && <MobileBar ready={ready} />}
    </>
  );
}

function StudioLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-night text-white">
      <LogoMark tone="white" cavity="#06112c" size={64} />
      <p className="font-display text-lg font-medium">Opening the studio...</p>
    </div>
  );
}
