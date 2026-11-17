import { sol } from "../utils/formato";

const Fila = ({ etiqueta, valor, destacada }) => (
  <div className={`resumen-desglose-fila ${destacada ? "ganancia" : ""}`}>
    <span>{etiqueta}</span>
    <strong>{valor}</strong>
  </div>
);

function PanelResumen({ modo, t, mostrar }) {
  return (
    <aside className="resumen">
      <h2>Resumen de la venta</h2>

      <div className="resultado-principal">
        <span>Total mensual al cliente</span>
        <strong>{sol(t.total)}</strong>
        <small>{t.items === 0 ? "Agrega servicios para ver el total" : `${sol(t.total * 12)} al año`}</small>
      </div>

      {t.items > 0 && (
        <div className="resumen-desglose" style={{ margin: "0 18px 16px" }}>
          <Fila etiqueta={modo === "tokens" ? "Tipos de examen" : "Paquetes elegidos"} valor={t.items} />
          {mostrar && <Fila etiqueta="Tu costo mensual" valor={sol(t.costo)} />}
          {mostrar && <Fila etiqueta="Tu ganancia al mes" valor={sol(t.gMes)} destacada />}
          {mostrar && <Fila etiqueta="Tu ganancia al año" valor={sol(t.gMes * 12)} destacada />}
        </div>
      )}

      <button className="boton-detalles"
        onClick={() => document.getElementById("detalle-compra")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
        Ver detalle de la venta ↓
      </button>
    </aside>
  );
}

export default PanelResumen;
