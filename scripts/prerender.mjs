import { readFile, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { build } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

// Render the touch layout with the same components and defaults as the client.
const outDir = resolve('node_modules/.cache/ulf-ssr');
try {
  await build({ build: { ssr: 'src/App.tsx', copyPublicDir: false, outDir, emptyOutDir: true }, logLevel: 'warn' });
  const { default: App } = await import(pathToFileURL(resolve(outDir, 'App.js')));
  const markup = renderToString(createElement(App, { prerendered: true }));
  const html = await readFile('dist/index.html', 'utf8');
  const stylesheet = html.match(/<link rel="stylesheet"[^>]*href="(\/assets\/index-[\w-]+\.css)"[^>]*>/);
  if (!stylesheet) throw new Error('Missing entry stylesheet');
  // The complete compressed stylesheet is only ~14 KB. Keep the first paint
  // independent of a second round trip, including the self-hosted font rules.
  const css = await readFile(`dist${stylesheet[1]}`, 'utf8');
  await writeFile('dist/index.html', html.replace(stylesheet[0], () => `<style>${css}</style>`)
    .replace('<div id="root"></div>', () => `<div id="root"></div>
    <template id="mobile-home">${markup}</template>
    <script>
      // Never flash the touch layout over the desktop intro or studio.
      var shell = document.getElementById('mobile-home');
      if (matchMedia('(pointer: coarse) and (max-width: 767px) and (prefers-reduced-motion: no-preference)').matches && !location.hash.startsWith('#/admin')) {
        document.getElementById('root').append(shell.content);
      }
      shell.remove();
    </script>`));
} finally {
  await rm(outDir, { recursive: true, force: true });
}
