import { useEffect } from "react";
import { useSiteConfig, imageOf, DEFAULT_FAVICON } from "@/lib/siteConfig";

/**
 * Keeps the browser tab, favicon and social preview in step with the studio. The favicon is a
 * live slot, so changing it in the admin updates this tab without a reload.
 */
export function SiteMeta() {
  const config = useSiteConfig();
  const { org } = config;

  useEffect(() => {
    const favicon = imageOf(config, "favicon").src || DEFAULT_FAVICON;
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    if (favicon.startsWith("data:image/svg")) link.type = "image/svg+xml";
    else link.removeAttribute("type");
    link.href = favicon;

    const social = imageOf(config, "social").src;
    document.querySelector('meta[property="og:image"]')?.setAttribute("content", social);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute("content", social);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", `${org.name} | ${org.tagline}`);
    document.title = `${org.name} | ${org.tagline}`;
  }, [config, org.name, org.tagline]);

  return null;
}
