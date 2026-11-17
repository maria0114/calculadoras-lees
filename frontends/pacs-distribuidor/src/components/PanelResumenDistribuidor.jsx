import { formatoSoles } from "../utils/distribuidorFormato";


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
  descuentoPct,
  totalesTokens,
}) {

  const t = totalesTokens;


  return (

    <aside className="resumen">

      <h2>
        Resumen
      </h2>

      <div className="resultado-principal">

        <span>
          Total a pagar (lo que le pagas a LEES)
        </span>

        <strong>
          {formatoSoles(t.costoMensual)}
        </strong>

        <small>
          por los exámenes que indicaste 
        </small>

      </div>


      <div
        className="resumen-desglose"
        style={{ margin: "0 18px 16px" }}
      >

        <Fila
          etiqueta="Descuento de distribuidor aplicado"
          valor={`${descuentoPct}%`}
        />

        <Fila
          etiqueta="Exámenes "
          valor={t.examenesMensual.toLocaleString()}
        />

        <Fila
          etiqueta="Lo que pagas a LEES "
          valor={formatoSoles(t.costoMensual)}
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
        Ver detalles de la cotización ↓
      </button>

    </aside>

  );

}

export default PanelResumenDistribuidor;
