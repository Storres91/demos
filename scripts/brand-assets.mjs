// Genera favicon.svg, favicon-32.png, apple-touch-icon.png y og.jpg (1200x630) de cada demo en public/<ruta>/.
// Uso: node scripts/brand-assets.mjs   (necesita Playwright con Chromium; no corre en CI, los archivos se versionan)
// Cada diseño tiene su dibujo en ICONS y su vista previa en OG. Un cliente sin dibujo propio usa su marca de src/lib/marks.json.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const root = new URL('..', import.meta.url).pathname;
const marks = JSON.parse(readFileSync(join(root, 'src/lib/marks.json'), 'utf8'));
// Las mismas de src/lib/fonts.ts.
const FONT_FILES = {
  'Bagel Fat One': ['bagel-fat-one', 400], Sancreek: ['sancreek', 400], Ranchers: ['ranchers', 400],
  'Saira Extra Condensed': ['saira-extra-condensed', 800], Elsie: ['elsie', 900], Gabarito: ['gabarito', 700],
  Caprasimo: ['caprasimo', 400], 'Dela Gothic One': ['dela-gothic-one', 400],
};

const NAIL = 'M8 122C8 62 27 4 50 4s42 58 42 118c0 33-17 50-42 50S8 155 8 122Z';
const TOOTH = 'M4 0C-3 30 0 56 2 74c1 14 5 16 14 16h26c9 0 13-2 14-16 2-18 5-44-2-74Q29-12 4 0Z';
const grain = (y, s) => `<path d="M0 0C3-9 12-13 20-12C19-4 11 2 0 0Z" transform="translate(32 ${y}) scale(${s} 1) rotate(-34) scale(.95)"/>`;
const plate = (cx, cy, rx, ry, c, d) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.72}" ry="${ry * 0.72}" fill="none" stroke="${d}" stroke-width="${rx * 0.06}"/>` +
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.42}" ry="${ry * 0.42}" fill="#c9ccd1"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.33}" ry="${ry * 0.33}" fill="#1a1b1e"/>`;

