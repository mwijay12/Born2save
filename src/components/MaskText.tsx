import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { REDUCED } from "@/lib/env";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Seconds between lines. */
  stagger?: number;
  delay?: number;
};

/**
 * Headline that rises line by line from behind a mask the first time it scrolls into view.
 * Re-splits itself when the width or the font changes, so lines are always real lines.
 */
export function MaskText({ as: Tag = "h2", children, className = "", stagger = 0.09, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (REDUCED) {
      el.style.visibility = "visible";
      return;
    }
    const ctx = gsap.context(() => {
      SplitText.create(el, {
        type: "lines",
        tag: "span",
        aria: "none",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { visibility: "visible" });
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.15,
            ease: "power4.out",
            stagger,
            delay,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      });
    }, ref);
    return () => ctx.revert();
  }, [stagger, delay]);

  return (
    <Tag ref={ref} className={`mask-text ${className}`}>
      {children}
    </Tag>
  );
}
