import { formatoMoneda } from "../utils/distribuidorFormato";


const textoEstado = {
  pendiente: "Pendiente de pago",
  pagado: "Pagado",
};


function SeccionGenerarCotizacion({
  nombre,
  email,
  onCambiarNombre,
  onCambiarEmail,
  onGenerar,
  cargando,
  error,
  cotizacion,
}) {

  return (

    <section className="seccion">

      <h2>Generar cotización y pagar</h2>

      <p className="descripcion">
        Genera tu cotización con los exámenes y cantidades que
        elegiste. El total es lo que le pagas a LEES. Luego
        puedes pagar ahora con Mercado Pago.
      </p>

      <div className="datos-cotizacion" style={{ marginTop: 0 }}>

        <label htmlFor="cot-nombre">
          Nombre o razón social
        </label>

        <input
          id="cot-nombre"
          className="input-cantidad"
          type="text"
          placeholder="Ej. Clínica San Martín"
          value={nombre}
          onChange={(e) => onCambiarNombre(e.target.value)}
        />

        <label htmlFor="cot-email">
          Correo electrónico
        </label>

        <input
          id="cot-email"
          className="input-cantidad"
          type="email"
          placeholder="correo@empresa.pe"
          value={email}
          onChange={(e) => onCambiarEmail(e.target.value)}
        />

        <button
          type="button"
          className="boton-pdf boton-cotizar"
          onClick={onGenerar}
          disabled={cargando}
        >
          {cargando
            ? "Generando cotización..."
            : "Generar cotización de tokens"}
        </button>

      </div>


      {error && (
        <div className="mensaje-error" role="alert">
          {error}
        </div>
      )}


      {cotizacion && (

        <div className="resultado-cotizacion" role="status">

          <h3>¡Cotización de tokens generada correctamente!</h3>

          <p>
            Código: <strong>{cotizacion.codigo}</strong>
          </p>

          <p>
            Subtotal:{" "}
            <strong>S/ {formatoMoneda(cotizacion.subtotal)}</strong>
          </p>

          <p>
            Descuento:{" "}
            <strong>S/ {formatoMoneda(cotizacion.descuento)}</strong>
          </p>

          <p>
            Total a pagar a LEES:{" "}
            <strong>S/ {formatoMoneda(cotizacion.total)}</strong>
          </p>

          <p>
            Estado:{" "}
            <strong>
              {textoEstado[cotizacion.estado] || cotizacion.estado}
            </strong>
          </p>

          <a
            className="boton-pagar-ahora"
            href={cotizacion.initPoint}
          >
            Pagar ahora con Mercado Pago
          </a>

        </div>

      )}

    </section>

  );

}

export default SeccionGenerarCotizacion;
