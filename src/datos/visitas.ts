import type { Consultar } from './conexion';

export interface VisitasDelDia { dia: string; total: number }

/** Suma una visita al día dado ('AAAA-MM-DD') en una sola sentencia y devuelve su total. */
export async function sumarVisita(consultar: Consultar, dia: string): Promise<VisitasDelDia> {
  const filas = await consultar<{ dia: string; total: string }>(
    'insert into visitas (dia, total) values ($1, 1) on conflict (dia) do update set total = visitas.total + 1 returning dia, total',
    [dia],
  );
  const fila = filas[0];
  if (!fila) throw new Error('Sin fila');
  return { dia: fila.dia, total: Number(fila.total) };
}

/** Los totales de los días entre `desde` y `hasta`, ambos incluidos, del más antiguo al más reciente. Solo los días con fila. */
export async function leerVisitas(consultar: Consultar, desde: string, hasta: string): Promise<VisitasDelDia[]> {
  const filas = await consultar<{ dia: string; total: string }>(
    'select dia, total from visitas where dia between $1 and $2 order by dia',
    [desde, hasta],
  );
  return filas.map(f => ({ dia: f.dia, total: Number(f.total) }));
}
