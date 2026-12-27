import { afterEach, beforeEach, expect, test } from 'vitest';
import { crearBaseDePruebas } from '../../pruebas/base';
import { leerVisitas, sumarVisita } from './visitas';

let base: Awaited<ReturnType<typeof crearBaseDePruebas>>;
beforeEach(async () => { base = await crearBaseDePruebas(); });
afterEach(async () => { await base.cerrar(); });

test('sumarVisita crea el día con 1 y luego suma, con total numérico', async () => {
  expect(await sumarVisita(base.consultar, '2026-12-27')).toEqual({ dia: '2026-12-27', total: 1 });
  expect(await sumarVisita(base.consultar, '2026-12-27')).toEqual({ dia: '2026-12-27', total: 2 });
});

test('sumarVisita a la vez no pierde visitas', async () => {
  await Promise.all(Array.from({ length: 8 }, () => sumarVisita(base.consultar, '2026-12-27')));
  expect(await leerVisitas(base.consultar, '2026-12-27', '2026-12-27')).toEqual([{ dia: '2026-12-27', total: 8, moviles: 0, escritorio: 0 }]);
});

test('sumarVisita con dispositivo suma también su columna', async () => {
  await sumarVisita(base.consultar, '2026-12-27', 'movil');
  await sumarVisita(base.consultar, '2026-12-27', 'movil');
  await sumarVisita(base.consultar, '2026-12-27', 'escritorio');
  await sumarVisita(base.consultar, '2026-12-27', null);
  expect(await leerVisitas(base.consultar, '2026-12-27', '2026-12-27')).toEqual([{ dia: '2026-12-27', total: 4, moviles: 2, escritorio: 1 }]);
});

test('leerVisitas devuelve solo el rango, ordenado, con contadores numéricos', async () => {
  for (const dia of ['2026-12-27', '2026-12-25', '2026-12-20']) await sumarVisita(base.consultar, dia);
  expect(await leerVisitas(base.consultar, '2026-12-24', '2026-12-27')).toEqual([
    { dia: '2026-12-25', total: 1, moviles: 0, escritorio: 0 }, { dia: '2026-12-27', total: 1, moviles: 0, escritorio: 0 },
  ]);
});
