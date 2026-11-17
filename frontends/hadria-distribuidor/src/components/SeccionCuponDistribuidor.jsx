// =========================================================
// CUPÓN DE DISTRIBUIDOR
// -----------------------------------------------------
// El porcentaje de descuento (tokens) y de margen (paquetes)
// lo define el cupón que ingrese el distribuidor. Todo lo
// demás de la calculadora se recalcula con ese porcentaje.
// =========================================================

function SeccionCuponDistribuidor({
  codigoCupon,
  onCambiarCodigoCupon,
  estadoCupon,
  descuentoPct,
  descuentoBasePct,
}) {

  // Qué pasa cuando no hay cupón válido
  const sinCupon =
    descuentoBasePct > 0
      ? `se usa el descuento estándar de ${descuentoBasePct}%`
      : "no se aplica descuento de distribuidor";

  let mensaje = "";

  if (estadoCupon === "valido") {
    mensaje =
      `Cupón aplicado: ${descuentoPct}% de descuento ` +
      "como distribuidor.";
  } else if (estadoCupon === "invalido") {
    mensaje = `Código de cupón no válido: ${sinCupon}.`;
  } else {
    mensaje =
      `Todavía no ingresas un cupón: ${sinCupon}. ` +
      "Ingresa tu cupón para ver tu ganancia.";
  }


  return (

    <section className="seccion">

      <h2>
        Cupón de distribuidor
      </h2>

      <p className="descripcion">
        Ingresa tu cupón para aplicar tu porcentaje de
        distribuidor. Todos los precios y ganancias se
        recalculan con ese porcentaje.
      </p>

      <div className="campo-tb" style={{ marginTop: 0 }}>

        <label htmlFor="codigo-cupon-distribuidor">
          Código del cupón
        </label>

        <input
          id="codigo-cupon-distribuidor"
          className="input-cantidad"
          type="text"
          placeholder="Tu código de cupón"
          autoComplete="off"
          value={codigoCupon}
          onChange={(e) => onCambiarCodigoCupon(e.target.value)}
          style={{ width: "100%" }}
        />

      </div>

      <div
        className={`aviso-descuento ${
          estadoCupon === "invalido" ? "invalido" : ""
        }`}
        style={{ margin: "14px 0 0" }}
      >

        <strong>{descuentoPct}%</strong>

        <span>{mensaje}</span>

      </div>

    </section>

  );

}

export default SeccionCuponDistribuidor;
