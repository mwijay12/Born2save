const mq = (query: string) => typeof window !== "undefined" && window.matchMedia(query).matches;

/** The visitor asked their system for less motion. */
export const REDUCED = mq("(prefers-reduced-motion: reduce)");

/** The primary input is a finger, not a mouse. */
export const COARSE = import.meta.env.SSR || mq("(pointer: coarse)");
