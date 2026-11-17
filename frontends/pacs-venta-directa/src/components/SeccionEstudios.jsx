
import {
  calcularPrecioUnitario,
  calcularSubtotalModalidad,
  formatoMoneda,
  obtenerTramoDescuento,
} from "../utils/formato";

import BadgeTramo from "./BadgeTramo";

function SeccionEstudios({
  modalidades,
  tramosDescuento,
  cantidades,
  plan,
  onCambiarCantidad,
  onAlternarModalidad,
  totalEnPlan,
  minimoCumplido,
  estudiosFaltantes,
  obtenerClaseTramo,
}) {
  return (
    <section className="seccion">

      <h2>
        Selecciona tus estudios
      </h2>

      <p className="descripcion">
        Elige las modalidades y cantidades que quieres
        incluir en tu PACS.
      </p>

      {/* =================================
          INDICADOR DEL MÍNIMO
      ================================= */}

      <div className="nota-minimo">
        <span>✓</span>
        Cada modalidad seleccionada inicia desde
        200 estudios al año.
      </div>

      {/* =================================
          LISTA DE MODALIDADES
      ================================= */}

      <div className="lista-modalidades">

        {modalidades.map((modalidad) => {

          const seleccionada =
            plan.includes(modalidad.id);

          const cantidad =
            Number(cantidades[modalidad.id]) || 0;

          const tramoActual =
            obtenerTramoDescuento(
              cantidad,
              tramosDescuento
            );

          const indiceTramo =
            Math.max(
              0,
              tramosDescuento.indexOf(tramoActual)
            );

          const precioUnitario =
            calcularPrecioUnitario(
              cantidad,
              modalidad,
              tramosDescuento
            );

          const subtotal =
            calcularSubtotalModalidad(
              cantidad,
              modalidad,
              tramosDescuento
            );

          const checkboxId =
            `checkbox-${modalidad.id}`;

          const sliderId =
            `slider-${modalidad.id}`;

          const inputId =
            `input-${modalidad.id}`;

          return (

            <div
              className={`tarjeta-modalidad ${
                seleccionada ? "agregada" : ""
              }`}
              key={modalidad.id}
            >

              {/* =========================
                  INFORMACIÓN + CHECKBOX
              ========================= */}

              <div className="modalidad-info">

                <div>

                  <input
                    id={checkboxId}
                    className="checkbox-modalidad"
                    type="checkbox"
                    checked={seleccionada}
                    onChange={() =>
                      onAlternarModalidad(
                        modalidad.id
                      )
                    }
                  />

                  <span className="codigo-modalidad">
                    {modalidad.codigo}
                  </span>

                  <label htmlFor={checkboxId}>
                    <h3>
                      {modalidad.nombre}
                    </h3>
                  </label>

                </div>

                <strong className="precio">

                  S/{" "}
                  {formatoMoneda(
                    seleccionada
                      ? precioUnitario
                      : modalidad.preciosPorTramo[0]
                  )}

                  <span>
                    {" "}
                    / estudio (desde)
                  </span>

                </strong>

              </div>

              {/* =========================
                  CONTROL DE CANTIDAD
                  SOLO SI ESTÁ MARCADA
              ========================= */}

              {seleccionada && (

                <>

                  <div className="control-cantidad">

                    <div className="cantidad-header">

                      <label htmlFor={sliderId}>
                        Estudios al año
                      </label>

                      <strong>
                        {cantidad.toLocaleString()}
                      </strong>

                    </div>

                    {/* SLIDER */}

                    <input
                      id={sliderId}
                      className={`slider ${obtenerClaseTramo(cantidad)}`}
                      type="range"
                      min="200"
                      max="50000"
                      step="10"
                      value={cantidad}
                      onChange={(e) =>
                        onCambiarCantidad(
                          modalidad.id,
                          e.target.value
                        )
                      }
                    />

                    {/* VALORES DEL SLIDER */}

                    <div className="slider-valores">

                      <span>200</span>

                      <span>50,000</span>

                    </div>

                    {/* INPUT MANUAL */}

                    <div className="input-cantidad-contenedor">

                      <label htmlFor={inputId}>
                        O ingresa la cantidad
                      </label>

                      <input
                        id={inputId}
                        className="input-cantidad"
                        type="number"
                        min="0"
                        max="50000"
                        value={cantidad}
                        onChange={(e) =>
                          onCambiarCantidad(
                            modalidad.id,
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* =========================
                        RECUADRO DEL TRAMO
                    ========================= */}

                    <div
                      className={`contenedor-tramo ${obtenerClaseTramo(cantidad)}`}
                    >

                      <BadgeTramo
                        indice={indiceTramo}
                        totalTramos={tramosDescuento.length}
                        etiqueta={tramoActual.etiqueta}
                      >
                        S/{" "}
                        {formatoMoneda(precioUnitario)}
                        {" "}/ estudio
                      </BadgeTramo>

                    </div>

                  </div>

                  {/* =========================
                      SUBTOTAL
                  ========================= */}

                  <div className="subtotal-modalidad">

                    <span>
                      {cantidad.toLocaleString()}
                      {" "}estudios × S/{" "}
                      {formatoMoneda(precioUnitario)}
                    </span>

                    <strong>
                      S/{" "}
                      {formatoMoneda(subtotal)}
                    </strong>

                  </div>

                </>

              )}

            </div>

          );

        })}

      </div>

    </section>
  );
}

export default SeccionEstudios;
