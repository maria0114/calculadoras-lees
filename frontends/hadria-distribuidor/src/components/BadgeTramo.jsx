// =========================================================
// RECUADRO DEL RANGO (TRAMO) DE PRECIO
// -----------------------------------------------------
// Muestra en qué tramo está la cantidad elegida. El color
// NO se define aquí: lo hereda del contenedor, que debe
// tener la clase tramo-0, tramo-1, tramo-2 o tramo-3
// (ver App.css).
//
// Además del color, indica "Tramo 2 de 4" y marca con
// barritas cuántos tramos lleva, para que no dependa solo
// del color.
// =========================================================

function BadgeTramo({
  indice,
  totalTramos,
  etiqueta,
  children,
}) {

  return (

    <div className="badge-tramo">

      <div className="badge-tramo-cabecera">

        <span className="badge-tramo-nivel">
          Tramo {indice + 1} de {totalTramos}
        </span>

        <span
          className="badge-tramo-puntos"
          aria-hidden="true"
        >
          {Array.from({ length: totalTramos }).map(
            (_, i) => (
              <i
                key={i}
                className={i <= indice ? "lleno" : ""}
              />
            )
          )}
        </span>

      </div>

      <strong className="badge-tramo-rango">
        {etiqueta}
      </strong>

      <span className="badge-tramo-precio">
        {children}
      </span>

    </div>

  );

}

export default BadgeTramo;
