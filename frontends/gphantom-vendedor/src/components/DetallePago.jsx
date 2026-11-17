import { usd, precioConIgv } from "../utils/formato";
import { IGV_PCT } from "../data/gphantomData";

function DetallePago({ modelos, cantidades, totales: t, mostrarGanancia, ganancia }) {
  const lineas = modelos
    .filter((m) => (cantidades[m.id] || 0) > 0)
    .map((m) => {
      const q = cantidades[m.id];
      const conIgv = precioConIgv(m) * q;
      return { m, q, sinIgv: m.precio * q, igv: conIgv - m.precio * q, envio: m.envio * q, total: conIgv + m.envio * q };
    });

  if (lineas.length === 0) return null;

  return (
    <section className="card detalle" id="detalle">
      <h2>Detalle del resumen de pago</h2>
      <p className="desc">Esto es lo que se está comprando, con el desglose de cada modelo.</p>

      <div className="tabla-wrap">
        <table>
          <thead>
            <tr>
              <th>Modelo</th><th>Cant.</th><th>Precio unit.<br />(sin IGV)</th>
              <th>Subtotal<br />(sin IGV)</th><th>IGV ({IGV_PCT}%)</th><th>Envío<br />aprox.</th><th>Total<br />a pagar</th>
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
            </tr>
          </tfoot>
        </table>
      </div>

      {mostrarGanancia && (
        <div className="ganancia">
          <span>Mi ganancia (solo para el vendedor)</span>
          <strong>{usd(ganancia)}</strong>
        </div>
      )}
    </section>
  );
}

export default DetallePago;
