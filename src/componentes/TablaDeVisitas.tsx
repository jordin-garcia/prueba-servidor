import { diaCorto, porcentajeBarra, type DiaVisitas } from '../logica/visitas';
import './TablaDeVisitas.css';

interface Props {
  /** Del más antiguo al más reciente, como llegan de la API. */
  dias: readonly DiaVisitas[];
}

export function TablaDeVisitas({ dias }: Props) {
  const maximo = Math.max(0, ...dias.map((d) => d.total));
  const recientes = [...dias].reverse();
  return (
    <table className="tabla-visitas">
      <thead>
        <tr>
          <th scope="col">Día</th>
          <th scope="col">Visitas</th>
          <th scope="col">Móvil</th>
          <th scope="col">Escritorio</th>
          <th scope="col">Sin clasificar</th>
        </tr>
      </thead>
      <tbody>
        {recientes.map((d) => (
          <tr key={d.dia}>
            <td>{diaCorto(d.dia)}</td>
            <td>
              <div className="tabla-visitas__celda">
                <span className="tabla-visitas__numero">{d.total}</span>
                <span className="tabla-visitas__pista">
                  <span
                    className="tabla-visitas__barra"
                    aria-hidden="true"
                    style={{ width: `${porcentajeBarra(d.total, maximo)}%` }}
                  />
                </span>
              </div>
            </td>
            <td>{d.moviles}</td>
            <td>{d.escritorio}</td>
            <td>{d.sinClasificar}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
