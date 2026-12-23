import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bogotaNow, type Hours } from '../src/lib/hours.ts';
import { bestPlan, nextBatch } from '../src/lib/trade.ts';

const H: Hours = { lun: [['06:00', '20:00']], mar: [['06:00', '20:00']], sab: [['06:00', '20:00']], dom: [['06:00', '14:00']] };
// 2026-12-14 es lunes. 15:00 UTC = 10:00 en Bogotá.
const at = (iso: string) => bogotaNow(new Date(iso));

test('nextBatch: hoy, mañana y días cerrados', () => {
  const b = ['06:00', '16:00'];
  assert.equal(nextBatch(b, H, at('2026-12-14T10:30:00Z')), 'hoy a las 6 a. m.');
  assert.equal(nextBatch(b, H, at('2026-12-14T15:00:00Z')), 'hoy a las 4 p. m.');
  assert.equal(nextBatch(b, H, at('2026-12-14T21:00:00Z')), 'mañana a las 6 a. m.');
  // Domingo: cierra a las 2 p. m., la horneada de las 4 no cuenta.
  assert.equal(nextBatch(b, H, at('2026-12-13T15:00:00Z')), 'mañana a las 6 a. m.');
  // Martes en la noche: miércoles, jueves y viernes cerrado.
  assert.equal(nextBatch(b, H, at('2026-12-16T01:30:00Z')), 'en 4 días a las 6 a. m.');
});

test('bestPlan: entrada suelta, tiquetera o mensualidad', () => {
  const p = { day: { name: 'Día', price: 10000 }, pack: { name: 'Tiquetera', price: 70000, entries: 12 }, month: { name: 'Mensualidad', price: 90000 } };
  assert.deepEqual(bestPlan(1, p), { name: 'Día', price: 10000, perVisit: 10000 });
  assert.deepEqual(bestPlan(6, p), { name: 'Día', price: 60000, perVisit: 10000 });
  assert.deepEqual(bestPlan(7, p), { name: 'Tiquetera', price: 70000, perVisit: 10000 });
  assert.deepEqual(bestPlan(12, p), { name: 'Tiquetera', price: 70000, perVisit: 5833 });
  assert.deepEqual(bestPlan(13, p), { name: 'Mensualidad', price: 90000, perVisit: 6923 });
  assert.deepEqual(bestPlan(30, p), { name: 'Mensualidad', price: 90000, perVisit: 3000 });
});
