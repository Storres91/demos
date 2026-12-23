// @ts-check
// Qué páginas entran en dist/:
//   sin ONLY_SITE  el sitio de ejemplos: el índice, los demos (src/content/sites) y los borradores (src/clients), cada uno en /<ruta>/
//   con ONLY_SITE  un solo negocio, en la raíz de su propia dirección. Nada de los demás se construye.
// Astro publica solo todo lo que esté en src/pages, por eso las páginas viven en src/clients y src/routes y se agregan desde aquí.
import { readFileSync, readdirSync } from 'node:fs';

/**
 * @param {string} only ruta del negocio (ONLY_SITE), o vacío
 * @param {string[]} clients carpetas de src/clients
 */
export function routesFor(only, clients) {
  if (only) {
    return [{ pattern: '/', entrypoint: clients.includes(only) ? `./src/clients/${only}/index.astro` : './src/routes/client.astro' }];
  }
  return [
    { pattern: '/', entrypoint: './src/routes/demo-index.astro' },
    { pattern: '/[site]', entrypoint: './src/routes/site.astro' },
    ...clients.map((c) => ({ pattern: `/${c}`, entrypoint: `./src/clients/${c}/index.astro` })),
  ];
}

/**
 * Revisa la página de un cliente antes de publicarla.
 * errors: no puede salir así. warnings: falta algo que se le prometió al dueño.
 * @param {string} html
 * @param {string} address dirección final, p. ej. https://animalesfelices.torresdigital.co/
 */
export function checkClientPage(html, address) {
  const errors = [];
  const warnings = [];
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) errors.push('le pide a Google que no la liste (noindex)');
  if (/class="(draft|demo-bar)"/.test(html)) errors.push('tiene la barra de borrador o de ejemplo');
  const pending = (html.match(/class="tbc"/g) ?? []).length || (html.match(/por confirmar/gi) ?? []).length;
  if (pending) errors.push(`le quedan ${pending} datos "por confirmar"`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== address) errors.push(`dice que su dirección es ${canonical ?? '(ninguna)'} y debería ser ${address}`);
  if (/ejemplos\.torresdigital\.co/.test(html)) errors.push('menciona el sitio de ejemplos');
  if (!/data-website-id="/.test(html)) warnings.push('falta el contador de visitas');
  if (!/(política|tratamiento) de datos/i.test(html)) warnings.push('falta la política de datos (Ley 1581) que promete la cotización');
  return { errors, warnings };
}

/**
 * @param {{ only: string, siteUrl?: string }} options
 * @returns {import('astro').AstroIntegration}
 */
export default function siteRoutes({ only, siteUrl }) {
  return {
    name: 'paginas-por-sitio',
    hooks: {
      'astro:config:setup': ({ config, injectRoute }) => {
        if (only && !siteUrl) throw new Error(`Falta SITE_URL, la dirección final de ${only}. Ej.: SITE_URL=https://${only}.torresdigital.co`);
        const clients = readdirSync(new URL('./clients/', config.srcDir), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
        routesFor(only, clients).forEach(injectRoute);
      },
      'astro:build:done': ({ dir, pages, logger }) => {
        if (!only) return;
        const address = new URL('/', siteUrl).href;
        const { errors, warnings } = checkClientPage(readFileSync(new URL('./index.html', dir), 'utf8'), address);
        if (pages.length !== 1) errors.push(`dist/ tiene ${pages.length} páginas y debería tener una`);
        warnings.forEach((w) => logger.warn(`${only}: ${w}.`));
        if (errors.length) throw new Error(`${only} no se puede publicar todavía:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
        logger.info(`${only} lista para subir: dist/ solo tiene esa página, para ${address}`);
      },
    },
  };
}
