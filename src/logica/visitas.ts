export interface DiaVisitas {
  dia: string;
  total: number;
  moviles: number;
  escritorio: number;
  sinClasificar: number;
}

const DIAS_ESPERADOS = 30;
const FORMATO_DIA = /^\d{4}-\d{2}-\d{2}$/;

/** '1 visita' o 'N visitas'. */
export function textoVisitas(n: number): string {
  return n === 1 ? '1 visita' : `${n} visitas`;
}

/** 'AAAA-MM-DD' → 'dd/mm', cortando el texto, sin fechas del navegador. */
export function diaCorto(dia: string): string {
  return `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
}

export function sumarVisitas(dias: readonly DiaVisitas[]): number {
  return dias.reduce((suma, d) => suma + d.total, 0);
}

/** Porcentaje (0–100) de `total` respecto de `maximo`; 0 si el máximo es 0. */
export function porcentajeBarra(total: number, maximo: number): number {
  return maximo > 0 ? (total / maximo) * 100 : 0;
}

/** Devuelve los 30 días de la respuesta del GET, o null si no es válida. */
export function validarDias(datos: unknown): DiaVisitas[] | null {
  if (typeof datos !== 'object' || datos === null || !('dias' in datos)) return null;
  const { dias } = datos;
  if (!Array.isArray(dias) || dias.length !== DIAS_ESPERADOS) return null;
  const validos: DiaVisitas[] = [];
  for (const d of dias as unknown[]) {
    if (typeof d !== 'object' || d === null) return null;
    const { dia, total, moviles, escritorio, sinClasificar } = d as Record<string, unknown>;
    if (typeof dia !== 'string' || !FORMATO_DIA.test(dia)) return null;
    const contadores = [total, moviles, escritorio, sinClasificar];
    if (!contadores.every((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0)) return null;
    validos.push({ dia, total: total as number, moviles: moviles as number, escritorio: escritorio as number, sinClasificar: sinClasificar as number });
  }
  return validos;
}
