// La única fuente web de cada página (client-pages.md 3.9): autoalojada, latina, menos de 40 KB.
// Una por diseño. Para usar otra, instala el paquete @fontsource y agrégala aquí y en scripts/brand-assets.mjs.
import bagel from '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2?url';
import sancreek from '@fontsource/sancreek/files/sancreek-latin-400-normal.woff2?url';
import ranchers from '@fontsource/ranchers/files/ranchers-latin-400-normal.woff2?url';
import saira from '@fontsource/saira-extra-condensed/files/saira-extra-condensed-latin-800-normal.woff2?url';
import elsie from '@fontsource/elsie/files/elsie-latin-900-normal.woff2?url';
import gabarito from '@fontsource/gabarito/files/gabarito-latin-700-normal.woff2?url';
import caprasimo from '@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2?url';
import dela from '@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2?url';

export interface Font { url: string; weight: number; fallback: string }
export const FONTS: Record<string, Font> = {
  'Bagel Fat One': { url: bagel, weight: 400, fallback: '"Arial Rounded MT Bold", sans-serif' },
  Sancreek: { url: sancreek, weight: 400, fallback: 'Rockwell, Georgia, serif' },
  Ranchers: { url: ranchers, weight: 400, fallback: 'Impact, "Arial Narrow", sans-serif' },
  'Saira Extra Condensed': { url: saira, weight: 800, fallback: '"Arial Narrow", Impact, sans-serif' },
  Elsie: { url: elsie, weight: 900, fallback: 'Didot, Georgia, serif' },
  Gabarito: { url: gabarito, weight: 700, fallback: 'system-ui, sans-serif' },
  Caprasimo: { url: caprasimo, weight: 400, fallback: '"Cooper Black", Georgia, serif' },
  'Dela Gothic One': { url: dela, weight: 400, fallback: 'Impact, "Arial Black", sans-serif' },
};
