import { useEffect } from "react";
import { useSiteConfig, imageOf, DEFAULT_FAVICON } from "@/lib/siteConfig";

// Local edits affect this tab only. Link crawlers use the built HTML.
export function SiteMeta() {
  const config = useSiteConfig();
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (link) link.href = imageOf(config, "favicon").src || DEFAULT_FAVICON;
    document.title = `${config.org.name} | ${config.org.tagline} ${config.org.location}`.trim();
  }, [config]);
  return null;
}
