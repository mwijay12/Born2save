import { useEffect, useId, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { scrollState, goTo } from "@/lib/scroll";
import { REDUCED } from "@/lib/env";

/** A ring of text that turns on its own and spins faster the faster you scroll. */
export function RotatingBadge({ size = 148, className = "", target = "#story" }: { size?: number; className?: string; target?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ring = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (REDUCED || !ring.current) return;
    const spin = gsap.to(ring.current, { rotation: 360, duration: 18, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
    const tick = () => {
      spin.timeScale(1 + Math.min(Math.abs(scrollState.velocity), 50) / 5);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      spin.kill();
    };
  }, []);

  return (
    <a
      href={target}
      onClick={(e) => {
        e.preventDefault();
        goTo(target);
      }}
      aria-label="Scroll down to read more"
      className={`relative grid place-items-center rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      <svg ref={ring} viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <path id={id} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <text fill="currentColor" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="600" fontSize="19.5">
          <textPath href={`#${id}`} textLength="458" lengthAdjust="spacing">
            Born2SaveLife · Born2SaveLife · Born2SaveLife ·
          </textPath>
        </text>
      </svg>
      <span className="grid h-[34%] w-[34%] place-items-center rounded-full bg-white text-ink">
        <ArrowDown className="h-[45%] w-[45%]" strokeWidth={2} />
      </span>
    </a>
  );
}
