import { leerVisitas as leerTotales } from '../datos/visitas';
import { diaLocal, diasHasta } from '../logica/dias';
import type { Ruta } from './ruta';

const DIAS = 30;

/** GET /api/visitas: los últimos 30 días, hasta hoy, con 0 en los que no tienen visitas. */
export const leerVisitas: Ruta = async (_, consultar) => {
  const dias = diasHasta(diaLocal(new Date()), DIAS);
  const [desde, hasta] = [dias[0], dias[DIAS - 1]];
  if (!desde || !hasta) throw new Error('Sin días');
  const totales = new Map((await leerTotales(consultar, desde, hasta)).map(v => [v.dia, v.total]));
  return Response.json({ dias: dias.map(dia => ({ dia, total: totales.get(dia) ?? 0 })) }, { headers: { 'cache-control': 'no-store' } });
};
