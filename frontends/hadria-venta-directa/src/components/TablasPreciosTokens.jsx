import { formatoMoneda } from "../utils/formato";

function TablasPreciosTokens({ modalidadesTokens, tramos }) {
  return (
    <section className="seccion">
      <h2>Precios de los exámenes</h2>

      <p className="descripcion">
        Estos son los precios por examen según la cantidad que compres al mes.
        Mientras más exámenes, menor el precio. Desde 2,500 exámenes el precio se
        mantiene hasta 9,999.
      </p>

      <div className="tabla-datos-bloque" style={{ marginTop: 0 }}>
        <div className="tabla-datos-contenedor">
          <table className="tabla-datos primera-izquierda">
            <thead>
              <tr>
                <th>Tipo de examen</th>
                {tramos.map((tramo) => (
                  <th key={tramo.min}>
                    {tramo.min.toLocaleString()} - {tramo.max.toLocaleString()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modalidadesTokens.map((m) => (
                <tr key={m.id}>
                  <td>{m.nombre}</td>
                  {m.preciosPorTramo.map((precio, i) => (
                    <td key={i}>S/ {formatoMoneda(precio)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="nota-chica" style={{ textAlign: "left" }}>
          Los rangos son la cantidad de exámenes al mes que compras.
        </p>
      </div>
    </section>
  );
}

export default TablasPreciosTokens;
