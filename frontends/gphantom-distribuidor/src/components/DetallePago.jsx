import { usd, precioConIgv, gananciaVendedor, gananciaEmpresa } from "../utils/formato";
import { IGV_PCT } from "../data/gphantomData";

function DetallePago({ modelos, cantidades, totales: t, cupon, mostrarGanancia }) {
  const lineas = modelos
    .filter((m) => (cantidades[m.id] || 0) > 0)
    .map((m) => {
      const q = cantidades[m.id];
      const conIgv = precioConIgv(m) * q;
      return {
        m, q,
        sinIgv: m.precio * q,
        igv: conIgv - m.precio * q,
        envio: m.envio * q,
        total: conIgv + m.envio * q,
        gV: mostrarGanancia ? gananciaVendedor(m, cupon) * q : 0,
        gE: mostrarGanancia ? gananciaEmpresa(m, cupon) * q : 0,
      };
    });

  if (lineas.length === 0) return null;

  return (
    <section className="card detalle" id="detalle">
      <h2>Detalle del resumen de pago</h2>
      <p className="desc">Esto es lo que se está comprando, con el desglose de cada modelo.</p>

      <div className="tabla-wrap">
        <table className="tabla-detalle">
          <thead>
            <tr>
              <th>Modelo</th><th>Cant.</th><th>Precio unit.<br />(sin IGV)</th>
              <th>Subtotal<br />(sin IGV)</th><th>IGV ({IGV_PCT}%)</th><th>Envío<br />aprox.</th><th>Total<br />a pagar</th>
              {mostrarGanancia && <th>Ganancia<br />vendedor</th>}
              {mostrarGanancia && <th>Ganancia<br />empresa</th>}
            </tr>
          </thead>
          <tbody>
            {lineas.map((l) => (
              <tr key={l.m.id}>
                <td className="mod">{l.m.nombre}</td>
                <td data-label="Cantidad">{l.q}</td>
                <td data-label="Precio unit. (sin IGV)">{usd(l.m.precio)}</td>
                <td data-label="Subtotal (sin IGV)">{usd(l.sinIgv)}</td>
                <td data-label={`IGV (${IGV_PCT}%)`}>{usd(l.igv)}</td>
                <td data-label="Envío aprox.">{usd(l.envio)}</td>
                <td data-label="Total a pagar" className="fin">{usd(l.total)}</td>
                {mostrarGanancia && <td data-label="Ganancia vendedor" className="gan">{usd(l.gV)}</td>}
                {mostrarGanancia && <td data-label="Ganancia empresa" className="gan">{usd(l.gE)}</td>}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="mod">Total</td>
              <td data-label="Unidades">{t.unidades}</td>
              <td></td>
              <td data-label="Subtotal (sin IGV)">{usd(t.subtotal)}</td>
              <td data-label={`IGV (${IGV_PCT}%)`}>{usd(t.conIgv - t.subtotal)}</td>
              <td data-label="Envío aprox.">{usd(t.envio)}</td>
              <td data-label="Total a pagar" className="fin">{usd(t.conIgv + t.envio)}</td>
              {mostrarGanancia && <td data-label="Ganancia vendedor" className="gan">{usd(t.gVendedor)}</td>}
              {mostrarGanancia && <td data-label="Ganancia empresa" className="gan">{usd(t.gEmpresa)}</td>}
            </tr>
          </tfoot>
        </table>
      </div>

      {mostrarGanancia && (
        <div className="ganancias">
          <div className="g"><span>Ganancia del vendedor</span><strong>{usd(t.gVendedor)}</strong></div>
          <div className="g"><span>Ganancia de la empresa</span><strong>{usd(t.gEmpresa)}</strong></div>
          <div className="g t"><span>Ganancia total (margen {cupon.pct}%)</span><strong>{usd(t.gVendedor + t.gEmpresa)}</strong></div>
        </div>
      )}
    </section>
  );
}

export default DetallePago;
