import { expect, test } from 'vitest';
import { diaCorto, porcentajeBarra, sumarVisitas, textoVisitas, validarDias } from './visitas';

const treinta = Array.from({ length: 30 }, (_, i) => ({ dia: `2026-12-${String(i + 1).padStart(2, '0')}`, total: i, moviles: 0, escritorio: 0, sinClasificar: i }));

test('textoVisitas usa singular solo con 1', () => {
  expect(textoVisitas(1)).toBe('1 visita');
  expect(textoVisitas(0)).toBe('0 visitas');
  expect(textoVisitas(5)).toBe('5 visitas');
});

test('diaCorto corta el texto sin usar fechas', () => {
  expect(diaCorto('2026-12-27')).toBe('27/12');
});

test('sumarVisitas suma los totales', () => {
  const base = { moviles: 0, escritorio: 0, sinClasificar: 0 };
  expect(sumarVisitas([{ dia: '2026-12-26', total: 2, ...base }, { dia: '2026-12-27', total: 3, ...base }])).toBe(5);
  expect(sumarVisitas([])).toBe(0);
});

test('porcentajeBarra es proporcional al máximo y 0 si todo es 0', () => {
  expect(porcentajeBarra(10, 10)).toBe(100);
  expect(porcentajeBarra(5, 10)).toBe(50);
  expect(porcentajeBarra(0, 0)).toBe(0);
});

test('validarDias acepta 30 días válidos', () => {
  expect(validarDias({ dias: treinta })).toEqual(treinta);
});

test('validarDias rechaza lo que no es válido', () => {
  expect(validarDias(null)).toBeNull();
  expect(validarDias({})).toBeNull();
  expect(validarDias({ dias: treinta.slice(1) })).toBeNull();
  expect(validarDias({ dias: [...treinta.slice(1), { dia: 'hoy', total: 1 }] })).toBeNull();
  expect(validarDias({ dias: [...treinta.slice(1), { dia: '2026-12-30', total: -1 }] })).toBeNull();
  expect(validarDias({ dias: [...treinta.slice(1), { dia: '2026-12-30', total: '1' }] })).toBeNull();
  const completo = { dia: '2026-12-30', total: 1, moviles: 0, escritorio: 0, sinClasificar: 1 };
  expect(validarDias({ dias: [...treinta.slice(1), completo] })).not.toBeNull();
  expect(validarDias({ dias: [...treinta.slice(1), { ...completo, moviles: undefined }] })).toBeNull();
  expect(validarDias({ dias: [...treinta.slice(1), { ...completo, sinClasificar: '1' }] })).toBeNull();
});
