# demo-sites

Sitios de una página para negocios de barrio (oferta "Página + Google" de Torres Digital).
Astro + TypeScript. Cada demo es un archivo JSON (datos) más un diseño propio por oficio (`src/designs/`). La mecánica es compartida. Los negocios reales tienen su propia página, con su marca.

Demos públicas: https://ejemplos.torresdigital.co/

## Empezar

```bash
npm install
npm run dev        # http://localhost:4321/
npm test           # pruebas de horarios, formatos, horneadas, planes y de qué páginas se publican
npm run check      # tipos y validación de los JSON
npm run build      # genera dist/ con el sitio de ejemplos completo
```

## Estructura

```
src/
  clients/<ruta>/index.astro  página propia de un negocio real: borrador en los ejemplos, sola cuando paga
  content/sites/<id>.json   un demo por archivo (datos, precios, horario, fotos, colores)
  content.config.ts         esquema: qué campos existen y cuáles son obligatorios
  assets/photos/<carpeta>/  fotos (Astro las convierte a AVIF/WebP en varios tamaños)
  designs/<oficio>.astro    el diseño de cada demo: su inicio, su pieza propia y el orden de las secciones
  designs/<oficio>.css      su estilo; cada página lleva solo el suyo
  components/               lo que comparten: HeroCta, Catalog, BookingForm, Ticket, Gallery, Reviews...
  layouts/SiteLayout.astro  <head>, SEO, schema.org, colores y fuentes del negocio
  lib/                      lógica pura: horarios, formatos, cuentas de cada oficio (trade.ts), fuentes, schema.org (con pruebas en test/)
  scripts/site.ts           lo que corre en el navegador: abierto/cerrado, carrito, reservas, WhatsApp
  styles/base.css           la mecánica común, en una capa CSS para que el diseño siempre le gane
  routes/                   el índice de demos, la página de un demo y la de un negocio solo
scripts/routes.mjs          qué páginas entran en dist/, y la revisión antes de publicar un cliente
public/<ruta>/              favicon y og.jpg de cada negocio
.github/workflows/deploy.yml  publica en GitHub Pages en cada push a main
```

## Nuevo cliente

Con logo y colores propios (lo normal): copia la página más parecida de `src/clients/` a `src/clients/barberia-don-jaime/index.astro`,
importa `PhotoStrip` en vez de copiarlo y pon su favicon y su `og.jpg` en `public/barberia-don-jaime/`. Queda como borrador en
`/barberia-don-jaime/`, sin enlaces y con `noindex`.

Sin identidad propia:

1. Copia el demo más parecido: `src/content/sites/demo-barberia.json` -> `src/content/sites/barberia-don-jaime.json`. `design` dice qué diseño usa; si falta, sale del `niche`.
2. Cambia `path` (igual al nombre del archivo), `demo: false`, nombre, `wordmark` (el letrero del inicio), WhatsApp (57 + 10 dígitos), dirección, horario, precios, colores.
3. Pon sus fotos (tomadas con el celular en su local) en `src/assets/photos/barberia-don-jaime/` y actualiza `photos`.
4. `npm run check` te dice si falta algo o quedó un `PENDIENTE`.

Reseñas, en los dos casos: solo copias exactas de su perfil de Google. Nunca inventadas.

## Publicar un cliente

```bash
SITE_URL=https://barberiadonjaime.torresdigital.co ONLY_SITE=barberia-don-jaime npm run build
```

`dist/` queda con esa sola página, en la raíz, con su dirección final y sin `noindex` ni barra de borrador. Nada de los demás negocios se construye.
Si queda un "por confirmar", el build falla y dice qué falta. También avisa si faltan el contador de visitas o la política de datos.
`dist/` se sube a Cloudflare Pages. GitHub Pages es solo para los ejemplos.

## Reglas

- Demos: siempre con la barra "Página de ejemplo". Las personas de las fotos de stock no se presentan como dueños ni empleados.
- Los demos no pueden parecerse entre sí: cada uno sale de cosas físicas de su oficio (la placa del taller, el mantel, el poste, el costal de harina) y tiene una pieza propia que se usa.
- Fotos de stock: solo Unsplash/Pexels con licencia libre; créditos en `src/assets/photos/CREDITS.md`.
- Clientes reales: fotos propias del negocio. Generan más confianza que cualquier foto de banco.

## Impeccable (design review skill)

`.claude/skills/impeccable/` is [Impeccable](https://github.com/pbakaus/impeccable) 4.13.16 (Apache-2.0), installed without hooks so it never runs on its own. Claude Code picks it up in this repo. Useful commands:

- `/impeccable critique <página>` and `/impeccable audit <página>`: ranked list of what to fix.
- `.claude/skills/impeccable/scripts/impeccable detect dist` after `npm run build`: 63 deterministic "looks AI-made" rules, no API key. The engine binary downloads from GitHub releases on first use and is checked against `scripts/engine-checksums.txt`.
- Telemetry: run `.claude/skills/impeccable/scripts/impeccable telemetry off` once per machine.

## Hallmark (new-page design skill)

`.claude/skills/hallmark/` is [Hallmark](https://github.com/Nutlope/hallmark) v2 (MIT, Together AI), no hooks installed. Use it to design a **new** page (`/hallmark <prompt>`); keep Impeccable for reviewing existing pages. Its linter runs offline: `node .claude/skills/hallmark/scripts/sloplint.mjs <files> --genre playful`. Its photo library is generic Wikimedia (CC BY-SA, credit required): client sites use the owner's photos.

## Make Interfaces Feel Better (polish check)

`.claude/skills/make-interfaces-feel-better/` is [the skill by Jakub Krehel](https://github.com/jakubkrehel/make-interfaces-feel-better) (MIT, commit e692f3a), text only, with no scripts or hooks. Use it to review an existing page for shifting buttons, awkward line breaks, uneven corners and press states: `/make-interfaces-feel-better quick review of <página>`. It only reports unless you ask for changes. The page guidelines win where they differ: no new motion on shop pages, and one theme.
