const SEIS_HORAS_MS = 6 * 60 * 60 * 1000;
const DIA_MS = 24 * 60 * 60 * 1000;

/** El día local (UTC-6, sin horario de verano) de un instante, como 'AAAA-MM-DD'. */
export function diaLocal(instante: Date): string {
  return new Date(instante.getTime() - SEIS_HORAS_MS).toISOString().slice(0, 10);
}

/** `n` días seguidos, del más antiguo al `ultimo` ('AAAA-MM-DD'), que va el último. */
export function diasHasta(ultimo: string, n: number): string[] {
  const fin = Date.parse(`${ultimo}T00:00:00Z`);
  return Array.from({ length: n }, (_, i) => new Date(fin - (n - 1 - i) * DIA_MS).toISOString().slice(0, 10));
}
