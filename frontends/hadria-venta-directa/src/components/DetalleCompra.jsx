import { formatoMoneda } from "../utils/formato";

function DetalleCompra({ modo, lineasPaquetes, lineasTokens, t, tramos }) {
  const esPaquete = modo === "paquete";
  const hayLineas = esPaquete ? lineasPaquetes.length > 0 : lineasTokens.length > 0;

  return (
    <section id="detalle-compra" className="detalle-cotizacion">
      <div className="detalle-header">
        <div>
          <span className="detalle-etiqueta">DETALLE</span>
          <h2>Detalle de tu compra</h2>
          <p>
            {esPaquete
              ? "Paquetes elegidos, con la instalación de pago único."
              : "Exámenes elegidos con su precio según el tramo, más la instalación de pago único."}
          </p>
        </div>
      </div>

      <div className="detalle-card">
        <h3>{esPaquete ? "Paquetes que compras" : "Exámenes que compras"}</h3>

        {!hayLineas ? (
          <div className="sin-modalidades">
            <span>+</span>
            <p>
              {esPaquete
                ? "Todavía no has elegido ningún paquete."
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
                    <th>Cantidad</th>
                    <th>Precio mensual</th>
                    <th>Importe mensual</th>
                  </tr>
                </thead>
                <tbody>
                  {lineasPaquetes.map(({ paquete, linea }) => (
                    <tr key={paquete.id}>
                      <td>{paquete.nombre}</td>
                      <td>{linea.cantidad.toLocaleString()}</td>
                      <td>S/ {formatoMoneda(paquete.mensual)}</td>
                      <td>S/ {formatoMoneda(linea.importeMensual)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>Instalación (pago único)</td>
                    <td>1</td>
                    <td>S/ {formatoMoneda(t.instalacion)}</td>
                    <td>S/ {formatoMoneda(t.instalacion)}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td>Total mensual</td>
                    <td>{t.unidades.toLocaleString()}</td>
                    <td></td>
                    <td>S/ {formatoMoneda(t.mensual)}</td>
                  </tr>
                </tfoot>
              </table>
            ) : (
              <table className="tabla-datos primera-izquierda">
                <thead>
                  <tr>
                    <th>Examen</th>
                    <th>Exámenes al mes</th>
                    <th>Tramo</th>
                    <th>Precio por examen</th>
                    <th>Importe mensual</th>
                  </tr>
                </thead>
                <tbody>
                  {lineasTokens.map(({ modalidad, linea }) => (
                    <tr key={modalidad.id}>
                      <td>{modalidad.nombre}</td>
                      <td>{linea.cantidad.toLocaleString()}</td>
                      <td>{tramos[linea.indiceTramo].min.toLocaleString()} - {tramos[linea.indiceTramo].max.toLocaleString()}</td>
                      <td>S/ {formatoMoneda(linea.precioExamen)}</td>
                      <td>S/ {formatoMoneda(linea.importeMensual)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>Instalación (pago único)</td>
                    <td>1</td>
                    <td></td>
                    <td>S/ {formatoMoneda(t.instalacion)}</td>
                    <td>S/ {formatoMoneda(t.instalacion)}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td>Total mensual</td>
                    <td>{t.unidades.toLocaleString()}</td>
                    <td></td>
                    <td></td>
                    <td>S/ {formatoMoneda(t.mensual)}</td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>
        )}
      </div>

      <div className="detalle-total">
        <div>
          <span>Total a pagar (primer pago)</span>
          <small>Total mensual + instalación de pago único</small>
        </div>
        <strong>S/ {formatoMoneda(t.primerPago)}</strong>
      </div>
    </section>
  );
}

export default DetalleCompra;
