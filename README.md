# demo-sites

Sitios de una página para negocios de barrio (oferta "Página + Google" de Torres Digital).
Astro + TypeScript. Cada negocio es un archivo JSON; el diseño sale de componentes compartidos.

Demos públicas: https://storres91.github.io/demos/

## Empezar

```bash
npm install
npm run dev        # http://localhost:4321/demos/
npm test           # pruebas de horarios y formatos
npm run check      # tipos y validación de los JSON
npm run build      # genera dist/
```

## Estructura

```
src/
  content/sites/<id>.json   un negocio por archivo (datos, precios, horario, fotos, colores)
  content.config.ts         esquema: qué campos existen y cuáles son obligatorios
  assets/photos/<carpeta>/  fotos (Astro las convierte a AVIF/WebP en varios tamaños)
  components/               Header, Hero, CatalogList, BookingForm, About, Gallery, Reviews...
  layouts/SiteLayout.astro  <head>, SEO, schema.org, colores y fuentes del negocio
  lib/                      lógica pura: horarios, formatos, schema.org (con pruebas en test/)
  scripts/site.ts           lo que corre en el navegador: abierto/cerrado, carrito, reservas, WhatsApp
  styles/                   base.css + skins.css (pieles board / chalk / clinic)
  pages/[site]/index.astro  una página por negocio
  pages/index.astro         índice de demos
.github/workflows/deploy.yml  publica en GitHub Pages en cada push a main
```

## Nuevo cliente

1. Copia el demo más parecido: `src/content/sites/demo-barberia.json` -> `src/content/sites/barberia-don-jaime.json`.
2. Cambia `path`, `demo: false`, nombre, WhatsApp (57 + 10 dígitos), dirección, horario, precios, colores.
3. Pon sus fotos (tomadas con el celular en su local) en `src/assets/photos/barberia-don-jaime/` y actualiza `photos`.
4. Reseñas: solo copias exactas de su perfil de Google (`reviews`, `rating`, `reviewCount`). Nunca inventadas.
5. `npm run check` te dice si falta algo o quedó un `PENDIENTE`.
6. Publicar solo ese cliente en su subdominio:
   `SITE_URL=https://barberia-don-jaime.torresdigital.co BASE_PATH=/ ONLY_SITE=barberia-don-jaime npm run build`
   y subir `dist/` a Cloudflare Pages.

## Reglas

- Demos: siempre con la barra "Página de ejemplo". Las personas de las fotos de stock no se presentan como dueños ni empleados.
- Fotos de stock: solo Unsplash/Pexels con licencia libre; créditos en `src/assets/photos/CREDITS.md`.
- Clientes reales: fotos propias del negocio. Generan más confianza que cualquier foto de banco.
