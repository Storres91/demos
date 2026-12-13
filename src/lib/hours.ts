// Horarios: utilidades puras, compartidas por el servidor (build) y el navegador.
export type DayKey = 'lun' | 'mar' | 'mie' | 'jue' | 'vie' | 'sab' | 'dom';
export type Range = [string, string];
export type Hours = Partial<Record<DayKey, Range[]>>;

export const DAYS: DayKey[] = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];
/** Índice JS (0 = domingo) a clave de día. */
export const JS_DAY: DayKey[] = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
export const DAY_NAME: Record<DayKey, string> = {
  lun: 'Lunes', mar: 'Martes', mie: 'Miércoles', jue: 'Jueves', vie: 'Viernes', sab: 'Sábado', dom: 'Domingo',
};

export const toMin = (h: string): number => {
  const [a, b] = h.split(':').map(Number);
  return a * 60 + (b || 0);
};

/** 870 -> "2:30 p. m." */
export const h12 = (m: number): string => {
  const H = Math.floor(m / 60) % 24;
  const M = m % 60;
  return `${((H + 11) % 12) + 1}${M ? ':' + String(M).padStart(2, '0') : ''} ${H >= 12 ? 'p. m.' : 'a. m.'}`;
};

export interface HoursRow { label: string; value: string; days: DayKey[] }

/** Agrupa días seguidos con el mismo horario: "Lunes a viernes". */
export function hoursRows(hours: Hours): HoursRow[] {
  const rows: { days: DayKey[]; value: string }[] = [];
  for (const d of DAYS) {
    const r = hours[d];
    const value = r?.length ? r.map(([o, c]) => `${h12(toMin(o))} – ${h12(toMin(c))}`).join(' y ') : 'Cerrado';
    const last = rows.at(-1);
    if (last && last.value === value) last.days.push(d);
    else rows.push({ days: [d], value });
  }
  return rows.map(({ days, value }) => ({
    days,
    value,
    label: days.length === 1 ? DAY_NAME[days[0]] : `${DAY_NAME[days[0]]} a ${DAY_NAME[days.at(-1)!].toLowerCase()}`,
  }));
}

export interface BogotaNow { day: DayKey; wd: number; min: number; y: number; m: number; d: number }

export function bogotaNow(date = new Date()): BogotaNow {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Bogota', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(date).map((x) => [x.type, x.value]),
  );
  const wd = ({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as Record<string, number>)[p.weekday];
  return { wd, day: JS_DAY[wd], min: +p.hour * 60 + +p.minute, y: +p.year, m: +p.month, d: +p.day };
}

export interface OpenStatus { open: boolean; text: string }

const LONG: Record<DayKey, string> = {
  lun: 'lunes', mar: 'martes', mie: 'miércoles', jue: 'jueves', vie: 'viernes', sab: 'sábado', dom: 'domingo',
};

export function openStatus(hours: Hours, now: BogotaNow): OpenStatus {
  const today = hours[now.day] ?? [];
  const cur = today.find(([o, c]) => now.min >= toMin(o) && now.min < toMin(c));
  if (cur) return { open: true, text: `Abierto ahora · cierra a las ${h12(toMin(cur[1]))}` };
  const later = today.find(([o]) => toMin(o) > now.min);
  if (later) return { open: false, text: `Cerrado · abre hoy a las ${h12(toMin(later[0]))}` };
  for (let i = 1; i <= 7; i++) {
    const k = JS_DAY[(now.wd + i) % 7];
    const r = hours[k];
    if (r?.length) return { open: false, text: `Cerrado · abre ${i === 1 ? 'mañana' : 'el ' + LONG[k]} a las ${h12(toMin(r[0][0]))}` };
  }
  return { open: false, text: 'Cerrado' };
}

export interface BookingDay { offset: number; key: DayKey; label: string; slots: number[] }

/** Días y horas libres para reservar, a partir de "ahora" en Bogotá. */
export function bookingDays(
  hours: Hours,
  now: BogotaNow,
  opts: { daysAhead?: number; step?: number; duration?: number; leadMin?: number; hours?: Hours } = {},
): BookingDay[] {
  const step = opts.step ?? 30;
  const dur = opts.duration ?? step;
  const lead = opts.leadMin ?? 60;
  const base = Date.UTC(now.y, now.m - 1, now.d, 12);
  const out: BookingDay[] = [];
  for (let i = 0; i < (opts.daysAhead ?? 7); i++) {
    const dt = new Date(base + i * 864e5);
    const key = JS_DAY[dt.getUTCDay()];
    const ranges = opts.hours?.[key] ?? hours[key];
    if (!ranges?.length) continue;
    const slots: number[] = [];
    for (const [o, c] of ranges) {
      for (let m = toMin(o); m + dur <= toMin(c); m += step) {
        if (i === 0 && m <= now.min + lead) continue;
        slots.push(m);
      }
    }
    if (!slots.length) continue;
    const name = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : LONG[key][0].toUpperCase() + LONG[key].slice(1);
    out.push({ offset: i, key, slots, label: `${name} ${dt.getUTCDate()}/${dt.getUTCMonth() + 1}` });
  }
  return out;
}
