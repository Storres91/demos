// Genera favicon.svg, favicon-32.png, apple-touch-icon.png y og.jpg (1200x630) de cada demo en public/<ruta>/.
// Uso: node scripts/brand-assets.mjs   (necesita Playwright con Chromium; no corre en CI, los archivos se versionan)
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const root = new URL('..', import.meta.url).pathname;
const marks = JSON.parse(readFileSync(join(root, 'src/lib/marks.json'), 'utf8'));
const FONT_FILES = {
  Bitter: ['bitter', 'bitter-latin-700-normal', 700], Oswald: ['oswald', 'oswald-latin-600-normal', 600],
  Anton: ['anton', 'anton-latin-400-normal', 400], Newsreader: ['newsreader', 'newsreader-latin-600-normal', 600],
  Alegreya: ['alegreya', 'alegreya-latin-700-normal', 700], 'Barlow Condensed': ['barlow-condensed', 'barlow-condensed-latin-600-normal', 600],
  'Playfair Display': ['playfair-display', 'playfair-display-latin-700-normal', 700], Literata: ['literata', 'literata-latin-600-normal', 600],
};
const UPPER = new Set(['barberia', 'taller', 'gimnasio']);

const markSvg = (m, fg, bg, size, stroke = 2.2, pad = 0.2, round = true) => {
  const k = marks[m];
  const inner = k.fill ? `<g fill="${fg}">${k.d}</g>` : `<g fill="none" stroke="${fg}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${k.d}</g>`;
  const s = 24 / (1 - 2 * pad), o = -(s - 24) / 2;
  const shape = round ? `<circle cx="${12}" cy="${12}" r="${s / 2}" fill="${bg}"/>` : `<rect x="${o}" y="${o}" width="${s}" height="${s}" rx="${s * 0.22}" fill="${bg}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o} ${o} ${s} ${s}" width="${size}" height="${size}">${shape}${inner}</svg>`;
};

const browser = await chromium.launch();
const page = await browser.newPage();
for (const f of readdirSync(join(root, 'src/content/sites'))) {
  const s = JSON.parse(readFileSync(join(root, 'src/content/sites', f), 'utf8'));
  if (!s.mark) continue;
  const route = s.path ?? f.replace(/\.json$/, '');
  const out = join(root, 'public', route);
  mkdirSync(out, { recursive: true });
  const t = s.theme;
  // Favicon: fondo de marca, marca en el acento, trazo grueso para que se lea a 16 px (client-pages.md 3.14).
  const fav = markSvg(s.mark, t.a, t.p, 32, 2.9, 0.16, false);
  writeFileSync(join(out, 'favicon.svg'), fav);
  for (const [name, size, pad] of [['favicon-32.png', 32, 0.16], ['apple-touch-icon.png', 180, 0.24]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<body style="margin:0;background:${t.p}">${markSvg(s.mark, t.a, t.p, size, name.startsWith('apple') ? 2.2 : 2.9, pad, false).replace('rx=', 'data-rx=')}</body>`);
    await page.screenshot({ path: join(out, name), omitBackground: false });
  }
  // og.jpg: color de marca, marca, nombre, qué es + barrio. No la foto del inicio (client-pages.md 3.11).
  const [pkg, file, weight] = FONT_FILES[t.headFont] ?? [];
  const fontUrl = pkg ? `file://${join(root, 'node_modules/@fontsource', pkg, 'files', file + '.woff2')}` : '';
  const up = UPPER.has(s.niche) ? 'text-transform:uppercase;letter-spacing:.01em;' : '';
  const html = `<!doctype html><html><head><style>
    ${fontUrl ? `@font-face{font-family:H;src:url(${fontUrl}) format("woff2");font-weight:${weight}}` : ''}
    body{margin:0;width:1200px;height:630px;background:${t.p};color:${t.onP ?? '#fff'};font-family:H,Georgia,serif;font-weight:${weight ?? 700};display:flex;flex-direction:column;justify-content:center;padding:0 96px;box-sizing:border-box;${up}}
    .m{width:132px;height:132px;margin-bottom:40px}
    h1{font-size:${s.name.length > 24 ? 80 : 96}px;line-height:1;margin:0 0 24px;max-width:1000px}
    p{font-size:44px;margin:0;opacity:.9;font-family:system-ui,sans-serif;font-weight:500;text-transform:none;letter-spacing:0}
    .bar{position:absolute;left:0;right:0;bottom:0;height:22px;background:${t.a}}
  </style></head><body><div class="m">${markSvg(s.mark, t.onA ?? '#fff', t.a, 132)}</div><h1>${s.name}</h1><p>${s.what} en ${s.barrio}, ${s.city ?? 'Medellín'}</p><div class="bar"></div></body></html>`;
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(out, 'og.jpg'), type: 'jpeg', quality: 86 });
  console.log('ok', route);
}
await browser.close();
