import { useEffect, useRef, useState, type ElementType } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { REDUCED, COARSE } from "@/lib/env";

/* ------------------------------------------------------------------ */
/* Typewriter: types each phrase, pauses, deletes it, moves on.        */
/* Starts when it scrolls into view. Screen readers get the full list. */
/* ------------------------------------------------------------------ */
type TypewriterProps = {
  phrases: string[];
  className?: string;
  /** Type once and stop on the last phrase. */
  once?: boolean;
  typeMs?: number;
  holdMs?: number;
  start?: boolean;
};

export function Typewriter({ phrases, className = "", once = false, typeMs = 55, holdMs = 1700, start = true }: TypewriterProps) {
  const host = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(REDUCED ? phrases[phrases.length - 1] : "");
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (REDUCED || !host.current) return;
    const st = ScrollTrigger.create({ trigger: host.current, start: "top 92%", once: true, onEnter: () => setLive(true) });
    return () => st.kill();
  }, []);

  useEffect(() => {
    if (REDUCED || !live || !start) return;
    let i = 0;
    let n = 0;
    let deleting = false;
    let timer = 0;
    const step = () => {
      const word = phrases[i];
      if (!deleting) {
        n++;
        setText(word.slice(0, n));
        if (n === word.length) {
          if (once && i === phrases.length - 1) return;
          deleting = true;
          timer = window.setTimeout(step, holdMs);
          return;
        }
        // A little irregularity reads as a person typing, not a machine.
        timer = window.setTimeout(step, typeMs + Math.random() * typeMs * 0.8);
      } else {
        n--;
        setText(word.slice(0, n));
        if (n === 0) {
          deleting = false;
          i = (i + 1) % phrases.length;
          timer = window.setTimeout(step, 320);
          return;
        }
        timer = window.setTimeout(step, typeMs * 0.45);
      }
    };
    timer = window.setTimeout(step, 250);
    return () => window.clearTimeout(timer);
  }, [live, start, phrases, once, typeMs, holdMs]);

  return (
    <span ref={host} className={className}>
      <span className="sr-only">{phrases.join(", ")}</span>
      <span aria-hidden="true">
        {text}
        <span className="type-caret" />
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Scramble: letters decode from noise into the word on first view,    */
/* and again whenever a mouse passes over it.                           */
/* ------------------------------------------------------------------ */
type ScrambleProps = {
  text: string;
  as?: ElementType;
  className?: string;
  hover?: boolean;
  chars?: string;
};

export function Scramble({ text, as: Tag = "span", className = "", hover = true, chars = "upperAndLowerCase" }: ScrambleProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || REDUCED) return;
    const run = (duration = 1.1) =>
      gsap.to(el, { duration, scrambleText: { text, chars, speed: 0.5, revealDelay: 0.15 }, overwrite: true });
    const st = ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => run() });
    const target = el.closest("a, button") ?? el;
    const onEnter = () => run(0.7);
    if (hover && !COARSE) target.addEventListener("mouseenter", onEnter);
    return () => {
      st.kill();
      target.removeEventListener("mouseenter", onEnter);
    };
  }, [text, hover, chars]);

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* WeightField: a line of variable type whose letters swell toward the */
/* pointer. With no pointer (phones), a slow wave runs through it.     */
/* ------------------------------------------------------------------ */
type WeightFieldProps = { text: string; className?: string };

export function WeightField({ text, className = "" }: WeightFieldProps) {
  const host = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el || REDUCED) return;
    const letters = Array.from(el.querySelectorAll<HTMLSpanElement>(".wf-char"));
    let px = -9999;
    let py = -9999;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const current = letters.map(() => 500);
    const tick = (time: number) => {
      if (!visible) return;
      // Read positions together before font weight changes invalidate layout.
      const rects = COARSE || px < -9000 ? null : letters.map(l => l.getBoundingClientRect());
      letters.forEach((l, i) => {
        const r = rects?.[i];
        const d = r ? Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py) : Infinity;
        const near = Math.max(0, 1 - d / 420);
        const wave = (Math.sin(time * 1.6 - i * 0.55) + 1) / 2;
        const target = COARSE || px < -9000 ? 380 + wave * 400 : 330 + near * 470;
        current[i] += (target - current[i]) * 0.12;
        const w = current[i];
        l.style.fontWeight = w.toFixed(0);
      });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, [text]);

  return (
    <span ref={host} className={className}>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((c, i) => (
        <span key={i} aria-hidden="true" className="wf-char inline-block">
          {c === " " ? "\u00A0" : c}
        </span>
      ))}
    </span>
  );
}
