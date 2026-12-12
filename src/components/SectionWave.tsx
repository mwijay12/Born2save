import { useId } from "react";

type Variant = "swell" | "dip" | "crest";

type Props = {
  /** Colour of the section above. */
  from: string;
  /** Colour of the section below. The divider's own background is this, so no seam can show. */
  to: string;
  /** Soft glow that follows the curve. */
  accent?: string;
  variant?: Variant;
  /** Lift the divider over the previous section's bottom edge. */
  overlap?: boolean;
  /** For photo-backed joins: the upper half fades to transparent so the photograph shows through. */
  blend?: boolean;
  className?: string;
};

/* Each variant is one gentle line. `above` closes up to the top of the box in the previous
   section's colour; `below` fills beneath the line in the next section's colour. Because the
   container itself is painted in one of the two colours, a sub-pixel rounding gap can never show
   as a hairline the way a two-element stack can. */
const SHAPES: Record<Variant, { line: string; above: string; below: string }> = {
  swell: {
    line: "M0,44 C240,96 480,84 760,42 C980,10 1180,20 1440,52",
    above: "M0,0 H1440 V52 C1180,20 980,10 760,42 C480,84 240,96 0,44 Z",
    below: "M0,44 C240,96 480,84 760,42 C980,10 1180,20 1440,52 L1440,120 L0,120 Z",
  },
  dip: {
    line: "M0,26 C120,70 360,104 620,96 C900,88 1180,12 1440,30",
    above: "M0,0 H1440 V30 C1180,12 900,88 620,96 C360,104 120,70 0,26 Z",
    below: "M0,26 C120,70 360,104 620,96 C900,88 1180,12 1440,30 L1440,120 L0,120 Z",
  },
  crest: {
    line: "M0,58 C140,26 380,4 640,28 C900,52 1160,96 1440,76",
    above: "M0,0 H1440 V76 C1160,96 900,52 640,28 C380,4 140,26 0,58 Z",
    below: "M0,58 C140,26 380,4 640,28 C900,52 1160,96 1440,76 L1440,120 L0,120 Z",
  },
};

/**
 * A curved transition between two sections, painted as a single surface. The curve carries a
 * blurred glow, so the join reads as light moving across a surface rather than a line. Set `blend`
 * where a photograph sits above: the wave overlaps the photo and its upper fill fades out, so the
 * picture itself melts into the next section with no straight edge.
 */
export function SectionWave({
  from,
  to,
  accent,
  variant = "swell",
  overlap = false,
  blend = false,
  className = "",
}: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const shape = SHAPES[variant];
  const glow = accent ?? `color-mix(in oklab, ${to} 55%, white 8%)`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative z-10 w-full overflow-hidden leading-[0] select-none ${
        overlap ? "-mt-12 md:-mt-20" : "-mt-px"
      } ${className}`}
      style={{ backgroundColor: blend ? "transparent" : to }}
    >
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-16 w-full md:h-28">
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={from} stopOpacity={blend ? 0 : 1} />
            <stop offset="55%" stopColor={from} stopOpacity={blend ? 0.85 : 1} />
            <stop offset="100%" stopColor={from} />
          </linearGradient>
          <filter id={`${id}-blur`} x="-10%" y="-60%" width="120%" height="220%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* The next section's colour under the curve. */}
        <path d={shape.below} fill={to} />

        {/* A wide, soft halo on the curve. No hard stroke anywhere. */}
        <path d={shape.line} fill="none" stroke={glow} strokeWidth="24" opacity="0.28" filter={`url(#${id}-blur)`} />
        <path d={shape.line} fill="none" stroke={glow} strokeWidth="2.5" opacity="0.16" />

        {/* The previous section's surface, curving into the next one. */}
        <path d={shape.above} fill={`url(#${id}-fill)`} />

        {/* One extra pixel of the next colour along the bottom edge kills any rounding hairline. */}
        <rect x="0" y="119" width="1440" height="2" fill={to} />
      </svg>
    </div>
  );
}
