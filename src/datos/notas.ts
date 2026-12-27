import type { Consultar } from './conexion';

export async function guardarNota(consultar: Consultar, texto: string): Promise<void> {
  await consultar('insert into notas (texto) values ($1)', [texto]);
}

export async function existeNota(consultar: Consultar, texto: string): Promise<boolean> {
  const filas = await consultar('select 1 from notas where texto = $1 limit 1', [texto]);
  return filas.length > 0;
}
