// Alterna entre vender "paquete" y vender por "tokens".

function SelectorModoCompra({ modo, onCambiarModo }) {

  return (

    <div className="hadria-tabs">

      <button
        className={`hadria-tab ${
          modo === "paquete" ? "activo" : ""
        }`}
        onClick={() => onCambiarModo("paquete")}
      >
        Venta de paquetes
      </button>

      <button
        className={`hadria-tab ${
          modo === "tokens" ? "activo" : ""
        }`}
        onClick={() => onCambiarModo("tokens")}
      >
        Venta por tokens (exámenes sueltos)
      </button>

    </div>

  );

}

export default SelectorModoCompra;
