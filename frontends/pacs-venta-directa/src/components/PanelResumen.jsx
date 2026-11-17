import { formatoMoneda } from "../utils/formato";
import CodigoDescuento from "./CodigoDescuento";


function PanelResumen({
  totalEnPlan,
  minimoCumplido,
  estudiosFaltantes,
  pagoPorUso,
  pagoObligatorio,
  totalPrimerAnio,
  descuento,
  codigosDescuento,
  codigoActivo,
  onAplicarCodigo,
  onQuitarCodigo,
}) {

  return (

    <aside className="resumen">

      <h2>
        Tu cotización
      </h2>


      {/* ESTUDIOS EN EL PLAN */}

      <div className="resultado-principal">

        <span>
          Estudios en tu plan
        </span>

        <strong>
          {totalEnPlan.toLocaleString()}
        </strong>

        <small>
          estudios 
        </small>

      </div>


      {/* ESTADO DEL MÍNIMO */}

      <div
        className={`estado-minimo ${
          minimoCumplido
            ? "estado-ok"
            : "estado-error"
        }`}
      >

        {minimoCumplido ? (

          <>
            <span>✓</span>

            <p>
              Mínimo de 200 estudios cumplido
            </p>
          </>

        ) : (

          <>
            <span>!</span>

            <p>
              Faltan{" "}
              {estudiosFaltantes.toLocaleString()}
              {" "}
              estudios en tu plan para alcanzar
              el mínimo
            </p>
          </>

        )}

      </div>


      {/* PAGO POR USO */}

      <div className="resumen-bloque">

        <span>
          Pago por uso
        </span>

        <strong>
          S/ {formatoMoneda(pagoPorUso)}
        </strong>

      </div>


      {/* PAGO OBLIGATORIO */}

      <div className="resumen-bloque">

        <span>
          Pago obligatorio
        </span>

        <strong>
          S/ {formatoMoneda(pagoObligatorio)}
        </strong>

        <small>
          Servidor + instalación + almacenamiento
          (si aplica), todo anual
        </small>

      </div>


      {/* CÓDIGO DE DESCUENTO */}

      <CodigoDescuento
        codigosDescuento={codigosDescuento}
        codigoActivo={codigoActivo}
        onAplicar={onAplicarCodigo}
        onQuitar={onQuitarCodigo}
      />

      {codigoActivo && !minimoCumplido && (
        <small className="descuento-aviso">
          El descuento se aplicará cuando tu plan
          alcance el mínimo de 200 estudios.
        </small>
      )}

      {descuento > 0 && (
        <div className="resumen-bloque resumen-descuento">

          <span>
            Descuento ({codigoActivo.codigo})
          </span>

          <strong>
            − S/ {formatoMoneda(descuento)}
          </strong>

        </div>
      )}


      {/* TOTAL */}

      <div className="total">

    
      </div>


      {/* BOTÓN VER DETALLES */}

      <button
        className="boton-detalles"
        onClick={() => {
          document
            .getElementById(
              "detalle-cotizacion"
            )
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

export default PanelResumen;