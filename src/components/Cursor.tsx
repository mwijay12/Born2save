import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * One follower, several characters. Each section declares a mode with data-cursor-mode:
 *   ring    a thin ring that inverts what it passes over (default)
 *   dot     a small reading dot that grows into a lens over links
 *   blob    a large lens that flips light to dark over big type and the footer
 *   spot    a soft light that brightens the photograph underneath
 *   native  the system cursor only: navigation, forms, anything that needs precision
 * data-cursor="Word" shows a labelled disc (Drag, Call). data-cursor="hide" hands over to the hero lens.
 * Text fields always get the native cursor. Touch devices never see any of this.
 */
type Mode = "ring" | "dot" | "blob" | "spot" | "native" | "hide" | "label";

const SIZE: Record<Mode, number> = { ring: 40, dot: 12, blob: 132, spot: 300, native: 40, hide: 40, label: 104 };

export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const node = el.current;
    const text = label.current;
    if (!node || !text) return;
    document.documentElement.classList.add("has-cursor");

    gsap.set(node, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const xTo = gsap.quickTo(node, "x", { duration: 0.42, ease: "power3.out" });
    const yTo = gsap.quickTo(node, "y", { duration: 0.42, ease: "power3.out" });
    let shown = false;
    let state = "";

    let lastX = 0;
    let lastY = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lastX = e.clientX;
      lastY = e.clientY;
      xTo(e.clientX);
      yTo(e.clientY);
      if (!shown) {
        shown = true;
        gsap.set(node, { x: e.clientX, y: e.clientY });
        gsap.to(node, { autoAlpha: 1, duration: 0.3 });
      }
    };

    // Scrolling can move a different section under a still pointer. Without this, a marker from a
    // dark section would hang over the pale one below it. Re-pick on scroll, at most once a frame.
    let pending = false;
    const resample = () => {
      if (pending || !shown) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        const el = document.elementFromPoint(lastX, lastY) as HTMLElement | null;
        if (el) over({ target: el } as unknown as PointerEvent);
      });
    };
    window.addEventListener("scroll", resample, { passive: true });

    const apply = (mode: Mode, interactive: boolean, word = "") => {
      const key = `${mode}|${interactive}|${word}`;
      if (key === state) return;
      state = key;

      const hidden = mode === "native" || mode === "hide";
      const size = SIZE[mode];
      const scale = hidden ? 0 : interactive ? (mode === "dot" ? 4 : mode === "blob" ? 0.55 : mode === "ring" ? 1.6 : 1) : 1;

      const looks: Record<string, gsap.TweenVars> = {
        ring: { backgroundColor: "rgba(255,255,255,0)", borderWidth: 1.5, borderColor: "#ffffff", mixBlendMode: "difference", backgroundImage: "none" },
        dot: { backgroundColor: "#ffffff", borderWidth: 0, mixBlendMode: "difference", backgroundImage: "none" },
        // Invert, then turn the hue back: blue stays blue but flips light, white letters turn navy.
        blob: {
          backgroundColor: "rgba(255,255,255,0.015)",
          borderWidth: 1,
          borderColor: "rgba(224,55,47,0.5)",
          mixBlendMode: "normal",
          backgroundImage: "none",
          backdropFilter: "invert(1) hue-rotate(180deg) saturate(0.9)",
          webkitBackdropFilter: "invert(1) hue-rotate(180deg) saturate(0.9)",
          boxShadow: "0 8px 30px rgba(6,17,44,0.18)",
        },
        spot: {
          backgroundColor: "rgba(255,255,255,0)",
          borderWidth: 0,
          mixBlendMode: "soft-light",
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.35) 38%, rgba(255,255,255,0) 70%)",
        },
        label: { backgroundColor: "#e0372f", borderWidth: 0, mixBlendMode: "normal", backgroundImage: "none" },
      };
      if (!hidden) {
        gsap.set(node, {
          backdropFilter: "none",
          webkitBackdropFilter: "none",
          boxShadow: "none",
          borderColor: "transparent",
          ...looks[mode],
        });
      }

      gsap.to(node, { width: size, height: size, scale, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      text.textContent = word;
      gsap.to(text, { autoAlpha: mode === "label" ? 1 : 0, duration: 0.2 });
    };

    const over = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      // A hover can fire before any move (for example after scrolling with a still pointer).
      if (typeof e.clientX === "number" && typeof e.clientY === "number" && (e.clientX || e.clientY)) {
        lastX = e.clientX;
        lastY = e.clientY;
        if (!shown) {
          shown = true;
          gsap.set(node, { x: lastX, y: lastY, autoAlpha: 1 });
        } else {
          xTo(lastX);
          yTo(lastY);
        }
      }
      if (t.closest("input, textarea, select, [contenteditable='true']")) return apply("native", false);
      const word = t.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      if (word === "hide") return apply("hide", false);
      if (word) return apply("label", false, word);
      const mode = (t.closest<HTMLElement>("[data-cursor-mode]")?.dataset.cursorMode as Mode) || "ring";
      apply(mode, !!t.closest("a, button, [role='button'], label"));
    };

    const leave = () => gsap.to(node, { autoAlpha: 0, duration: 0.25 });
    const enter = () => shown && gsap.to(node, { autoAlpha: 1, duration: 0.25 });

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    document.documentElement.addEventListener("mouseenter", enter);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", resample);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("mouseleave", leave);
      document.documentElement.removeEventListener("mouseenter", enter);
    };
  }, []);

  return (
    <div
      ref={el}
      aria-hidden="true"
      className="pointer-events-none invisible fixed top-0 left-0 z-[250] flex h-10 w-10 items-center justify-center rounded-full border-solid border-white"
      style={{ mixBlendMode: "difference" }}
    >
      <span ref={label} className="invisible text-[1rem] font-semibold tracking-[-0.01em] text-white" />
    </div>
  );
}
