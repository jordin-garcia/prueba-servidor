import { expect, test } from '@playwright/test';

interface Dia { dia: string; total: number }

test('dos POST suben el total y el GET trae 30 días que acaban en el día del POST', async ({ request }) => {
  const primero = await request.post('/api/visitas');
  const segundo = await request.post('/api/visitas');
  expect([primero.status(), segundo.status()]).toEqual([200, 200]);
  const a = await primero.json() as Dia;
  const b = await segundo.json() as Dia;
  expect(typeof b.total).toBe('number');
  expect(b.total).toBeGreaterThan(a.total);

  const lectura = await request.get('/api/visitas');
  expect(lectura.status()).toBe(200);
  expect(lectura.headers()['cache-control']).toBe('no-store');
  const { dias } = await lectura.json() as { dias: Dia[] };
  expect(dias).toHaveLength(30);
  expect(dias[29]?.dia).toBe(b.dia);
  expect(dias[29]?.total).toBeGreaterThanOrEqual(b.total);
});
