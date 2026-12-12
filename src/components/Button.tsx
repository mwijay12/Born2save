import { useRef, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { goTo } from "@/lib/scroll";

type Variant = "solid" | "red" | "light" | "ghost" | "outline";

type ButtonProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: Variant;
  className?: string;
  external?: boolean;
  magnetic?: boolean;
  arrow?: boolean;
  ariaLabel?: string;
};

/** Pill button. The fill sweeps in from the pointer, the arrow rides out, and on desktop it leans toward the cursor. */
export function Button({
  children,
  href,
  onClick,
  type = "button",
  variant = "solid",
  className = "",
  external,
  magnetic = true,
  arrow,
  ariaLabel,
}: ButtonProps) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const cls = `btn btn-${variant} ${className}`;

  const setOrigin = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--bx", `${e.clientX - r.left}px`);
    el.style.setProperty("--by", `${e.clientY - r.top}px`);
  };

  const lean = (e: React.PointerEvent) => {
    setOrigin(e);
    if (!magnetic || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.18;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.28;
    gsap.to(el, { x, y, duration: 0.5, ease: "power3.out", overwrite: "auto" });
  };

  const settle = () => {
    if (ref.current) gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.5)", overwrite: "auto" });
  };

  const common = {
    className: cls,
    onPointerEnter: setOrigin,
    onPointerMove: lean,
    onPointerLeave: settle,
    "aria-label": ariaLabel,
  };

  const tail = arrow ? <ArrowRight className="btn-arrow h-4 w-4" aria-hidden="true" /> : null;

  if (href) {
    const internal = href.startsWith("#");
    return (
      <a
        ref={ref}
        href={href}
        {...common}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={
          internal
            ? (e) => {
                e.preventDefault();
                goTo(href);
                onClick?.();
              }
            : onClick
        }
      >
        {children}
        {tail}
      </a>
    );
  }

  return (
    <button ref={ref} type={type} onClick={onClick} {...common}>
      {children}
      {tail}
    </button>
  );
}
