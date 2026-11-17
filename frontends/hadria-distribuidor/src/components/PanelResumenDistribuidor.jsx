import { formatoMoneda } from "../utils/distribuidorFormato";


function Fila({ etiqueta, valor, destacada }) {

  return (

    <div
      className={`resumen-desglose-fila ${
        destacada ? "ganancia" : ""
      }`}
    >
      <span>{etiqueta}</span>
      <strong>{valor}</strong>
    </div>

  );

}


function PanelResumenDistribuidor({
  modo,
  descuentoPct,
  totalesPaquetes,
  totalesTokens,
}) {

  const esPaquete = modo === "paquete";

  const t = esPaquete ? totalesPaquetes : totalesTokens;


  return (

    <aside className="resumen">

      <h2>
        Tu ganancia como distribuidor
      </h2>

      <div className="resultado-principal">

        <span>
          Ganancia anual de tu centro
        </span>

        <strong>
          S/ {formatoMoneda(t.gananciaAnual)}
        </strong>

        <small>
          {esPaquete
            ? "con los clientes que indicaste"
            : "con los exámenes que indicaste"}
        </small>

      </div>


      <div
        className="resumen-desglose"
        style={{ margin: "0 18px 16px" }}
      >

        <Fila
          etiqueta={
            esPaquete
              ? "Descuento / margen aplicado"
              : "Descuento de distribuidor aplicado"
          }
          valor={`${descuentoPct}%`}
        />

        {esPaquete ? (

          <>

            <Fila
              etiqueta="Clientes en tu cartera"
              valor={t.clientes.toLocaleString()}
            />

            <Fila
              etiqueta="Facturación mensual de tu cartera"
              valor={`S/ ${formatoMoneda(t.facturacionMensual)}`}
            />

          </>

        ) : (

          <>

            <Fila
              etiqueta="Exámenes al mes"
              valor={t.examenesMensual.toLocaleString()}
            />

            <Fila
              etiqueta="Facturación mensual a tu cliente"
              valor={`S/ ${formatoMoneda(t.ingresoClienteMensual)}`}
            />

            <Fila
              etiqueta="Lo que pagas a LEES al mes"
              valor={`S/ ${formatoMoneda(t.costoMensual)}`}
            />

          </>

        )}

        <Fila
          etiqueta="Ganancia de tu centro al mes"
          valor={`S/ ${formatoMoneda(t.gananciaMensual)}`}
          destacada
        />

      </div>


      <button
        className="boton-detalles"
        onClick={() => {
          document
            .getElementById("detalle-distribuidor")
            ?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
        }}
      >
        Ver detalle de tu ganancia ↓
      </button>

    </aside>

  );

}

export default PanelResumenDistribuidor;
