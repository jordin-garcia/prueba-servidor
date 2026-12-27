import { expect, test } from '@playwright/test';

interface Dia { dia: string; total: number }

test('un POST con movil sube moviles de hoy', async ({ request }) => {
  const antes = (await (await request.get('/api/visitas')).json() as { dias: { moviles: number }[] }).dias[29]?.moviles ?? 0;
  const r = await request.post('/api/visitas', { data: { dispositivo: 'movil' } });
  expect(r.status()).toBe(200);
  const despues = (await (await request.get('/api/visitas')).json() as { dias: { moviles: number }[] }).dias[29]?.moviles ?? 0;
  expect(despues).toBeGreaterThan(antes);
  expect((await request.post('/api/visitas', { data: 'no es json', headers: { 'content-type': 'text/plain' } })).status()).toBe(400);
});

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
