/* Line drawings for the three areas of work. Every stroke carries data-draw so it can be
   drawn in with DrawSVG; colour comes from currentColor so each panel can tint them. */

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Three people of different ages walking hand in hand under a heart. */
export function CareIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden="true" {...base}>
      <path data-draw d="M120 62 C120 62 98 49 98 36 C98 28 104 23 111 23 C115 23 119 25 120 29 C121 25 125 23 129 23 C136 23 142 28 142 36 C142 49 120 62 120 62 Z" />
      {/* child */}
      <circle data-draw cx="66" cy="130" r="8.5" />
      <path data-draw d="M55 174 C55 150 59 142 66 142 C73 142 77 150 77 174" />
      {/* adult */}
      <circle data-draw cx="120" cy="100" r="11.5" />
      <path data-draw d="M103 174 C103 130 110 114 120 114 C130 114 137 130 137 174" />
      {/* elder with a cane */}
      <circle data-draw cx="176" cy="110" r="10" />
      <path data-draw d="M161 174 C161 138 167 123 176 123 C185 123 191 138 191 174" />
      <path data-draw d="M203 137 V174 M203 137 C203 129 213 129 213 136" />
      {/* hands */}
      <path data-draw d="M77 154 L105 150" />
      <path data-draw d="M135 150 L163 155" />
      <path data-draw d="M24 175 H222" />
    </svg>
  );
}

/** An open book with a sun rising from its spine. */
export function EducationIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden="true" {...base}>
      <path data-draw d="M120 158 C100 145 68 141 36 148 V84 C68 77 100 81 120 96 Z" />
      <path data-draw d="M120 158 C140 145 172 141 204 148 V84 C172 77 140 81 120 96 Z" />
      <path data-draw d="M52 104 Q80 99 104 108 M52 120 Q80 115 104 124 M52 136 Q80 131 104 140" />
      <path data-draw d="M136 108 Q160 99 188 104 M136 124 Q160 115 188 120 M136 140 Q160 131 188 136" />
      <path data-draw d="M50 168 Q120 186 190 168" />
      <circle data-draw cx="120" cy="50" r="14" />
      <path data-draw d="M120 22 V14 M146 50 H154 M86 50 H94 M138 32 L144 26 M102 32 L96 26 M138 68 L144 74 M102 68 L96 74" />
    </svg>
  );
}

/** A seedling growing out of a heartbeat. */
export function HealthIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden="true" {...base}>
      <path data-draw d="M18 164 H88 L100 164 L111 140 L124 186 L136 156 L146 164 H222" />
      <path data-draw d="M120 150 C120 124 120 100 120 62" />
      <path data-draw d="M120 106 C92 106 77 90 75 66 C101 68 119 83 120 106 Z" />
      <path data-draw d="M120 82 C147 82 162 66 166 44 C141 46 122 59 120 82 Z" />
      <path data-draw d="M176 100 L182 94 M190 112 H198 M60 110 H52 M168 84 L174 78" />
    </svg>
  );
}

/** Concentric lens barrel with focus ticks, used as a quiet background motif. */
export function LensRings({ className = "" }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" fill="none" stroke="currentColor">
      <circle cx="200" cy="200" r="196" strokeWidth="1.2" />
      <circle cx="200" cy="200" r="150" strokeWidth="1.2" />
      <circle cx="200" cy="200" r="104" strokeWidth="1.2" />
      <circle cx="200" cy="200" r="58" strokeWidth="1.2" />
      {ticks.map((i) => {
        const a = (i / 72) * Math.PI * 2;
        const long = i % 6 === 0;
        const r1 = 160;
        const r2 = long ? 186 : 174;
        return (
          <line
            key={i}
            x1={200 + Math.cos(a) * r1}
            y1={200 + Math.sin(a) * r1}
            x2={200 + Math.cos(a) * r2}
            y2={200 + Math.sin(a) * r2}
            strokeWidth={long ? 1.6 : 1}
          />
        );
      })}
    </svg>
  );
}
