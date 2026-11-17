import { sol } from "../utils/formato";

function DetalleCompra({ lineas, t, mostrar }) {
  return (
    <section id="detalle-compra" className="detalle-cotizacion">
      <div className="detalle-header">
        <div>
          <span className="detalle-etiqueta">DETALLE</span>
          <h2>Detalle de la venta</h2>
          <p>Lo que se está cotizando a tu cliente, con el desglose mensual de cada servicio.</p>
        </div>
      </div>

      <div className="detalle-card">
        {lineas.length === 0 ? (
          <div className="sin-modalidades">
            <span>+</span>
            <p>Todavía no has elegido ningún servicio.</p>
          </div>
        ) : (
          <div className="tabla-datos-contenedor" style={{ border: "none", borderRadius: 0 }}>
            <table className="tabla-datos primera-izquierda">
              <thead>
                <tr>
                  <th>Servicio</th>
                  <th>Cantidad</th>
                  <th>Precio unitario</th>
                  <th>Total mensual</th>
                  {mostrar && <th>Tu costo mensual</th>}
                  {mostrar && <th>Ganancia mensual</th>}
                  {mostrar && <th>Ganancia anual</th>}
                </tr>
              </thead>
              <tbody>
                {lineas.map((l) => (
                  <tr key={l.id}>
                    <td>{l.concepto}</td>
                    <td>{l.cantidad.toLocaleString("en-US")} {l.unidad}</td>
                    <td>{sol(l.precio)}</td>
                    <td>{sol(l.total)}</td>
                    {mostrar && <td>{sol(l.costo)}</td>}
                    {mostrar && <td>{sol(l.gMes)}</td>}
                    {mostrar && <td>{sol(l.gMes * 12)}</td>}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>Total</td><td></td><td></td>
                  <td>{sol(t.total)}</td>
                  {mostrar && <td>{sol(t.costo)}</td>}
                  {mostrar && <td>{sol(t.gMes)}</td>}
                  {mostrar && <td>{sol(t.gMes * 12)}</td>}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <div className="detalle-total">
        <div>
          <span>Total mensual al cliente</span>
          <small>{sol(t.total * 12)} al año</small>
        </div>
        <strong>{sol(t.total)}</strong>
      </div>
    </section>
  );
}

export default DetalleCompra;
