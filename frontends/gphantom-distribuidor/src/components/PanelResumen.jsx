import { usd } from "../utils/formato";
import { IGV_PCT } from "../data/gphantomData";

const Fila = ({ a, b }) => (
  <div className="fila"><span>{a}</span><strong>{b}</strong></div>
);

function PanelResumen({ totales: t }) {
  return (
    <aside>
      <section className="card">
        <h2>Resumen de pago</h2>
        {t.unidades === 0 ? (
          <div className="vacio">Agrega modelos para ver el total a pagar.</div>
        ) : (
          <>
            <Fila a="Unidades" b={t.unidades} />
            <Fila a="Subtotal (sin IGV)" b={usd(t.subtotal)} />
            <Fila a={`IGV (${IGV_PCT}%)`} b={usd(t.conIgv - t.subtotal)} />
            <Fila a="Total con IGV" b={usd(t.conIgv)} />
            <Fila a="Envío aproximado" b={usd(t.envio)} />
            <div className="total-pagar">
              <small>Total a pagar</small>
              <strong>{usd(t.conIgv + t.envio)}</strong>
            </div>
            <p className="nota">El envío se calcula por unidad y es aproximado.</p>
          </>
        )}
      </section>
    </aside>
  );
}

export default PanelResumen;
