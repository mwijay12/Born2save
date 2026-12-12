import { useEffect, useRef, useState } from "react";
import { scrollState, goTo } from "@/lib/scroll";

const STOPS = [
  { id: "#top", label: "Top" },
  { id: "#story", label: "Story" },
  { id: "#about", label: "About" },
  { id: "#work", label: "Our work" },
  { id: "#moments", label: "Moments" },
  { id: "#contact", label: "Contact" },
];

/**
 * Custom side scrollbar on the right edge. Replaces the browser's default scrollbar with a
 * sleek, draggable pill thumb and section ticks that appear when you hover the rail.
 */
export function SideScrollbar({ ready }: { ready: boolean }) {
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const mobileThumbRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [stops, setStops] = useState<{ id: string; label: string; ratio: number }[]>([]);

  useEffect(() => {
    if (!ready) return;

    const measureStops = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const next = STOPS.map((s) => {
        const el = document.querySelector<HTMLElement>(s.id);
        const y = el ? el.getBoundingClientRect().top + window.scrollY : 0;
        return { ...s, ratio: Math.min(1, Math.max(0, y / max)) };
      });
      setStops(next);
    };

    const update = () => {
      const docH = document.documentElement.scrollHeight;
      const winH = window.innerHeight;
      const max = Math.max(1, docH - winH);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      const thumbRatio = Math.min(0.45, Math.max(0.14, winH / Math.max(1, docH)));

      if (thumbRef.current && railRef.current) {
        const railH = railRef.current.clientHeight;
        const thumbH = Math.max(36, railH * thumbRatio);
        const top = ratio * (railH - thumbH);
        thumbRef.current.style.height = `${thumbH}px`;
        thumbRef.current.style.transform = `translate3d(0, ${top}px, 0)`;
      }

      if (mobileThumbRef.current) {
        const railH = window.innerHeight * 0.24;
        const thumbH = Math.max(26, railH * thumbRatio);
        const top = ratio * (railH - thumbH);
        mobileThumbRef.current.style.height = `${thumbH}px`;
        mobileThumbRef.current.style.transform = `translate3d(0, ${top}px, 0)`;
      }

      // Highlight nearest section above viewport midpoint
      const probe = window.scrollY + winH * 0.35;
      let idx = 0;
      STOPS.forEach((s, i) => {
        const el = document.querySelector<HTMLElement>(s.id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= probe) idx = i;
      });
      setActiveIdx(idx);
    };

    measureStops();
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", () => {
      measureStops();
      update();
    });
    const ro = new ResizeObserver(() => {
      measureStops();
      update();
    });
    ro.observe(document.body);

    return () => {
      window.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [ready]);

  const scrollToClientY = (clientY: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const target = ratio * max;
    if (scrollState.lenis) scrollState.lenis.scrollTo(target, { immediate: true });
    else window.scrollTo(0, target);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    scrollToClientY(e.clientY);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    scrollToClientY(e.clientY);
  };

  const onPointerUp = () => setDragging(false);

  return (
    <>
      {/* Desktop: draggable custom side scrollbar */}
      <aside
        data-cursor-mode="native"
        aria-label="Page scroll indicator"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        className={`fixed top-1/2 right-3 z-[120] hidden -translate-y-1/2 items-center opacity-55 transition-opacity duration-500 hover:opacity-100 md:flex ${
          ready ? "" : "pointer-events-none !opacity-0"
        }`}
      >
        {/* Section jump labels shown on hover */}
        <div
          className={`mr-3 flex flex-col items-end gap-1.5 rounded-2xl bg-[var(--nav)] px-3 py-2.5 shadow-[0_10px_30px_-10px_rgba(6,17,44,0.4)] ring-1 ring-ink/10 backdrop-blur-xl transition-all duration-300 ${
            hovering || dragging ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-2 opacity-0"
          }`}
        >
          {stops.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(s.id)}
              className={`flex items-center gap-2 rounded-full px-2 py-0.5 text-[0.82rem] font-medium transition-colors ${
                i === activeIdx ? "text-signal" : "text-ink/70 hover:text-ink"
              }`}
            >
              <span>{s.label}</span>
              <span
                className={`h-1.5 w-1.5 rounded-full transition-transform ${
                  i === activeIdx ? "scale-125 bg-signal" : "bg-ink/25"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Interactive track */}
        <div
          ref={railRef}
          role="slider"
          aria-label="Scroll position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((stops[activeIdx]?.ratio ?? 0) * 100)}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`relative h-[34vh] min-h-[200px] max-h-[340px] cursor-pointer rounded-full ring-1 ring-ink/10 transition-all duration-300 ${
            hovering || dragging ? "w-[6px] bg-ink/15" : "w-[3px] bg-ink/[0.08]"
          }`}
        >
          {/* Active thumb */}
          <div
            ref={thumbRef}
            className={`absolute inset-x-0 top-0 rounded-full transition-[background-color,box-shadow,opacity] duration-200 ${
              dragging
                ? "bg-signal shadow-[0_0_12px_rgba(224,55,47,0.6)]"
                : hovering
                  ? "bg-signal shadow-[0_0_9px_rgba(224,55,47,0.45)]"
                  : "bg-ink/45"
            }`}
          />
        </div>
      </aside>

      {/* Mobile: subtle non-blocking right-edge scroll pill */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed top-1/2 right-[3px] z-[110] h-[22vh] w-[2.5px] -translate-y-1/2 rounded-full bg-ink opacity-15 transition-opacity duration-500 md:hidden ${
          ready ? "" : "!opacity-0"
        }`}
      >
        <div
          ref={mobileThumbRef}
          className="absolute inset-x-0 top-0 rounded-full bg-signal shadow-[0_0_6px_rgba(224,55,47,0.5)]"
        />
      </div>
    </>
  );
}
