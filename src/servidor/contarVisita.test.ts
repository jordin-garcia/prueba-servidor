import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { crearBaseDePruebas } from '../../pruebas/base';
import { crearManejador } from './manejador';

let base: Awaited<ReturnType<typeof crearBaseDePruebas>>;
let manejar: (p: Request) => Promise<Response>;
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-28T05:59:00Z'));
  base = await crearBaseDePruebas();
  manejar = crearManejador({ consultar: base.consultar, commit: 'x' });
});
afterEach(async () => { vi.useRealTimers(); await base.cerrar(); });

const sumar = async () => manejar(new Request('https://x/api/visitas', { method: 'POST' }));

test('POST responde el día de hoy (UTC-6) y su total numérico, sin caché', async () => {
  const r = await sumar();
  expect([r.status, r.headers.get('cache-control')]).toEqual([200, 'no-store']);
  expect(await r.json()).toEqual({ dia: '2026-12-27', total: 1 });
});

test('el segundo POST del día suma uno', async () => {
  await sumar();
  expect(await (await sumar()).json()).toEqual({ dia: '2026-12-27', total: 2 });
});

test('varios POST a la vez suben el total exactamente en su número', async () => {
  await Promise.all(Array.from({ length: 10 }, sumar));
  expect(await (await sumar()).json()).toEqual({ dia: '2026-12-27', total: 11 });
});

const enviar = (cuerpo: string) => manejar(new Request('https://x/api/visitas', { method: 'POST', body: cuerpo, headers: { 'content-type': 'application/json' } }));
const leerHoy = async () => ((await (await manejar(new Request('https://x/api/visitas'))).json()) as { dias: Record<string, unknown>[] }).dias[29];

test('POST con dispositivo suma a su columna y sin cuerpo queda sin clasificar', async () => {
  const r = await enviar('{"dispositivo":"movil"}');
  expect([r.status, r.headers.get('cache-control'), await r.json()]).toEqual([200, 'no-store', { dia: '2026-12-27', total: 1 }]);
  await enviar('{"dispositivo":"escritorio"}');
  await sumar();
  expect(await leerHoy()).toEqual({ dia: '2026-12-27', total: 3, moviles: 1, escritorio: 1, sinClasificar: 1 });
});

test('un cuerpo inválido responde 400 con error y no suma nada', async () => {
  for (const cuerpo of ['no es json', '{"dispositivo":"tablet"}']) {
    const r = await enviar(cuerpo);
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ error: expect.any(String) });
  }
  expect((await leerHoy())?.['total']).toBe(0);
});

test('si la base falla responde 500 sin su mensaje', async () => {
  const registro = vi.spyOn(console, 'error').mockImplementation(() => {});
  const falla = crearManejador({ consultar: async () => { throw new Error('secreto'); }, commit: 'x' });
  const r = await falla(new Request('https://x/api/visitas', { method: 'POST' }));
  expect([r.status, JSON.stringify(await r.json()), JSON.stringify(registro.mock.calls)]).toEqual([500, '{"error":"Error interno"}', '[["POST /api/visitas: Error"]]']);
  registro.mockRestore();
});
