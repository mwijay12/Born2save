export type Theme = "light" | "dark";

const KEY = "ulf-theme";

export function getTheme(): Theme {
  return (document.documentElement.dataset.theme as Theme) || "light";
}

/** Reveal the new theme from the exact point the switch was clicked. */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: the choice simply lasts this visit */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#050d21" : "#0b2e8a");
  };

  if (origin) {
    root.style.setProperty("--vx", `${origin.x}px`);
    root.style.setProperty("--vy", `${origin.y}px`);
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && "startViewTransition" in document) {
    (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(apply);
  } else {
    apply();
  }
}
