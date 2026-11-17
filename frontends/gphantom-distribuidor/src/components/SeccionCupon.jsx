function SeccionCupon({ codigo, onCambiar, estado, cupon, verGanancia, onVerGanancia }) {
  return (
    <section className="card">
      <h2>Panel del distribuidor</h2>
      <p className="desc">
        Escribe tu cupón. Las ganancias se mantienen ocultas; actívalas solo
        cuando no estén a la vista del comprador.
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
          Mostrar ganancias
        </label>
      </div>
      {estado !== "vacio" && (
        <div className={`aviso ${estado === "invalido" ? "mal" : ""}`}>
          {estado === "invalido"
            ? "Código de cupón no válido."
            : verGanancia
              ? `${cupon.tipo}: vendedor ${cupon.vendedor}% + empresa ${cupon.empresa}% sobre el precio sin IGV (margen ${cupon.pct}%).`
              : "Cupón aplicado."}
        </div>
      )}
    </section>
  );
}

export default SeccionCupon;
