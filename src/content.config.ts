import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const time = z.string().regex(/^\d{1,2}:\d{2}$/, 'hora en formato HH:MM');
const ranges = z.array(z.tuple([time, time])).min(1);
const hours = z.object({
  lun: ranges, mar: ranges, mie: ranges, jue: ranges, vie: ranges, sab: ranges, dom: ranges,
}).partial();

const item = z.object({
  name: z.string(),
  desc: z.string().optional(),
  price: z.number().int().nonnegative().optional(),
  priceText: z.string().optional(),
  tag: z.string().optional(),
  /** Veterinaria: para quién es. Sin valor, sale siempre. */
  for: z.array(z.enum(['gato', 'perro'])).optional(),
  /** Odontología: qué cambia en la sonrisa del inicio al tocar este tratamiento. */
  smile: z.enum(['limpieza', 'resina', 'blanco', 'brackets']).optional(),
});

/**
 * Un archivo JSON por negocio en src/content/sites/<slug>.json.
 * Las fotos van en src/assets/photos/<carpeta>/ y se referencian con ruta relativa al JSON;
 * Astro las optimiza (WebP + tamaños) al compilar.
 */
const sites = defineCollection({
  // Con ONLY_SITE se lee solo el archivo de ese negocio, para que no viajen las fotos de los demás.
  loader: glob({ pattern: `${process.env.ONLY_SITE || '*'}.json`, base: './src/content/sites' }),
  schema: ({ image }) =>
    z.object({
      path: z.string().regex(/^[a-z0-9-]+$/).optional(),
      demo: z.boolean().default(false),
      demoBar: z.string().optional(),
      niche: z.string(),
      nicheLabel: z.string().optional(),
      schemaType: z.string().default('LocalBusiness'),
      /** Diseño de src/designs/. Si falta, sale del nicho (src/lib/site.ts). */
      design: z.enum(['veterinaria', 'barberia', 'almuerzos', 'taller', 'unas', 'odontologia', 'panaderia', 'gimnasio']).optional(),
      name: z.string(),
      /** El nombre partido para el letrero del inicio: "Veterinaria" chico, "Bigotes" grande. */
      wordmark: z.object({ top: z.string().optional(), big: z.string(), foot: z.string().optional() }).optional(),
      /** Qué es, en pocas palabras ("Clínica veterinaria"). El H1 es "<what> en <barrio>". */
      what: z.string().optional(),
      /** Una o dos líneas bajo el H1 en el primer pantallazo. */
      lead: z.string().optional(),
      /** Clave de src/lib/marks.json: marca del inicio, favicon y og.jpg. */
      mark: z.string().optional(),
      headline: z.string().optional(),
      tagline: z.string(),
      description: z.string(),
      ctaText: z.string().default('Escríbenos por WhatsApp'),
      whatsapp: z.string().regex(/^57\d{10}$/, 'whatsapp: 57 + 10 dígitos, sin + ni espacios'),
      address: z.string(),
      barrio: z.string().optional(),
      city: z.string().default('Medellín'),
      landmark: z.string().optional(),
      url: z.url().optional(),
      instagram: z.string().optional(),
      /** Enlace "Pedir reseñas" del perfil (g.page/r/.../review). Si falta, se arma con googlePlaceId. */
      googleReviewUrl: z.url().optional(),
      googlePlaceId: z.string().optional(),
      googleMapsUrl: z.url().optional(),
      geo: z.tuple([z.number(), z.number()]).optional(),
      priceRange: z.string().default('$$'),
      nit: z.string().optional(),
      facts: z.array(z.string()).default([]),
      highlights: z.array(z.object({ t: z.string(), d: z.string() })).default([]),
      about: z.string().optional(),
      aboutTitle: z.string().optional(),
      owner: z.object({ name: z.string(), role: z.string().optional(), quote: z.string().optional() }).optional(),
      photos: z
        .object({
          hero: image().optional(),
          people: image().optional(),
          /** Foto recortada con fondo transparente (WebP), para el inicio. */
          cutout: image().optional(),
          cutout2: image().optional(),
          gallery: z.array(image()).default([]),
          alt: z.record(z.string(), z.string()).default({}),
          pos: z.record(z.string(), z.string()).default({}),
        })
        .optional(),
      galleryTitle: z.string().optional(),
      /** Solo reseñas reales copiadas del perfil de Google del negocio. */
      rating: z.number().min(1).max(5).optional(),
      reviewCount: z.number().int().optional(),
      /** Hasta 10, copiadas tal cual en el orden de Google. name = nombre + inicial; stars = las que puso esa persona. */
      reviews: z.array(z.object({ name: z.string(), text: z.string(), when: z.string().optional(), stars: z.number().int().min(1).max(5).optional() })).max(10).default([]),
      catalog: z.object({
        title: z.string().default('Servicios'),
        intro: z.string().optional(),
        note: z.string().optional(),
        mode: z.enum(['cart', 'book', 'ask']).default('ask'),
        categories: z.array(z.object({ name: z.string(), items: z.array(item) })),
      }),
      booking: z
        .object({
          enabled: z.boolean(),
          title: z.string().default('Reserva tu cita'),
          intro: z.string().optional(),
          note: z.string().optional(),
          services: z.array(z.string()).min(1),
          staff: z.array(z.string()).optional(),
          staffLabel: z.string().optional(),
          extraFields: z.array(z.string()).default([]),
          daysAhead: z.number().int().default(7),
          step: z.number().int().default(30),
          lastSlotBefore: z.number().int().optional(),
          hours: hours.optional(),
        })
        .optional(),
      /** Panadería: a qué horas sale el pan. */
      batches: z.array(time).optional(),
      /** Uñas: tonos para probar. El primero es el que sale al abrir. */
      tones: z.array(z.object({ name: z.string(), hex: z.string().regex(/^#[0-9a-f]{6}$/i) })).optional(),
      /** Taller: testigos del tablero, con qué significan y qué hacer. */
      lights: z.array(z.object({ icon: z.string(), name: z.string(), level: z.enum(['rojo', 'ambar']), advice: z.string() })).optional(),
      /** Gimnasio: precios para la calculadora de planes. */
      plans: z.object({
        day: z.object({ name: z.string(), price: z.number().int() }),
        pack: z.object({ name: z.string(), price: z.number().int(), entries: z.number().int() }),
        month: z.object({ name: z.string(), price: z.number().int() }),
        tip: z.string().optional(),
      }).optional(),
      delivery: z.object({ enabled: z.boolean(), zones: z.string(), fee: z.number().optional() }).optional(),
      messages: z.object({
        hello: z.string().optional(), ask: z.string().optional(), order: z.string().optional(), book: z.string().optional(),
      }).default({}),
      hours,
      hoursNote: z.string().optional(),
      payments: z.array(z.string()).default([]),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
      theme: z.object({
        p: z.string(), s: z.string().optional(), a: z.string(), aDark: z.string().optional(), onP: z.string().optional(), onA: z.string().optional(),
        bg: z.string().optional(), soft: z.string().optional(), ink: z.string().optional(),
        /** Una sola fuente web por página (client-pages.md 3.9), autoalojada: ver src/lib/fonts.ts. El texto usa la del sistema. */
        headFont: z.string().optional(),
      }),
      credit: z.string().default('Torres Digital'),
    })
    .refine((c) => c.demo || !JSON.stringify(c).includes('PENDIENTE'), { message: 'Quedan campos PENDIENTE' }),
});

export const collections = { sites };
