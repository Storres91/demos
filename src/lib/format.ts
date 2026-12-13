export const cop = (n: number): string => '$' + Number(n).toLocaleString('es-CO');

/** 573005550102 -> "300 555 0102" */
export const fmtPhone = (wa: string): string => {
  const n = wa.slice(2);
  return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
};

export const waLink = (wa: string, text: string): string => `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;

export const mapsUrl = (q: string): string => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
export const mapsEmbed = (q: string): string => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;

/** Lista en español: "Nequi, Daviplata y efectivo". */
export const joinEs = (xs: string[]): string =>
  xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`;

const PREFIX = /^(barber[ií]a|veterinaria|panader[ií]a|consultorio|taller|gimnasio|estudio|cl[ií]nica|restaurante|almuerzos)\s+(de\s+|dental\s+|mec[aá]nico\s+|odontol[oó]gico\s+)?(u[ñn]as\s+)?(la\s+|el\s+|los\s+|las\s+|don\s+|doña\s+)?/i;
/** Letra para el monograma: "Barbería La Navaja 80" -> "N". */
export const monogram = (name: string): string => (name.replace(PREFIX, '')[0] || name[0]).toUpperCase();
