import { expect, test } from 'vitest';
import { crearBaseDePruebas } from '../../pruebas/base';
import { crearManejador } from './manejador';

test('POST /api/notas guarda la nota y rechaza las que no valen', async () => {
  const { consultar, cerrar } = await crearBaseDePruebas();
  const manejador = crearManejador({ consultar, commit: 'abc' });
  const pedir = (consulta: string) => manejador(new Request(`https://x/api/notas${consulta}`, { method: 'POST' }));
  const buena = await pedir('?texto=hola');
  expect([buena.status, await buena.json()]).toEqual([201, { guardada: true }]);
  expect(await consultar('select texto from notas')).toEqual([{ texto: 'hola' }]);
  expect([(await pedir('')).status, (await pedir(`?texto=${'a'.repeat(101)}`)).status]).toEqual([400, 400]);
  await cerrar();
});
