import { formatoMoneda, formatoSoles } from "../utils/distribuidorFormato";


function DetalleDistribuidor({
  descuentoPct,
  lineasTokens,
  totalesTokens,
}) {

  const t = totalesTokens;


  return (

    <section
      id="detalle-distribuidor"
      className="detalle-cotizacion"
    >

      <div className="detalle-header">

        <div>

          <span className="detalle-etiqueta">
            DETALLE
          </span>

          <h2>
            Detalle de la cotización
          </h2>

          <p>
            {`Precio sugerido, tu precio de venta, precio distribuidor (con ${descuentoPct}% de descuento) y lo que pagas a LEES.`}
          </p>

        </div>

      </div>


      <div className="detalle-card">

        <h3>Exámenes que vendes</h3>

        {lineasTokens.length === 0 ? (

          <div className="sin-modalidades">
            <span>+</span>
            <p>Todavía no has marcado ningún examen.</p>
          </div>

        ) : (

          <div className="tabla-datos-contenedor" style={{ border: "none", borderRadius: 0 }}>

            <table className="tabla-datos primera-izquierda">

              <thead>
                <tr>
                  <th>Examen</th>
                  <th>Exámenes</th>
                  <th>Precio sugerido</th>
                  <th>Tu precio de venta</th>
                  <th>Precio distribuidor (pagas a LEES)</th>
                  <th>Pagas a LEES </th>
                  <th>Ganancia </th>
                </tr>
              </thead>

              <tbody>

                {lineasTokens.map(({ modalidad, linea }) => (

                  <tr key={modalidad.id}>
                    <td>{modalidad.nombre}</td>
                    <td>{linea.cantidad.toLocaleString()}</td>
                    <td>S/ {formatoMoneda(linea.precioSugerido)}</td>
                    <td>S/ {formatoMoneda(linea.precioVenta)}</td>
                    <td>S/ {formatoMoneda(linea.precioDistribuidor)}</td>
                    <td>{formatoSoles(linea.costoMensual)}</td>
                    <td>{formatoSoles(linea.gananciaMensual)}</td>
                  </tr>

                ))}

              </tbody>

              <tfoot>
                <tr>
                  <td>Total</td>
                  <td>{t.examenesMensual.toLocaleString()}</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td>{formatoSoles(t.costoMensual)}</td>
                  <td>{formatoSoles(t.gananciaMensual)}</td>
                </tr>
              </tfoot>

            </table>

          </div>

        )}

      </div>


      <div className="detalle-total">

        <div>
          <span>Total a pagar (lo que le pagas a LEES)</span>
          <small>
            Exámenes × precio distribuidor · descuento aplicado {descuentoPct}%
          </small>
        </div>

        <strong>
          {formatoSoles(t.costoMensual)}
        </strong>

      </div>

    </section>

  );

}

export default DetalleDistribuidor;
