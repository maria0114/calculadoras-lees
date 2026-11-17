import { formatoMoneda } from "../utils/formato";


function SeccionInstalacion({ instalacion }) {

  return (

    <section className="seccion">

      <h2>
        Instalaciones y capacitaciones
      </h2>

      <div className="instalacion-info">

        <div>

          <strong>
            Instalaciones y capacitaciones
            por locales
          </strong>

          <p>
            Pago único obligatorio
          </p>

        </div>

        <strong>
          S/{" "}
          {formatoMoneda(instalacion)}
        </strong>

      </div>

    </section>

  );

}

export default SeccionInstalacion;
