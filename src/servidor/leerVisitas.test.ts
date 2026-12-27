import { copyFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
  expect(dias[29]).toEqual({ dia: '2026-12-27', total: 0, moviles: 0, escritorio: 0, sinClasificar: 0 });
  expect(dias.every(d => d.total === 0)).toBe(true);
});

test('tras aplicar 0002 una fila antigua con total 4 sale sin clasificar', async () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'migraciones-'));
  copyFileSync('migraciones/0001_visitas.sql', join(carpeta, '0001_visitas.sql'));
  writeFileSync(join(carpeta, '0001_z_fila.sql'), "insert into visitas (dia, total) values ('2026-12-27', 4);");
  copyFileSync('migraciones/0002_dispositivos.sql', join(carpeta, '0002_dispositivos.sql'));
  const otra = await crearBaseDePruebas(carpeta);
  try {
    const m = crearManejador({ consultar: otra.consultar, commit: 'x' });
    const { dias } = await (await m(new Request('https://x/api/visitas'))).json() as { dias: unknown[] };
    expect(dias[29]).toEqual({ dia: '2026-12-27', total: 4, moviles: 0, escritorio: 0, sinClasificar: 4 });
  } finally {
    await otra.cerrar();
  }
});

test('hoy lleva las visitas y la ventana incluye hace 29 días, no hace 30', async () => {
  await base.consultar(`insert into visitas (dia, total) values ('2026-11-28', 4), ('2026-11-27', 9)`);
  await sumar();
  await sumar();
  const { dias } = await (await leer()).json() as { dias: { dia: string; total: number }[] };
  expect(dias[0]).toMatchObject({ dia: '2026-11-28', total: 4 });
  expect(dias.some(d => d.dia === '2026-11-27')).toBe(false);
  expect(dias[29]).toMatchObject({ dia: '2026-12-27', total: 2, sinClasificar: 2 });
  expect(typeof dias[29]?.total).toBe('number');
});

test('un POST a las 05:59 y otro a las 06:00 UTC suman a días distintos', async () => {
  await sumar();
  vi.setSystemTime(new Date('2026-12-28T06:00:00Z'));
  await sumar();
  const { dias } = await (await leer()).json() as { dias: { dia: string; total: number }[] };
  expect(dias.slice(-2)).toMatchObject([{ dia: '2026-12-27', total: 1 }, { dia: '2026-12-28', total: 1 }]);
});
