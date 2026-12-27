import { useCallback, useEffect, useRef, useState } from 'react';
import { TablaDeVisitas } from './componentes/TablaDeVisitas';
import { sumarVisitas, textoVisitas, validarDias, type DiaVisitas } from './logica/visitas';

const NOMBRE = 'prueba-servidor';
const ANCHO_MOVIL = 720;

async function leerVisitas(): Promise<DiaVisitas[] | null> {
  try {
    const respuesta = await fetch('/api/visitas');
    if (!respuesta.ok) return null;
    return validarDias(await respuesta.json());
  } catch {
    return null;
  }
}

async function contarVisita(): Promise<boolean> {
  try {
    const dispositivo = window.innerWidth < ANCHO_MOVIL ? 'movil' : 'escritorio';
    const respuesta = await fetch('/api/visitas', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ dispositivo }),
    });
    return respuesta.ok;
  } catch {
    return false;
  }
}

export function App() {
  const [dias, setDias] = useState<DiaVisitas[] | null>(null);
  const [leyendo, setLeyendo] = useState(true);
  const [fallaLectura, setFallaLectura] = useState(false);
  const [fallaConteo, setFallaConteo] = useState(false);
  const iniciado = useRef(false);

  const leer = useCallback(async () => {
    setLeyendo(true);
    setFallaLectura(false);
    const resultado = await leerVisitas();
    setDias(resultado);
    setFallaLectura(resultado === null);
    setLeyendo(false);
  }, []);

  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;
    void contarVisita().then((bien) => {
      setFallaConteo(!bien);
      return leer();
    });
  }, [leer]);

  const hoy = dias ? (dias[dias.length - 1]?.total ?? 0) : 0;

  return (
    <main>
      <h1>{NOMBRE}</h1>
      {leyendo && <p>Leyendo las visitas…</p>}
      {!leyendo && fallaConteo && <p>Esta visita no se pudo contar.</p>}
      {!leyendo && fallaLectura && (
        <>
          <p>No se pudieron leer las visitas.</p>
          <button type="button" onClick={() => void leer()}>
            Reintentar
          </button>
        </>
      )}
      {!leyendo && dias && (
        <>
          <p>Hoy: {textoVisitas(hoy)}</p>
          <p>Últimos 30 días: {textoVisitas(sumarVisitas(dias))}</p>
          <TablaDeVisitas dias={dias} />
          <p>Los días se cuentan en hora local (UTC-6).</p>
        </>
      )}
    </main>
  );
}
