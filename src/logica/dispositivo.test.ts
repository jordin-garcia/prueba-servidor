import { expect, test } from 'vitest';
import { validarDispositivo } from './dispositivo';

test('un cuerpo vacío es válido y queda sin clasificar', () => {
  expect(validarDispositivo('')).toEqual({ valido: true, dispositivo: null });
});

test('movil y escritorio son válidos', () => {
  expect(validarDispositivo('{"dispositivo":"movil"}')).toEqual({ valido: true, dispositivo: 'movil' });
  expect(validarDispositivo('{"dispositivo":"escritorio"}')).toEqual({ valido: true, dispositivo: 'escritorio' });
});

test('lo demás es inválido', () => {
  for (const texto of ['no es json', '{"dispositivo":"tablet"}', '{}', '[]', 'null', '"movil"', '{"dispositivo":null}', '{"dispositivo":1}']) {
    expect(validarDispositivo(texto), texto).toEqual({ valido: false });
  }
});
