import {
  calcularPrecioDistribuidor,
  formatoMoneda,
} from "../utils/distribuidorFormato";


function TablasPreciosTokens({
  modalidadesTokens,
  tramos,
  descuentoPct,
}) {

  return (

    <section className="seccion">

      <h2>
        Precios de los exámenes
      </h2>

      <p className="descripcion">
        Estos son los precios por examen. El precio de
        distribuidor es lo que te cuesta a ti; los precios
        sugeridos son para que se los ofrezcas a tu cliente
        (tú eliges a cuánto venderlos).
      </p>


      {/* =============================================
          LO QUE TE COSTARÁ A TI
      ============================================= */}

      <div className="tabla-datos-bloque" style={{ marginTop: 0 }}>

        <h3>
          Tu precio como distribuidor
          {descuentoPct > 0
            ? ` (con ${descuentoPct}% de descuento)`
            : " (sin cupón: sin descuento)"}
        </h3>

        <div className="tabla-datos-contenedor">

          <table className="tabla-datos primera-izquierda">

            <thead>
              <tr>
                <th>Tipo de examen</th>
                <th>Precio unitario</th>
              </tr>
            </thead>

            <tbody>

              {modalidadesTokens.map((modalidad) => (

                <tr key={modalidad.id}>
                  <td>{modalidad.nombre}</td>
                  <td>
                    S/{" "}
                    {formatoMoneda(
                      calcularPrecioDistribuidor(
                        modalidad,
                        descuentoPct
                      )
                    )}
                  </td>
                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>


      {/* =============================================
          PRECIOS SUGERIDOS PARA VENDER AL CLIENTE
      ============================================= */}

      <div className="tabla-datos-bloque">

        <h3>
          Precios sugeridos para que vendas a tu cliente
        </h3>

        <div className="tabla-datos-contenedor">

          <table className="tabla-datos primera-izquierda">

            <thead>
              <tr>
                <th>Tipo de examen</th>
                {tramos.map((tramo) => (
                  <th key={tramo.min}>
                    {tramo.min.toLocaleString()} -{" "}
                    {tramo.max.toLocaleString()}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>

              {modalidadesTokens.map((modalidad) => (

                <tr key={modalidad.id}>

                  <td>{modalidad.nombre}</td>

                  {modalidad.preciosPorTramoB2B.map(
                    (precio, i) => (
                      <td key={i}>
                        S/ {formatoMoneda(precio)}
                      </td>
                    )
                  )}

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        <p className="nota-chica" style={{ textAlign: "left" }}>
          Los rangos son la cantidad de exámenes al mes que
          compra tu cliente.
        </p>

      </div>

    </section>

  );

}

export default TablasPreciosTokens;
