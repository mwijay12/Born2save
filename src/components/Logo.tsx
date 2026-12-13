import altrawareLogo from "@/assets/altraware-logo.jpg";

type LogoProps = {
  size?: number;
  loading?: "eager" | "lazy";
  /** Kept for backwards compatibility with callers on light or dark grounds. */
  tone?: "color" | "white";
  /** Kept for backwards compatibility. */
  cavity?: string;
  className?: string;
};

/** The official Unconditional Love Foundation (Born2SaveLife) circular badge. */
export function LogoMark({ size = 56, loading, tone = "color", className = "" }: LogoProps) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${
        tone === "white" ? "ring-2 ring-white/25 shadow-sm" : "ring-1 ring-[#06112c]/10 shadow-xs"
      } ${className}`}
    >
      <img
        src="/images/ulf-logo.jpg"
        loading={loading}
        srcSet="/images/ulf-logo-small.webp 144w, /images/ulf-logo.jpg 384w"
        sizes={`${Math.ceil(size * 1.18)}px`}
        alt="Unconditional Love Foundation, Born2SaveLife"
        width={size}
        height={size}
        className="h-full w-full scale-[1.18] object-cover"
        decoding="async"
      />
    </span>
  );
}

/** Altraware Technology Ltd official emblem. */
export function AltrawareLogo({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-0.5 shadow-xs ${className}`}
    >
      <img
        src={altrawareLogo}
        loading="lazy"
        alt="Altraware Technology Ltd"
        width={size}
        height={size}
        className="h-full w-full object-contain"
        decoding="async"
      />
    </span>
  );
}

/** A small heart drawn from two halves, one blue and one red, echoing the badge. */
export function HeartMark({ className = "", mono }: { className?: string; mono?: string }) {
  return (
    <svg viewBox="0 0 48 44" className={className} aria-hidden="true">
      <path
        d="M24 42 C10 33 3 24 3 15 C3 8.5 8 4 14 4 C18.5 4 22 6.5 24 10 Z"
        fill={mono ?? "#1744b8"}
      />
      <path
        d="M24 42 C38 33 45 24 45 15 C45 8.5 40 4 34 4 C29.5 4 26 6.5 24 10 Z"
        fill={mono ?? "#e0372f"}
      />
    </svg>
  );
}
