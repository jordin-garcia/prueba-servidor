import { leerVisitas as leerTotales } from '../datos/visitas';
import { diaLocal, diasHasta } from '../logica/dias';
import type { Ruta } from './ruta';

const DIAS = 30;

/** GET /api/visitas: los últimos 30 días, hasta hoy, con 0 en los que no tienen visitas. */
export const leerVisitas: Ruta = async (_, consultar) => {
  const dias = diasHasta(diaLocal(new Date()), DIAS);
  const [desde, hasta] = [dias[0], dias[DIAS - 1]];
  if (!desde || !hasta) throw new Error('Sin días');
  const filas = new Map((await leerTotales(consultar, desde, hasta)).map(v => [v.dia, v]));
  const desglose = dias.map((dia) => {
    const { total, moviles, escritorio } = filas.get(dia) ?? { total: 0, moviles: 0, escritorio: 0 };
    return { dia, total, moviles, escritorio, sinClasificar: total - moviles - escritorio };
  });
  return Response.json({ dias: desglose }, { headers: { 'cache-control': 'no-store' } });
};