// Favicons de 64x64, dibujados gruesos para que se lean a 16 px (client-pages.md 3.14).
const CAT = `<path d="M10 15C10 9 15 8 19 12L24 17Q32 15 40 17L45 12C49 8 54 9 54 15V37C54 50 44 56 32 56S10 50 10 37Z" fill="#2c1256"/><circle cx="23" cy="33" r="4.500" fill="#ffb31a"/><circle cx="41" cy="33" r="4.500" fill="#ffb31a"/><path d="M32 41v5M4 40l14 2M4 50l14-3M60 40l-14 2M60 50l-14-3" stroke="#cbb8f5" stroke-width="3" stroke-linecap="round"/>`;
const ICONS = {
  veterinaria: { bg: '#cbb8f5', d: CAT },
  barberia: {
    bg: '#0f2f27',
    d: `<clipPath id="c"><rect x="21" y="14" width="22" height="36"/></clipPath><g clip-path="url(#c)"><path d="M21 14h22v36H21z" fill="#f4e9d2"/><path d="M15 32l34-20v10L15 42zM15 56l34-20v10L15 66z" fill="#c4262e"/><path d="M15 20l34-20v10L15 30zM15 44l34-20v10L15 54z" fill="#24407c"/></g><path d="M17 8h30v8H17zM17 48h30v8H17z" fill="#e0ae52"/>`,
  },
  almuerzos: {
    bg: '#cf2a20',
    d: `<circle cx="32" cy="32" r="16" fill="#fff"/><circle cx="32" cy="32" r="9.500" fill="#ffc629"/><path d="M9 14v10a4 4 0 0 0 8 0V14M13 14v36" fill="none" stroke="#ffc629" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M53 50V14c-5 3-6 12-5 19h5" fill="#ffc629" stroke="#ffc629" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  taller: {
    bg: '#ffcd05',
    d: `<rect x="4" y="4" width="56" height="56" rx="10" fill="none" stroke="#15181c" stroke-width="4"/><g transform="translate(12 12) scale(1.680)" fill="none" stroke="#15181c" stroke-width="2.900" stroke-linecap="round" stroke-linejoin="round">${marks.wrench.d}</g>`,
  },
  unas: {
    bg: '#ffd4cf',
    d: `<g transform="rotate(12 32 32) translate(15.500 3.500) scale(.330)"><path d="${NAIL}" fill="#ff5b4d"/><path d="M27 112c0-34 7-60 17-76" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/></g>`,
  },
  odontologia: {
    bg: '#0b2a4f',
    d: `<g fill="#fff" transform="translate(5.500 15) scale(.440)"><path d="${TOOTH}"/><path d="${TOOTH}" transform="translate(61 0)"/></g><path d="M0 0h64v12Q32 24 0 12Z" fill="#ff9d8f"/>`,
  },
  panaderia: {
    bg: '#2145b8',
    d: `<g fill="#ffc04a"><path d="M32 60V20" stroke="#ffc04a" stroke-width="3.500" stroke-linecap="round"/>${[30, 40, 50].flatMap((y) => [grain(y, 1.15), grain(y, -1.15)]).join('')}<path d="M32 21C25 15 27 7 32 3C37 7 39 15 32 21Z"/></g>`,
  },
  gimnasio: { bg: '#1a1b1e', d: plate(32, 32, 28, 28, '#e0222b', '#fff') },
};
const icon = (i, size, r = 14) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><rect width="64" height="64" rx="${r}" fill="${i.bg}"/>${i.d}</svg>`;
const fromMark = (s) => {
  const k = marks[s.mark];
  const fg = s.theme.a;
  const inner = k.fill ? `<g fill="${fg}">${k.d}</g>` : `<g fill="none" stroke="${fg}" stroke-width="2.900" stroke-linecap="round" stroke-linejoin="round">${k.d}</g>`;
  return { bg: s.theme.p, d: `<g transform="translate(11 11) scale(1.750)">${inner}</g>` };
};

// Vista previa de WhatsApp: color de marca, letrero, qué es y barrio. No la foto del inicio (client-pages.md 3.11).
const svg = (w, h, style, inner) => `<svg viewBox="0 0 ${w} ${h}" style="position:absolute;${style}">${inner}</svg>`;
const OG = {
  veterinaria: { css: 'main{padding-right:400px}.c{margin-top:44px}', art: svg(64, 64, 'width:420px;right:-6px;bottom:-60px', CAT) },
  barberia: {
    css: 'main{align-items:center;text-align:center}.w{color:#e0ae52;text-shadow:5px 6px 0 #c4262e}body{border:solid #0000;border-width:0 46px}body:before,body:after{content:"";position:absolute;top:0;bottom:0;width:46px;background:repeating-linear-gradient(155deg,#c4262e 0 34px,#f4e9d2 34px 68px,#24407c 68px 102px,#f4e9d2 102px 136px)}body:before{left:-46px}body:after{right:-46px}',
  },
  almuerzos: {
    css: 'body{background:#fff linear-gradient(90deg,#d22b2399 50%,#0000 50%) 0 0/140px 140px;padding:52px}body:before{content:"";position:absolute;inset:0;background:linear-gradient(#d22b2399 50%,#0000 50%) 0 0/140px 140px}main{position:relative;background:#cf2a20;border-radius:30px;box-shadow:inset 0 0 0 10px #cf2a20,inset 0 0 0 16px #ffc629;padding:40px 70px;height:100%}.w{color:#ffc629;text-shadow:6px 6px 0 #8f150f}',
  },
  taller: {
    css: 'body{padding:26px}main{align-items:center;text-align:center;height:100%;border:10px solid #15181c;border-radius:44px;padding:0 50px;background:radial-gradient(circle,#2a2e34 13px,#0000 13.5px) 18% 20px/40px 40px no-repeat,radial-gradient(circle,#2a2e34 13px,#0000 13.5px) 82% 20px/40px 40px no-repeat,radial-gradient(circle,#2a2e34 13px,#0000 13.5px) 18% calc(100% - 20px)/40px 40px no-repeat,radial-gradient(circle,#2a2e34 13px,#0000 13.5px) 82% calc(100% - 20px)/40px 40px no-repeat}.w{text-transform:uppercase}',
  },
  unas: {
    css: 'body{background:#ffd4cf;color:#3d0d1d;font-variant-ligatures:none}main{padding-right:560px}',
    art: svg(300, 330, 'width:500px;right:6px;top:46px', [[0, 96, -10], [100, 30, 0], [200, 96, 10]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r} 50 88)"><path d="${NAIL}" fill="#ff5b4d"/><path d="M24 112c0-34 7-62 17-80" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/></g>`).join('')),
  },
  odontologia: {
    css: 'body{background:#dff1fb;color:#0b2a4f}main{align-items:center;text-align:center;padding-bottom:236px}.c{margin-top:2px}',
    max: 210,
    art: svg(1200, 230, 'width:1200px;left:0;bottom:0', `<path d="M0 10Q600 150 1200 10V230H0Z" fill="#0b2a4f"/><path d="M-20 6Q600 146 1220 6" fill="none" stroke="#ff9d8f" stroke-width="44"/>` +
      Array.from({ length: 12 }, (_, i) => { const x = 15 + i * 98.5; const k = (x + 48 - 600) / 600; return `<path d="${TOOTH}" fill="#fff" transform="translate(${x} ${84 - 68 * k * k}) rotate(${-9 * k} 48 0) scale(1.620 1.250)"/>`; }).join('')),
  },
  panaderia: {
    css: 'main{align-items:center;text-align:center}.w{color:#ffc04a}body:before,body:after{content:"";position:absolute;left:0;right:0;top:26px;height:7px;background:repeating-linear-gradient(90deg,#fff 0 26px,#0000 26px 44px)}body:after{top:auto;bottom:26px}',
  },
  gimnasio: { css: 'main{padding-right:560px}', art: svg(850, 664, 'width:560px;right:20px;top:96px', plate(196, 176, 164, 164, '#f7b500', '#b98500') + plate(196, 470, 184, 184, '#1f57c3', '#143c8a') + plate(604, 333, 196, 321, '#e0222b', '#a3131b')) },
};

const browser = await chromium.launch();
const page = await browser.newPage();
for (const f of readdirSync(join(root, 'src/content/sites'))) {
  const s = JSON.parse(readFileSync(join(root, 'src/content/sites', f), 'utf8'));
  if (!s.mark) continue;
  const design = s.demo ? s.design ?? (s.niche === 'restaurante' ? 'almuerzos' : s.niche) : '';
  const route = s.path ?? f.replace(/\.json$/, '');
  const out = join(root, 'public', route);
  mkdirSync(out, { recursive: true });
  const t = s.theme;
  const ic = ICONS[design] ?? fromMark(s);
  writeFileSync(join(out, 'favicon.svg'), icon(ic, 64));
  for (const [name, size, radius] of [['favicon-32.png', 32, 14], ['apple-touch-icon.png', 180, 0]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<body style="margin:0">${icon(ic, size, radius).replace('<svg ', '<svg style="display:block" ')}</body>`);
    await page.screenshot({ path: join(out, name), omitBackground: true });
  }
  const [pkg, weight] = FONT_FILES[t.headFont] ?? [];
  const font = pkg ? readFileSync(join(root, 'node_modules/@fontsource', pkg, `files/${pkg}-latin-${weight}-normal.woff2`)).toString('base64') : '';
  const wm = s.wordmark ?? { big: s.name };
  const og = OG[design] ?? {};
  const line = design === 'taller' ? wm.foot : design === 'panaderia' ? `${wm.foot}, ${s.city}` : `${s.what} en ${s.barrio}, ${s.city ?? 'Medellín'}`;
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(`<!doctype html><style>
    ${font ? `@font-face{font-family:H;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:${weight}}` : ''}
    *{box-sizing:border-box}
    body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${t.p};color:${t.onP ?? '#fff'};font-family:H,Georgia,serif;font-weight:${weight ?? 700}}
    main{height:630px;padding:0 70px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;position:relative;z-index:1}
    .t{font-size:54px;line-height:1.1}.w{line-height:1;white-space:nowrap;font-size:100px}.c{font-size:46px;line-height:1.15;margin-top:18px}
    ${og.css ?? ''}</style><body><main><div class="t">${wm.top ?? ''}</div><div class="w">${wm.big}</div><div class="c">${line}</div></main>${og.art ?? ''}</body>`);
  // El letrero crece hasta llenar su caja.
  await page.evaluate(async (max) => {
    await document.fonts.ready;
    const w = document.querySelector('.w'), m = document.querySelector('main'), cs = getComputedStyle(m);
    const room = m.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const r = document.createRange(); r.selectNodeContents(w);
    w.style.fontSize = `${Math.min(max, Math.floor((100 * room) / r.getBoundingClientRect().width) - 1)}px`;
  }, og.max ?? 300);
  await page.screenshot({ path: join(out, 'og.jpg'), type: 'jpeg', quality: 88 });
  console.log('ok', route);
}
await browser.close();
