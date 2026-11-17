import {
  calcularLineaToken,
  formatoMoneda,
} from "../utils/distribuidorFormato";


function SeccionCarteraTokens({
  modalidadesTokens,
  tramos,
  niveles,
  volumen,
  onCambiarVolumen,
  descuentoPct,
}) {

  // Ganancia ANUAL del centro por cada cliente, para cada tipo
  // de examen, con el volumen mensual que se indicó.
  const porExamen = modalidadesTokens.map((modalidad) => ({
    modalidad,
    linea: calcularLineaToken(
      modalidad,
      volumen,
      tramos,
      descuentoPct
    ),
  }));


  return (

    <section className="seccion">

      <h2>
        El poder del ingreso recurrente (tokens)
      </h2>

      <p className="descripcion">
        Con tokens también construyes un ingreso que se
        repite cada mes. Indica cuántos exámenes al mes hace
        cada cliente y mira cómo crece la ganancia anual de
        tu centro según el tamaño de tu cartera (calculada con
        los precios sugeridos de venta).
      </p>


      <div className="campo-tb">

        <label htmlFor="volumen-cartera">
          Exámenes al mes por cliente (de cada tipo)
        </label>

        <input
          id="volumen-cartera"
          className="input-cantidad"
          type="number"
          min="0"
          max="5000"
          value={volumen}
          onChange={(e) => onCambiarVolumen(e.target.value)}
          style={{ width: "100%" }}
        />

      </div>


      <div className="tabla-datos-bloque">

        <h3>Ganancia recurrente ANUAL de tu centro</h3>

        <div className="tabla-datos-contenedor">

          <table className="tabla-datos">

            <thead>
              <tr>
                <th>Clientes en tu cartera</th>
                {porExamen.map(({ modalidad }) => (
                  <th key={modalidad.id}>
                    {modalidad.codigo}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>

              {niveles.map((nivel) => (

                <tr key={nivel}>

                  <td>{nivel}</td>

                  {porExamen.map(({ modalidad, linea }) => (
                    <td key={modalidad.id}>
                      S/ {formatoMoneda(linea.gananciaAnual * nivel)}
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

export default SeccionCarteraTokens;
