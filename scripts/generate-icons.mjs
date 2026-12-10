// Renders public/favicon.svg into the PNG icons used by the PWA manifest and iOS.
// Usage: node scripts/generate-icons.mjs  (requires the Playwright Chromium browser)
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const glyph = svg.replace(/<rect[^>]*\/>/, ''); // the mark without its rounded background

const targets = [
  { file: 'pwa-192x192.png', size: 192, html: (s) => `<div style="width:${s}px;height:${s}px">${svg}</div>` },
  { file: 'pwa-512x512.png', size: 512, html: (s) => `<div style="width:${s}px;height:${s}px">${svg}</div>` },
  { file: 'apple-touch-icon.png', size: 180, html: (s) => `<div style="width:${s}px;height:${s}px;background:#6a4ce2">${glyph}</div>` },
  {
    // Maskable icons must keep their content inside the central 80% safe zone.
    file: 'maskable-512x512.png',
    size: 512,
    html: (s) =>
      `<div style="width:${s}px;height:${s}px;background:#6a4ce2;display:grid;place-items:center"><div style="width:${s * 0.62}px;height:${s * 0.62}px">${glyph}</div></div>`,
  },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const t of targets) {
  await page.setViewportSize({ width: t.size, height: t.size });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{width:100%;height:100%;display:block}</style>${t.html(t.size)}`,
  );
  await page.screenshot({ path: new URL(`../public/${t.file}`, import.meta.url).pathname, omitBackground: true });
  console.log('wrote', t.file);
}
await browser.close();
