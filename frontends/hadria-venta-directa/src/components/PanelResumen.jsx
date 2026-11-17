import { formatoMoneda } from "../utils/formato";

function Fila({ etiqueta, valor, destacada }) {
  return (
    <div className={`resumen-desglose-fila ${destacada ? "ganancia" : ""}`}>
      <span>{etiqueta}</span>
      <strong>{valor}</strong>
    </div>
  );
}

function PanelResumen({ modo, t }) {
  const esPaquete = modo === "paquete";

  return (
    <aside className="resumen">
      <h2>Resumen de tu compra</h2>

      <div className="resultado-principal">
        <span>Total a pagar (primer pago)</span>
        <strong>S/ {formatoMoneda(t.primerPago)}</strong>
        <small>incluye la instalación de pago único</small>
      </div>

      <div className="resumen-desglose" style={{ margin: "0 18px 16px" }}>
        {esPaquete ? (
          <Fila etiqueta="Paquetes" valor={t.unidades.toLocaleString()} />
        ) : (
          <Fila etiqueta="Exámenes al mes" valor={t.unidades.toLocaleString()} />
        )}

        <Fila etiqueta="Total mensual" valor={`S/ ${formatoMoneda(t.mensual)}`} />
        <Fila etiqueta="Instalación (pago único)" valor={`S/ ${formatoMoneda(t.instalacion)}`} />
        <Fila
          etiqueta="Desde el 2.º mes pagas"
          valor={`S/ ${formatoMoneda(t.mensual)}`}
          destacada
        />
      </div>

      <button
        className="boton-detalles"
        onClick={() => {
          document.getElementById("detalle-compra")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      >
        Ver detalle de tu compra ↓
      </button>
    </aside>
  );
}

export default PanelResumen;
