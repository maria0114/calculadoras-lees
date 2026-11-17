import { formatoMoneda } from "../utils/distribuidorFormato";


function DetalleDistribuidor({
  modo,
  descuentoPct,
  lineasPaquetes,
  lineasTokens,
  totalesPaquetes,
  totalesTokens,
}) {

  const esPaquete = modo === "paquete";

  const t = esPaquete ? totalesPaquetes : totalesTokens;

  const hayLineas = esPaquete
    ? lineasPaquetes.length > 0
    : lineasTokens.length > 0;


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
            Detalle de tu ganancia
          </h2>

          <p>
            {esPaquete
              ? `Ganancia del centro con cada paquete (${descuentoPct}% del precio).`
              : `Precio sugerido, tu precio de venta, precio distribuidor (con ${descuentoPct}% de descuento) y ganancia del centro por examen.`}
          </p>

        </div>

      </div>


      <div className="detalle-card">

        <h3>
          {esPaquete ? "Paquetes que vendes" : "Exámenes que vendes"}
        </h3>

        {!hayLineas ? (

          <div className="sin-modalidades">
            <span>+</span>
            <p>
              {esPaquete
                ? "Todavía no has indicado clientes para ningún paquete."
                : "Todavía no has marcado ningún examen."}
            </p>
          </div>

        ) : (

          <div className="tabla-datos-contenedor" style={{ border: "none", borderRadius: 0 }}>

            {esPaquete ? (

              <table className="tabla-datos primera-izquierda">

                <thead>
                  <tr>
                    <th>Paquete</th>
                    <th>Clientes</th>
                    <th>Precio al cliente (mes)</th>
                    <th>Ganancia por cliente (mes)</th>
                    <th>Ganancia mensual</th>
                    <th>Ganancia anual</th>
                  </tr>
                </thead>

                <tbody>

                  {lineasPaquetes.map(({ paquete, g }) => (

                    <tr key={paquete.id}>
                      <td>{paquete.nombre}</td>
                      <td>{g.clientes.toLocaleString()}</td>
                      <td>S/ {formatoMoneda(paquete.mensual)}</td>
                      <td>S/ {formatoMoneda(g.gananciaPorCliente)}</td>
                      <td>S/ {formatoMoneda(g.gananciaMensual)}</td>
                      <td>S/ {formatoMoneda(g.gananciaAnual)}</td>
                    </tr>

                  ))}

                </tbody>

                <tfoot>
                  <tr>
                    <td>Total</td>
                    <td>{t.clientes.toLocaleString()}</td>
                    <td></td>
                    <td></td>
                    <td>S/ {formatoMoneda(t.gananciaMensual)}</td>
                    <td>S/ {formatoMoneda(t.gananciaAnual)}</td>
                  </tr>
                </tfoot>

              </table>

            ) : (

              <table className="tabla-datos primera-izquierda">

                <thead>
                  <tr>
                    <th>Examen</th>
                    <th>Exámenes al mes</th>
                    <th>Precio sugerido B2B</th>
                    <th>Tu precio de venta</th>
                    <th>Precio distribuidor</th>
                    <th>Ganancia por examen</th>
                    <th>Ganancia mensual</th>
                    <th>Ganancia anual</th>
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
                      <td>S/ {formatoMoneda(linea.gananciaPorExamen)}</td>
                      <td>S/ {formatoMoneda(linea.gananciaMensual)}</td>
                      <td>S/ {formatoMoneda(linea.gananciaAnual)}</td>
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
                    <td></td>
                    <td>S/ {formatoMoneda(t.gananciaMensual)}</td>
                    <td>S/ {formatoMoneda(t.gananciaAnual)}</td>
                  </tr>
                </tfoot>

              </table>

            )}

          </div>

        )}

      </div>


      <div className="detalle-total">

        <div>
          <span>Ganancia anual de tu centro</span>
          <small>
            Ganancia mensual × 12 · descuento aplicado {descuentoPct}%
          </small>
        </div>

        <strong>
          S/ {formatoMoneda(t.gananciaAnual)}
        </strong>

      </div>

    </section>

  );

}

export default DetalleDistribuidor;
