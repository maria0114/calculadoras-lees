// Cupón del vendedor (hasta 15 %) y opción de ver costo y ganancia.
function PanelVendedor({ codigo, onCambiar, estado, pct, verGanancia, onVerGanancia }) {
  const mensaje =
    estado === "valido"
      ? `Cupón aplicado: ${pct}% de descuento sobre tu precio de compra.`
      : estado === "invalido"
        ? "Código de cupón no válido: no se aplica descuento."
        : "Todavía no ingresas un cupón: no se aplica descuento. Ingresa tu cupón (hasta 15%) para ver tu ganancia.";

  return (
    <section className="seccion">
      <h2>Panel del vendedor</h2>

      <p className="descripcion">
        Escribe tu cupón de descuento (hasta 15%). Tu costo y tu ganancia
        se mantienen ocultos; actívalos solo cuando no estén a la vista del cliente.
      </p>

      <div className="campo-tb" style={{ marginTop: 0 }}>
        <label htmlFor="cupon-vendedor">Código del cupón</label>
        <input
          id="cupon-vendedor"
          className="input-cantidad"
          type="text"
          placeholder="Tu código de cupón"
          autoComplete="off"
          value={codigo}
          onChange={(e) => onCambiar(e.target.value)}
          style={{ width: "100%" }}
        />
      </div>

      <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "14px 0 0", fontSize: 14 }}>
        <input type="checkbox" checked={verGanancia} onChange={(e) => onVerGanancia(e.target.checked)} />
        Mostrar mi costo y ganancia
      </label>

      <div className={`aviso-descuento ${estado === "invalido" ? "invalido" : ""}`} style={{ margin: "14px 0 0" }}>
        <strong>{pct}%</strong>
        <span>{mensaje}</span>
      </div>
    </section>
  );
}

export default PanelVendedor;
