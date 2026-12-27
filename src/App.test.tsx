import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './App';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function datos(ultimo = 1, primero = 0) {
  return {
    dias: Array.from({ length: 30 }, (_, i) => ({
      dia: i === 29 ? '2026-12-27' : `2026-11-${String(i + 1).padStart(2, '0')}`,
      total: i === 29 ? ultimo : i === 0 ? primero : 0,
    })),
  };
}

function respuesta(cuerpo: unknown, ok = true) {
  return Promise.resolve({ ok, json: () => Promise.resolve(cuerpo) } as Response);
}

function simular(post: () => Promise<Response>, get: () => Promise<Response>) {
  const f = vi.fn((_url: string, init?: RequestInit) => (init?.method === 'POST' ? post() : get()));
  vi.stubGlobal('fetch', f);
  return f;
}

const metodos = (f: ReturnType<typeof simular>) => f.mock.calls.map((c) => c[1]?.method ?? 'GET');

test('un POST y después un GET; muestra carga y luego los datos', async () => {
  const f = simular(() => respuesta({ dia: '2026-12-27', total: 5 }), () => respuesta(datos(5)));
  render(<App />);
  expect(screen.getByText('Leyendo las visitas…')).toBeTruthy();
  expect(await screen.findByText('Hoy: 5 visitas')).toBeTruthy();
  expect(metodos(f)).toEqual(['POST', 'GET']);
  expect(screen.getByText('Últimos 30 días: 5 visitas')).toBeTruthy();
  expect(screen.getByText('Los días se cuentan en hora local (UTC-6).')).toBeTruthy();
  expect(screen.queryByText('Proyecto creado por la factory.')).toBeNull();
});

test('singular, tabla de 30 filas con barras proporcionales', async () => {
  simular(() => respuesta({}), () => respuesta(datos(1, 2)));
  render(<App />);
  expect(await screen.findByText('Hoy: 1 visita')).toBeTruthy();
  expect(screen.getByRole('columnheader', { name: 'Día' })).toBeTruthy();
  expect(screen.getByRole('columnheader', { name: 'Visitas' })).toBeTruthy();
  const filas = screen.getAllByRole('row').slice(1);
  expect(filas).toHaveLength(30);
  expect(within(filas[0]!).getByText('27/12')).toBeTruthy();
  const barras = document.querySelectorAll('[aria-hidden="true"]');
  expect(barras).toHaveLength(30);
  expect((barras[29] as HTMLElement).style.width).toBe('100%');
  expect((barras[0] as HTMLElement).style.width).toBe('50%');
});

test('si el POST falla y el GET funciona, avisa y muestra los datos', async () => {
  simular(() => Promise.reject(new Error('x')), () => respuesta(datos(2)));
  render(<App />);
  expect(await screen.findByText('Hoy: 2 visitas')).toBeTruthy();
  expect(screen.getByText('Esta visita no se pudo contar.')).toBeTruthy();
});

test('si el GET falla, Reintentar repite solo el GET', async () => {
  let intento = 0;
  const f = simular(
    () => respuesta({}),
    () => (++intento === 1 ? respuesta({ dias: [] }) : respuesta(datos(3))),
  );
  render(<App />);
  expect(await screen.findByText('No se pudieron leer las visitas.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('Hoy: 3 visitas')).toBeTruthy();
  expect(metodos(f)).toEqual(['POST', 'GET', 'GET']);
});

