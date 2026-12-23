// @ts-check
import { defineConfig } from 'astro/config';
import siteRoutes from './scripts/routes.mjs';

// GitHub Pages (demos):  SITE_URL=https://ejemplos.torresdigital.co BASE_PATH=/ npm run build
// Un solo cliente:       SITE_URL=https://<slug>.torresdigital.co ONLY_SITE=<ruta> npm run build
const only = process.env.ONLY_SITE ?? '';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://ejemplos.torresdigital.co',
  base: process.env.BASE_PATH ?? '/',
  // Con ONLY_SITE solo se copian el favicon y la og.jpg de ese negocio, a la raíz.
  publicDir: only ? `./public/${only}` : './public',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [siteRoutes({ only, siteUrl: process.env.SITE_URL })],
  vite: { define: { 'import.meta.env.ONLY_SITE': JSON.stringify(only) } },
});
