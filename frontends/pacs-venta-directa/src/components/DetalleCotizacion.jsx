import {
  calcularPrecioUnitario,
  calcularSubtotalModalidad,
  formatoMoneda,
} from "../utils/formato";


function DetalleCotizacion({
  modalidades,
  tramosDescuento,
  cantidades,
  plan,
  servidor,
  incluyeAlmacenamiento,
  tiposAlmacenamiento,
  tipoAlmacenamientoSeleccionado,
  instalacion,
  pagoObligatorio,
  descuento,
  codigoActivo,
  totalPrimerAnio,
}) {

  const costoServidorAnual =
    servidor.mensual * 12;

  const planAlmacenamiento =
    incluyeAlmacenamiento
      ? tiposAlmacenamiento[
          tipoAlmacenamientoSeleccionado
        ]
      : null;

  const costoAlmacenamientoAnual =
    planAlmacenamiento
      ? planAlmacenamiento.mensual * 12
      : 0;


  return (

    <section
      id="detalle-cotizacion"
      className="detalle-cotizacion"
    >

      {/* HEADER */}

      <div className="detalle-header">

        <div>

          <span className="detalle-etiqueta">
            DETALLE
          </span>

          <h2>
            Detalle de tu cotización
          </h2>

          <p>
            Revisa las modalidades seleccionadas
            y el detalle de los costos.
          </p>

        </div>

      </div>


      {/* =================================
          MODALIDADES SELECCIONADAS
      ================================= */}

      <div className="detalle-card">

        <h3>
          Modalidades seleccionadas
        </h3>

        {plan.length === 0 ? (

          <div className="sin-modalidades">

            <span>
              +
            </span>

            <p>
              Todavía no has marcado ninguna
              modalidad.
            </p>

          </div>

        ) : (

          <div className="detalle-modalidades">

            {modalidades
              .filter((modalidad) =>
                plan.includes(modalidad.id)
              )
              .map((modalidad) => {

                const cantidad =
                  Number(
                    cantidades[modalidad.id]
                  ) || 0;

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

                return (

                  <div
                    className="detalle-modalidad"
                    key={modalidad.id}
                  >

                    <div className="detalle-modalidad-nombre">

                      <span>
                        {modalidad.codigo}
                      </span>

                      <div>

                        <strong>
                          {modalidad.nombre}
                        </strong>

                        <small>
                          {cantidad.toLocaleString()}
                          {" "}
                          estudios × S/
                          {" "}
                          {formatoMoneda(
                            precioUnitario
                          )}
                        </small>

                      </div>

                    </div>

                    <strong>
                      S/ {formatoMoneda(
                        subtotal
                      )}
                    </strong>

                  </div>

                );

              })}

          </div>

        )}

      </div>


      {/* =================================
          PAGOS OBLIGATORIOS (anual)
      ================================= */}

      <div className="detalle-card">

        <h3>
          Pagos obligatorios
        </h3>

        {/* SERVIDOR */}

        <div className="detalle-costo">

          <div>

            <strong>
              {servidor.nombre}
            </strong>

            <small>
              S/{" "}
              {formatoMoneda(servidor.mensual)}
              {" "}
              al mes × 12 meses
            </small>

          </div>

          <strong>
            S/{" "}
            {formatoMoneda(costoServidorAnual)}
          </strong>

        </div>

        {/* ALMACENAMIENTO (solo si aplica) */}

        {planAlmacenamiento && (

          <div className="detalle-costo">

            <div>

              <strong>
                {planAlmacenamiento.nombre}
              </strong>

              <small>
                S/{" "}
                {formatoMoneda(
                  planAlmacenamiento.mensual
                )}
                {" "}
                al mes × 12 meses
              </small>

            </div>

            <strong>
              S/{" "}
              {formatoMoneda(
                costoAlmacenamientoAnual
              )}
            </strong>

          </div>

        )}

        {/* INSTALACIÓN */}

        <div className="detalle-costo">

          <div>

            <strong>
              Instalación y capacitación
            </strong>

            <small>
              Pago único
            </small>

          </div>

          <strong>
            S/{" "}
            {formatoMoneda(instalacion)}
          </strong>

        </div>

        {/* TOTAL OBLIGATORIO */}

        <div className="detalle-obligatorio">

          <span>
            Total pago obligatorio
          </span>

          <strong>
            S/{" "}
            {formatoMoneda(pagoObligatorio)}
          </strong>

        </div>

      </div>


      {/* =================================
          DESCUENTO
      ================================= */}

      {descuento > 0 && (

        <div className="detalle-card">

          <div className="detalle-costo">

            <div>

              <strong>
                Descuento
              </strong>

              <small>
                Código {codigoActivo.codigo}
                {" · "}
                {codigoActivo.descripcion}
              </small>

            </div>

            <strong>
              − S/{" "}
              {formatoMoneda(descuento)}
            </strong>

          </div>

        </div>

      )}


      {/* =================================
          TOTAL FINAL
      ================================= */}

      <div className="detalle-total">

        <div>

         

      

        </div>

   

      </div>

    </section>

  );

}

export default DetalleCotizacion;