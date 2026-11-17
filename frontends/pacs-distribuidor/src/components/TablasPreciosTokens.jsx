import {
  formatoMoneda,
} from "../utils/distribuidorFormato";


function EncabezadoTramos({ tramos }) {
  return (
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
  );
}


function TablasPreciosTokens({
  modalidadesTokens,
  tramos,
  descuentoPct,
}) {

  const textoCupon =
    descuentoPct > 0
      ? `con ${descuentoPct}% de descuento`
      : "sin cupón: sin descuento";

  return (

    <section className="seccion">

      <h2>
        Precios de los exámenes
      </h2>

      <p className="descripcion">
        Estos son los precios por examen. Los rangos son la
        cantidad de exámenes que compra tu cliente.
      </p>


      {/* 1) PRECIOS QUE SE LE DAN AL CLIENTE */}

      <div className="tabla-datos-bloque" style={{ marginTop: 0 }}>

        <h3>Precios para tu cliente (lista)</h3>

        <div className="tabla-datos-contenedor">
          <table className="tabla-datos primera-izquierda">
            <EncabezadoTramos tramos={tramos} />
            <tbody>
              {modalidadesTokens.map((modalidad) => (
                <tr key={modalidad.id}>
                  <td>{modalidad.nombre}</td>
                  {modalidad.preciosPorTramoB2B.map((precio, i) => (
                    <td key={i}>S/ {formatoMoneda(precio)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>


      {/* 2) PRECIO QUE TE COSTARÁ CON EL CUPÓN */}

      <div className="tabla-datos-bloque">

        <h3>
          Lo que le pagas a LEES por examen ({textoCupon})
        </h3>

        <div className="tabla-datos-contenedor">
          <table className="tabla-datos primera-izquierda">
            <EncabezadoTramos tramos={tramos} />
            <tbody>
              {modalidadesTokens.map((modalidad) => (
                <tr key={modalidad.id}>
                  <td>{modalidad.nombre}</td>
                  {modalidad.preciosPorTramoB2B.map((precio, i) => (
                    <td key={i}>
                      S/{" "}
                      {formatoMoneda(
                        (Math.round(precio * 100) *
                          (100 - descuentoPct)) / 10000
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </section>

  );

}

export default TablasPreciosTokens;
