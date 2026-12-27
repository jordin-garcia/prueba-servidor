import { expect, test } from '@playwright/test';

test('POST /api/notas escribe en la base y lo lee', async ({ request }) => {
  const respuesta = await request.post('/api/notas?texto=prueba');
  expect(respuesta.status()).toBe(201);
  expect(await respuesta.json()).toEqual({ guardada: true });
});
