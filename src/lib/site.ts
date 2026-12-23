import type { CollectionEntry } from 'astro:content';

export type Site = CollectionEntry<'sites'>['data'];
export const DESIGNS = ['veterinaria', 'barberia', 'almuerzos', 'taller', 'unas', 'odontologia', 'panaderia', 'gimnasio'] as const;
export type Design = (typeof DESIGNS)[number];

/** Diseño de la página: el que diga el JSON o el de su nicho. */
export const designOf = (s: Pick<Site, 'design' | 'niche'>): Design =>
  s.design ?? DESIGNS.find((d) => d === s.niche) ?? (s.niche === 'restaurante' ? 'almuerzos' : 'veterinaria');

/** Letrero del inicio: el nombre partido, o el nombre completo si el JSON no lo parte. */
export const wordmarkOf = (s: Pick<Site, 'name' | 'wordmark'>): { top?: string; big: string; foot?: string } => s.wordmark ?? { big: s.name };

export const routeOf = (e: CollectionEntry<'sites'>): string => e.data.path ?? e.id;

/** Se está construyendo un solo cliente para su propia dirección (ONLY_SITE, ver scripts/routes.mjs). */
export const live = Boolean(import.meta.env.ONLY_SITE);

/** Carpeta donde vive una página: "/<ruta>/" en el sitio de ejemplos, "/" cuando se publica sola. */
export const homeOf = (route: string): string => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return live ? base : `${base}${route}/`;
};

export const helloText = (s: Site) => s.messages.hello ?? `Hola ${s.name}, quiero más información.`;
export const askText = (s: Site, item: string) => (s.messages.ask ?? 'Hola, quiero información sobre: {item}').replace('{item}', item);
export const fullAddress = (s: Site) => [s.address, s.barrio, s.city].filter(Boolean).join(', ');
