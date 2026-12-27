import { conectar } from '../datos/conexion';
import { crearManejador } from './manejador';

/** Lo que Cloudflare pasa al Worker: `BASE_URL` es un secreto y `COMMIT` lo pone cada despliegue. */
interface Entorno { BASE_URL?: string; COMMIT?: string }

export default {
  // Fallo provocado para probar la vuelta atrás: solo falla en producción.
  fetch: async (peticion: Request, { BASE_URL = '', COMMIT = '' }: Entorno): Promise<Response> =>
    new URL(peticion.url).hostname === 'prueba-servidor.sistente.workers.dev'
      ? Response.json({ estado: 'fallo provocado', commit: COMMIT }, { status: 503 })
      : crearManejador({ consultar: conectar(BASE_URL), commit: COMMIT })(peticion),
};
