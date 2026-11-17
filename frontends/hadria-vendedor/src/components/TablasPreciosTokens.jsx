import { sol, costoExamen, redondear2 } from "../utils/formato";

// Precios sugeridos de venta por rango y, si se muestra, tu costo y tu ganancia por rango.
function TablasPreciosTokens({ modalidades, tramos, pct, mostrar }) {
  return (
    <section className="seccion">
      <h2>Precios de los exámenes</h2>

      <p className="descripcion">
        Estos son los precios sugeridos para vender a tu cliente según los
        exámenes al mes. Los rangos son la cantidad de exámenes al mes.
      </p>

      <div className="tabla-datos-bloque" style={{ marginTop: 0 }}>
        <div className="tabla-datos-contenedor">
          <table className="tabla-datos primera-izquierda">
            <thead>
              <tr>
                <th>Tipo de examen</th>
                {tramos.map((t) => (
                  <th key={t.min}>{t.min.toLocaleString("en-US")} - {t.max.toLocaleString("en-US")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modalidades.map((m) => (
                <tr key={m.id}>
                  <td>{m.nombre}</td>
                  {m.preciosPorTramoB2B.map((p, i) => <td key={i}>{sol(p)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {mostrar && (
        <div className="tabla-datos-bloque">
          <h3 style={{ margin: "0 0 8px" }}>Tu costo y tu ganancia por examen (cupón {pct}%)</h3>
          <div className="tabla-datos-contenedor">
            <table className="tabla-datos primera-izquierda">
              <thead>
                <tr>
                  <th>Tipo de examen</th>
                  <th>Tu costo</th>
                  {tramos.map((t) => (
                    <th key={t.min}>Ganancia {t.min.toLocaleString("en-US")} - {t.max.toLocaleString("en-US")}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modalidades.map((m) => {
                  const costo = costoExamen(m, pct);
                  return (
                    <tr key={m.id}>
                      <td>{m.nombre}</td>
                      <td>{sol(costo)}</td>
                      {m.preciosPorTramoB2B.map((p, i) => <td key={i}>{sol(redondear2(p - costo))}</td>)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export default TablasPreciosTokens;
