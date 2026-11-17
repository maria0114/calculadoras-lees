import { formatoMoneda } from "../utils/formato";


function SeccionAlmacenamiento({
  tiposAlmacenamiento,
  incluyeAlmacenamiento,
  onCambiarIncluyeAlmacenamiento,
  tipoAlmacenamientoSeleccionado,
  onSeleccionarTipoAlmacenamiento,
}) {

  const opciones = Object.values(tiposAlmacenamiento);


  return (

    <section className="seccion">

      <h2>
        Almacenamiento de imágenes
      </h2>

      <p className="descripcion">
        Por defecto, las imágenes se eliminan a
        los <strong>3 meses</strong>. Si quieres
        conservarlas por más tiempo, elige uno
        de estos planes.
      </p>


      <label className="checkbox-servidor">

        <input
          type="checkbox"
          checked={incluyeAlmacenamiento}
          onChange={(e) =>
            onCambiarIncluyeAlmacenamiento(
              e.target.checked
            )
          }
        />

        <span className="servidor-texto">

          <strong>
            Añadir almacenamiento adicional
          </strong>

          <small>
            Cobro mensual, elige un plan abajo
          </small>

        </span>

      </label>


      {incluyeAlmacenamiento && (

        <div className="grupo-servidores campo-tb">

          {opciones.map((plan) => {

            const activo =
              tipoAlmacenamientoSeleccionado ===
              plan.id;

            const radioId =
              `almacenamiento-${plan.id}`;


            return (

              <label
                key={plan.id}
                htmlFor={radioId}
                className={`checkbox-servidor opcion-servidor ${
                  activo
                    ? "activa"
                    : ""
                }`}
              >

                <input
                  id={radioId}
                  type="radio"
                  name="tipo-almacenamiento"
                  checked={activo}
                  onChange={() =>
                    onSeleccionarTipoAlmacenamiento(
                      plan.id
                    )
                  }
                />

                <span className="servidor-texto">

                  <strong>
                    {plan.nombre}
                  </strong>

                  <small>
                    Capacidad: {plan.capacidad}
                  </small>

                  <small>
                    S/{" "}
                    {formatoMoneda(plan.mensual)}
                    {" "}
                    al mes
                  </small>

                </span>

              </label>

            );

          })}

        </div>

      )}

    </section>

  );

}

export default SeccionAlmacenamiento;
