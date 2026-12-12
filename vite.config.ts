import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { seo } from "./seo";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ["SITE_URL", "VERCEL_ENV"]);
  const site = env.SITE_URL || "https://unconditional-love-foundation.vercel.app";
  return {
    plugins: [react(), tailwindcss(), seo(site, env.VERCEL_ENV === "preview")],
    resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  };
});
