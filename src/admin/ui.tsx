import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Check, TriangleAlert, X } from "lucide-react";

export const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2.5 text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink/35 focus:border-ulf focus:ring-2 focus:ring-ulf/15";

export function Panel({
  title,
  description,
  actions,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-ink/10 bg-white/70 p-5 shadow-[0_1px_0_rgba(6,17,44,0.03)] backdrop-blur-sm md:p-6 ${className}`}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-[1.35rem] leading-tight font-semibold tracking-[-0.02em] text-ink">{title}</h2>
          {description && <p className="mt-1 max-w-[58ch] text-[0.92rem] leading-relaxed text-ink/60">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "solid" | "outline" | "ghost" | "danger" | "success";
  size?: "sm" | "md";
};

export function AdminButton({ variant = "solid", size = "md", className = "", children, ...rest }: BtnProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background-color,border-color,color,transform,opacity] duration-200 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]";
  const sizes = size === "sm" ? "min-h-9 px-3.5 text-[0.85rem]" : "min-h-11 px-5 text-[0.92rem]";
  const looks = {
    solid: "bg-ulf text-white hover:bg-[#08256f]",
    outline: "border border-ink/15 bg-white/70 text-ink hover:border-ink/30 hover:bg-white",
    ghost: "text-ink/70 hover:bg-ink/5 hover:text-ink",
    danger: "border border-signal/30 bg-signal/10 text-signal hover:bg-signal/15",
    success: "bg-[#1f7a4f] text-white hover:bg-[#196440]",
  }[variant];
  return (
    <button className={`${base} ${sizes} ${looks} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function Labeled({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[0.82rem] font-semibold tracking-[0.01em] text-ink/80">{label}</span>
        {hint && <span className="text-[0.75rem] text-ink/45">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "blue" | "red" | "green" | "amber" }) {
  const tones = {
    neutral: "bg-ink/[0.06] text-ink/70",
    blue: "bg-ulf/10 text-ulf",
    red: "bg-signal/10 text-signal",
    green: "bg-[#1f7a4f]/10 text-[#1f7a4f]",
    amber: "bg-amber-400/15 text-amber-800",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.74rem] font-semibold tracking-[0.02em] ${tones}`}>{children}</span>;
}

export type ToastMessage = { kind: "ok" | "error"; text: string } | null;

export function Toast({ toast, onClose }: { toast: ToastMessage; onClose: () => void }) {
  if (!toast) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-5 z-[400] mx-auto flex max-w-md items-start gap-3 rounded-2xl bg-night px-4 py-3.5 text-white shadow-[0_20px_50px_-16px_rgba(6,17,44,0.7)]"
    >
      <span className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${toast.kind === "ok" ? "bg-[#1f7a4f]" : "bg-signal"}`}>
        {toast.kind === "ok" ? <Check className="h-3.5 w-3.5" /> : <TriangleAlert className="h-3.5 w-3.5" />}
      </span>
      <p className="flex-1 text-[0.9rem] leading-snug">{toast.text}</p>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="rounded-full p-1 text-white/60 hover:text-white">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/20 bg-white/40 px-6 py-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ulf/10 text-ulf" aria-hidden="true">
        <svg viewBox="0 0 48 44" className="h-6 w-6">
          <path d="M24 42C10 33 3 24 3 15 3 8.5 8 4 14 4c4.5 0 8 2.5 10 6 2-3.5 5.5-6 10-6 6 0 11 4.5 11 11 0 9-7 18-21 27z" fill="currentColor" opacity="0.85" />
        </svg>
      </div>
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-[0.9rem] leading-relaxed text-ink/60">{body}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
