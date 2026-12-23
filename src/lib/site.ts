import type { CollectionEntry } from 'astro:content';

export type Site = CollectionEntry<'sites'>['data'];
export type Skin = 'board' | 'chalk' | 'clinic';

const SKIN_BY_NICHE: Record<string, Skin> = {
  barberia: 'board', taller: 'board', gimnasio: 'board',
  restaurante: 'chalk', almuerzos: 'chalk', panaderia: 'chalk',
};
export const skinOf = (s: Site): Skin => s.skin ?? SKIN_BY_NICHE[s.niche] ?? 'clinic';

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
