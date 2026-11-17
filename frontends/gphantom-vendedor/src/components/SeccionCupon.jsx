function SeccionCupon({ codigo, onCambiar, estado, pct, verGanancia, onVerGanancia }) {
  return (
    <section className="card">
      <h2>Panel del vendedor</h2>
      <p className="desc">
        Escribe el cupón del cliente. Tu ganancia se mantiene oculta; actívala
        solo cuando no esté a la vista del comprador.
      </p>
      <div className="vend">
        <input
          type="text"
          placeholder="Escribe el cupón"
          autoComplete="off"
          value={codigo}
          onChange={(e) => onCambiar(e.target.value)}
          aria-label="Código de cupón"
        />
        <label className="chk">
          <input type="checkbox" checked={verGanancia} onChange={(e) => onVerGanancia(e.target.checked)} />
          Mostrar mi ganancia
        </label>
      </div>
      {estado !== "vacio" && (
        <div className={`aviso ${estado === "invalido" ? "mal" : ""}`}>
          {estado === "valido"
            ? `Cupón aplicado: ganas el ${pct}% del precio sin IGV por unidad.`
            : "Código de cupón no válido."}
        </div>
      )}
    </section>
  );
}

export default SeccionCupon;
