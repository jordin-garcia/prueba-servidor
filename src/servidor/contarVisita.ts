import { sumarVisita } from '../datos/visitas';
import { diaLocal } from '../logica/dias';
import { validarDispositivo } from '../logica/dispositivo';
import type { Ruta } from './ruta';

/** POST /api/visitas: cuenta una visita en el día de hoy, con su dispositivo si lo trae, y devuelve su total. */
export const contarVisita: Ruta = async (peticion, consultar) => {
  const cuerpo = validarDispositivo(await peticion.text());
  if (!cuerpo.valido) return Response.json({ error: 'Cuerpo no válido' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  return Response.json(await sumarVisita(consultar, diaLocal(new Date()), cuerpo.dispositivo), { headers: { 'cache-control': 'no-store' } });
};
