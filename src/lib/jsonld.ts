import type { Site } from './site';

const EN = { lun: 'Monday', mar: 'Tuesday', mie: 'Wednesday', jue: 'Thursday', vie: 'Friday', sab: 'Saturday', dom: 'Sunday' } as const;

/** schema.org LocalBusiness para que Google entienda horario, dirección y teléfono. */
export function jsonLd(s: Site, url: string, image?: string): string {
  const spec = Object.entries(s.hours).flatMap(([d, ranges]) =>
    (ranges ?? []).map(([opens, closes]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: EN[d as keyof typeof EN], opens, closes })),
  );
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': s.schemaType,
    name: s.name,
    description: s.description,
    telephone: '+' + s.whatsapp,
    url,
    ...(image ? { image } : {}),
    address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: s.city, addressRegion: 'Antioquia', addressCountry: 'CO' },
    openingHoursSpecification: spec,
    priceRange: s.priceRange,
  };
  if (s.geo) ld.geo = { '@type': 'GeoCoordinates', latitude: s.geo[0], longitude: s.geo[1] };
  if (s.instagram) ld.sameAs = [`https://instagram.com/${s.instagram}`];
  // Sin aggregateRating (client-pages.md 3.12): la calificación va solo como texto copiado del perfil.
  return JSON.stringify(ld).replace(/</g, '\\u003c');
}
