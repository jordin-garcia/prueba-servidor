import type { Dispositivo } from '../logica/dispositivo';
import type { Consultar } from './conexion';

export interface VisitasDelDia { dia: string; total: number }
export interface DesgloseDelDia extends VisitasDelDia { moviles: number; escritorio: number }

/** Suma una visita al día dado ('AAAA-MM-DD'), y a su dispositivo si lo hay, en una sola sentencia, y devuelve su total. */
export async function sumarVisita(consultar: Consultar, dia: string, dispositivo: Dispositivo | null = null): Promise<VisitasDelDia> {
  const moviles = dispositivo === 'movil' ? 1 : 0;
  const escritorio = dispositivo === 'escritorio' ? 1 : 0;
  const filas = await consultar<{ dia: string; total: string }>(
    `insert into visitas (dia, total, moviles, escritorio) values ($1, 1, $2::bigint, $3::bigint)
     on conflict (dia) do update set total = visitas.total + 1, moviles = visitas.moviles + $2::bigint, escritorio = visitas.escritorio + $3::bigint
     returning dia, total`,
    [dia, moviles, escritorio],
  );
  const fila = filas[0];
  if (!fila) throw new Error('Sin fila');
  return { dia: fila.dia, total: Number(fila.total) };
}

/** Los contadores de los días entre `desde` y `hasta`, ambos incluidos, del más antiguo al más reciente. Solo los días con fila. */
export async function leerVisitas(consultar: Consultar, desde: string, hasta: string): Promise<DesgloseDelDia[]> {
  const filas = await consultar<{ dia: string; total: string; moviles: string; escritorio: string }>(
    'select dia, total, moviles, escritorio from visitas where dia between $1 and $2 order by dia',
    [desde, hasta],
  );
  return filas.map(f => ({ dia: f.dia, total: Number(f.total), moviles: Number(f.moviles), escritorio: Number(f.escritorio) }));
}
