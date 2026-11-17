import { formatoMoneda } from "../utils/formato";


function SeccionServidor({ servidor }) {

  const anual = servidor.mensual * 12;


  return (

    <section className="seccion servidor-seccion">

      <h2>
        Servidor
      </h2>

      <div className="instalacion-info">

        <div>

          <strong>
            {servidor.nombre}
          </strong>

          <p>
            {servidor.descripcion}
          </p>

        </div>

        <strong>
          S/{" "}
          {formatoMoneda(servidor.mensual)}
          {" "}
          / mes
        </strong>

      </div>

    </section>

  );

}

export default SeccionServidor;