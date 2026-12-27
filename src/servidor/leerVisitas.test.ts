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

const leer = async () => manejar(new Request('https://x/api/visitas'));
const sumar = async () => manejar(new Request('https://x/api/visitas', { method: 'POST' }));

test('con la base vacía da 30 días seguidos que acaban hoy, con total 0', async () => {
  const r = await leer();
  const { dias } = await r.json() as { dias: { dia: string; total: number }[] };
  expect(r.status).toBe(200);
  expect(r.headers.get('cache-control')).toBe('no-store');
  expect(dias).toHaveLength(30);
  expect(dias[0]?.dia).toBe('2026-11-28');
  expect(dias[29]).toEqual({ dia: '2026-12-27', total: 0 });
  expect(dias.every(d => d.total === 0)).toBe(true);
});

test('hoy lleva las visitas y la ventana incluye hace 29 días, no hace 30', async () => {
  await base.consultar(`insert into visitas (dia, total) values ('2026-11-28', 4), ('2026-11-27', 9)`);
  await sumar();
  await sumar();
  const { dias } = await (await leer()).json() as { dias: { dia: string; total: number }[] };
  expect(dias[0]).toEqual({ dia: '2026-11-28', total: 4 });
  expect(dias.some(d => d.dia === '2026-11-27')).toBe(false);
  expect(dias[29]).toEqual({ dia: '2026-12-27', total: 2 });
  expect(typeof dias[29]?.total).toBe('number');
});

test('un POST a las 05:59 y otro a las 06:00 UTC suman a días distintos', async () => {
  await sumar();
  vi.setSystemTime(new Date('2026-12-28T06:00:00Z'));
  await sumar();
  const { dias } = await (await leer()).json() as { dias: { dia: string; total: number }[] };
  expect(dias.slice(-2)).toEqual([{ dia: '2026-12-27', total: 1 }, { dia: '2026-12-28', total: 1 }]);
});
