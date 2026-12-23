import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkClientPage, routesFor } from '../scripts/routes.mjs';

const clients = ['animales-felices', 'huellitas'];
const address = 'https://animalesfelices.torresdigital.co/';
const page = (extra = '') => `<head><link rel="canonical" href="${address}"></head><body>${extra}
  <a href="/privacidad/">Política de datos</a><script data-website-id="1"></script></body>`;

test('sin ONLY_SITE salen el índice, los demos y todos los borradores', () => {
  assert.deepEqual(routesFor('', clients).map((r) => r.pattern), ['/', '/[site]', '/animales-felices', '/huellitas']);
});

test('con ONLY_SITE sale una sola página, en la raíz', () => {
  assert.deepEqual(routesFor('huellitas', clients), [{ pattern: '/', entrypoint: './src/clients/huellitas/index.astro' }]);
  assert.deepEqual(routesFor('barberia-don-jaime', clients), [{ pattern: '/', entrypoint: './src/routes/client.astro' }]);
});

test('una página completa pasa sin avisos', () => {
  assert.deepEqual(checkClientPage(page(), address), { errors: [], warnings: [] });
});

test('no deja publicar un borrador', () => {
  const draft = page('<meta name="robots" content="noindex"><p class="draft">Borrador</p><p>Horario: <span class="tbc">por confirmar</span></p>');
  const { errors } = checkClientPage(draft, address);
  assert.equal(errors.length, 3);
  assert.match(errors.join(), /noindex/);
  assert.match(errors.join(), /1 datos "por confirmar"/);
});

test('no deja publicar con la dirección de los ejemplos', () => {
  const html = page().replace(address, 'https://ejemplos.torresdigital.co/animales-felices/');
  assert.equal(checkClientPage(html, address).errors.length, 2);
});

test('avisa si faltan el contador o la política de datos', () => {
  assert.equal(checkClientPage(`<link rel="canonical" href="${address}">`, address).warnings.length, 2);
});
