import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

/**
 * Content edits live in this browser, not in the HTML, so refresh the static social tags before the
 * app paints. Canonical and structured data stay authored in index.html.
 */
try {
  const saved = JSON.parse(localStorage.getItem("ulf.site.v2") || "null");
  const pick = (key: string) => {
    const slot = (saved?.images ?? {})[key];
    if (slot?.src) return slot.src;
    return null;
  };
  const social = pick("social");
  if (social) {
    document.querySelector('meta[property="og:image"]')?.setAttribute("content", social);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute("content", social);
  }
  const fav = pick("favicon");
  if (fav) {
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = fav;
  }
  if (saved?.org?.name) document.querySelector('meta[property="og:title"]')?.setAttribute("content", `${saved.org.name} | ${saved.org.tagline || "Born2SaveLife"}`);
} catch {
  /* first visit, or storage blocked */
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
