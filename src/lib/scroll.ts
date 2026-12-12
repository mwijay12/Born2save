import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";
import { REDUCED } from "./env";

/** Shared scroll data other components read each frame (marquees, badge). */
export const scrollState = {
  velocity: 0,
  lenis: null as Lenis | null,
};

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

/** Lenis drives the scroll position; GSAP's ticker drives Lenis, so everything shares one clock. */
export function startSmoothScroll() {
  if (REDUCED) return () => {};

  const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    autoRaf: false,
  });
  scrollState.lenis = lenis;

  lenis.on("scroll", (e: { velocity: number }) => {
    scrollState.velocity = e.velocity;
    ScrollTrigger.update();
  });

  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    scrollState.lenis = null;
  };
}

/** Freeze or release scrolling (preloader, mobile menu). */
export function lockScroll(lock: boolean) {
  document.documentElement.classList.toggle("is-locked", lock);
  const lenis = scrollState.lenis;
  if (!lenis) return;
  if (lock) lenis.stop();
  else lenis.start();
}

/** Glide to a section by its #id. */
export function goTo(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  const lenis = scrollState.lenis;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: easeOutQuart });
  else el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
}

export function goTop() {
  const lenis = scrollState.lenis;
  if (lenis) lenis.scrollTo(0, { duration: 1.8, easing: easeOutQuart });
  else window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" });
}
