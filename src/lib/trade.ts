// Cuentas propias de cada oficio, compartidas por el build y el navegador (con pruebas en test/).
import { h12, toMin, type BogotaNow, type Hours, JS_DAY } from './hours.ts';

/** Panadería: "hoy a las 4 p. m." o "mañana a las 6 a. m.", saltando los días cerrados y los turnos fuera de horario. */
export function nextBatch(batches: string[], hours: Hours, now: BogotaNow): string {
  const mins = batches.map(toMin).sort((a, b) => a - b);
  for (let i = 0; i < 7; i++) {
    const open = hours[JS_DAY[(now.wd + i) % 7]] ?? [];
    const at = mins.find((m) => (i > 0 || m > now.min) && open.some(([o, c]) => m >= toMin(o) && m < toMin(c)));
    if (at != null) return `${i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'en ' + i + ' días'} a las ${h12(at)}`;
  }
  return '';
}

export interface Plans {
  day: { name: string; price: number };
  pack: { name: string; price: number; entries: number };
  month: { name: string; price: number };
}
export interface PlanPick { name: string; price: number; perVisit: number }

/** Gimnasio: qué plan cuesta menos para tantos días al mes. En empate gana el que da más entradas. */
export function bestPlan(days: number, p: Plans): PlanPick {
  const options = [
    { name: p.month.name, price: p.month.price },
    { name: p.pack.name, price: p.pack.price * Math.ceil(days / p.pack.entries) },
    { name: p.day.name, price: p.day.price * days },
  ];
  const best = options.reduce((a, b) => (b.price < a.price ? b : a));
  return { ...best, perVisit: Math.round(best.price / days) };
}
