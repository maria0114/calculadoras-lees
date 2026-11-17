import { useState } from "react";
import { buscarCodigoDescuento } from "../utils/formato";

function CodigoDescuento({
  codigosDescuento,
  codigoActivo,
  onAplicar,
  onQuitar,
}) {

  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");

  const aplicar = () => {
    const resultado = buscarCodigoDescuento(
      texto,
      codigosDescuento
    );

    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }

    setError("");
    setTexto("");
    onAplicar(resultado.clave);
  };

  // Ya hay un código aplicado
  if (codigoActivo) {
    return (
      <div className="descuento-aplicado">
        <div>
          <strong>✓ {codigoActivo.codigo}</strong>
          <small>{codigoActivo.descripcion}</small>
        </div>

        <button
          type="button"
          className="descuento-quitar"
          onClick={onQuitar}
        >
          Quitar
        </button>
      </div>
    );
  }

  return (
    <div className="codigo-descuento">

      <label htmlFor="codigo-descuento">
        ¿Tienes un código de descuento?
      </label>

      <div className="codigo-descuento-fila">

        <input
          id="codigo-descuento"
          type="text"
          value={texto}
          placeholder="Ingresa tu código"
          onChange={(e) => {
            setTexto(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") aplicar();
          }}
        />

        <button type="button" onClick={aplicar}>
          Aplicar
        </button>

      </div>

      {error && (
        <small className="descuento-error">
          {error}
        </small>
      )}

    </div>
  );
}

export default CodigoDescuento;