import type { Consultar } from '../datos/conexion';
import { existeNota, guardarNota } from '../datos/notas';

const LARGO_MAXIMO = 100;

/** Guarda la nota de `?texto=` y dice si está en la base. */
export async function crearNota(peticion: Request, consultar: Consultar): Promise<Response> {
  const texto = new URL(peticion.url).searchParams.get('texto') ?? '';
  if (!texto || texto.length > LARGO_MAXIMO) return Response.json({ error: 'Texto no válido' }, { status: 400 });
  await guardarNota(consultar, texto);
  return Response.json({ guardada: await existeNota(consultar, texto) }, { status: 201 });
}
