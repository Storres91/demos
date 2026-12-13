import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bogotaNow, bookingDays, h12, hoursRows, openStatus, type Hours } from '../src/lib/hours.ts';
import { fmtPhone, joinEs, monogram } from '../src/lib/format.ts';

const H: Hours = {
  lun: [['08:00', '12:00'], ['14:00', '18:00']], mar: [['08:00', '12:00'], ['14:00', '18:00']],
  mie: [['08:00', '12:00'], ['14:00', '18:00']], jue: [['08:00', '12:00'], ['14:00', '18:00']],
  vie: [['08:00', '12:00'], ['14:00', '18:00']], sab: [['09:00', '13:00']],
};
// 2026-12-14 es lunes. 15:00 UTC = 10:00 en Bogotá.
const at = (iso: string) => bogotaNow(new Date(iso));

test('h12 formats Colombian style', () => {
  assert.equal(h12(14 * 60 + 30), '2:30 p. m.');
  assert.equal(h12(12 * 60), '12 p. m.');
  assert.equal(h12(9 * 60), '9 a. m.');
});

test('hoursRows groups equal days', () => {
  const rows = hoursRows(H);
  assert.deepEqual(rows.map((r) => r.label), ['Lunes a viernes', 'Sábado', 'Domingo']);
  assert.equal(rows[2].value, 'Cerrado');
  assert.deepEqual(rows[0].days, ['lun', 'mar', 'mie', 'jue', 'vie']);
});

test('openStatus: open, lunch break, closed until Monday', () => {
  assert.equal(at('2026-12-14T15:00:00Z').day, 'lun');
  assert.deepEqual(openStatus(H, at('2026-12-14T15:00:00Z')), { open: true, text: 'Abierto ahora · cierra a las 12 p. m.' });
  assert.equal(openStatus(H, at('2026-12-14T18:30:00Z')).text, 'Cerrado · abre hoy a las 2 p. m.');
  assert.equal(openStatus(H, at('2026-12-13T15:00:00Z')).text, 'Cerrado · abre mañana a las 8 a. m.');
  assert.equal(openStatus(H, at('2026-12-12T20:00:00Z')).text, 'Cerrado · abre el lunes a las 8 a. m.');
});

test('bookingDays skips today when no slots remain and closed days', () => {
  const days = bookingDays(H, at('2026-12-14T22:30:00Z'), { daysAhead: 7, step: 30 });
  assert.ok(!days.some((d) => d.offset === 0), 'no debe ofrecer hoy a las 5:30 p. m.');
  assert.ok(!days.some((d) => d.key === 'dom'));
  assert.equal(days[0].label, 'Mañana 15/12');
  assert.equal(days[0].slots[0], 8 * 60);
  assert.ok(!days[0].slots.includes(12 * 60), 'nada en la hora de almuerzo');
});

test('format helpers', () => {
  assert.equal(fmtPhone('573005550102'), '300 555 0102');
  assert.equal(joinEs(['Nequi', 'Daviplata', 'efectivo']), 'Nequi, Daviplata y efectivo');
  assert.equal(monogram('Barbería La Navaja 80'), 'N');
  assert.equal(monogram('Consultorio Dental Sonría'), 'S');
  assert.equal(monogram('El Fogón de la 80'), 'E');
});
