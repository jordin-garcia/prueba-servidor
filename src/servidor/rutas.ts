import { contarVisita } from './contarVisita';
import { leerVisitas } from './leerVisitas';
import type { Ruta } from './ruta';

/** Las rutas de la API, por método y dirección: `'GET /api/visitas'`. */
export const RUTAS: Record<string, Ruta> = {
  'POST /api/visitas': contarVisita,
  'GET /api/visitas': leerVisitas,
};
