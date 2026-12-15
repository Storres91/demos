// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages (demos):   SITE_URL=https://ejemplos.torresdigital.co BASE_PATH=/ npm run build
// Cliente en subdominio:  SITE_URL=https://<slug>.torresdigital.co ONLY_SITE=<slug> npm run build
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://ejemplos.torresdigital.co',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  vite: { define: { 'import.meta.env.ONLY_SITE': JSON.stringify(process.env.ONLY_SITE ?? '') } },
});
