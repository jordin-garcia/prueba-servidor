import { sumarVisita } from '../datos/visitas';
import { diaLocal } from '../logica/dias';
import type { Ruta } from './ruta';

/** POST /api/visitas: cuenta una visita en el día de hoy y devuelve su total. */
export const contarVisita: Ruta = async (_, consultar) =>
  Response.json(await sumarVisita(consultar, diaLocal(new Date())), { headers: { 'cache-control': 'no-store' } });
