export type Dispositivo = 'movil' | 'escritorio';

export type CuerpoVisita = { valido: true; dispositivo: Dispositivo | null } | { valido: false };

/** Valida el cuerpo del POST: vacío (sin clasificar) o { dispositivo: 'movil' | 'escritorio' }. */
export function validarDispositivo(texto: string): CuerpoVisita {
  if (texto === '') return { valido: true, dispositivo: null };
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return { valido: false };
  }
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) return { valido: false };
  const { dispositivo } = datos as Record<string, unknown>;
  return dispositivo === 'movil' || dispositivo === 'escritorio' ? { valido: true, dispositivo } : { valido: false };
}
