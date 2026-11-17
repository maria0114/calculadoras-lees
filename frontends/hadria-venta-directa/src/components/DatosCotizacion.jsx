// Nombre del cliente + botón para descargar la cotización en PDF.
function DatosCotizacion({ nombreCliente, onCambiarNombre, onDescargar, deshabilitado }) {
  return (
    <section className="seccion">
      <div className="datos-cotizacion" style={{ margin: 0 }}>
        <label htmlFor="nombre-cliente-cotizacion">Nombre del cliente (opcional)</label>

        <input
          id="nombre-cliente-cotizacion"
          className="input-cantidad"
          type="text"
          placeholder="Ej. Clínica San Martín"
          value={nombreCliente}
          onChange={(e) => onCambiarNombre(e.target.value)}
        />

        <button
          type="button"
          className="boton-pdf"
          onClick={onDescargar}
          disabled={deshabilitado}
          style={deshabilitado ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
        >
          Descargar cotización PDF
        </button>
      </div>
    </section>
  );
}

export default DatosCotizacion;
