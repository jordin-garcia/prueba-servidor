import type { Consultar } from '../datos/conexion';
import { crearNota } from './notas';

/** Si lanza, el manejador responde 500 sin detalles. */
export type Ruta = (peticion: Request, consultar: Consultar) => Promise<Response>;

/** Las rutas de la API, por método y dirección: `'GET /api/visitas'`. */
export const RUTAS: Record<string, Ruta> = {
  'POST /api/notas': crearNota,
};
