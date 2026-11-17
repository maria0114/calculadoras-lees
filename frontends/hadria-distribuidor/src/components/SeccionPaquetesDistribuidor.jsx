import { formatoMoneda } from "../utils/distribuidorFormato";

// Paquetes de suscripción: se elige un paquete y su periodo de pago.
function SeccionPaquetesDistribuidor({
  paquetes,
  elegido,
  onElegir,
  errorCupon,
}) {

  return (

    <section className="seccion">

      <h2>
        Paquetes de suscripción multiespecialidad
      </h2>

      <p className="descripcion">
        Diseñados para clínicas e institutos de diagnóstico
        integral que requieren múltiples accesos y
        procesamiento continuo de imágenes. Selecciona el
        paquete y el periodo de pago.
      </p>

      <div className="lista-modalidades">

        {paquetes.map((paquete) => {

          const codigo = paquete.nombre
            .replace("Paquete ", "")
            .slice(0, 3)
            .toUpperCase();

          const esElegido = elegido?.id === paquete.id;

          return (

            <div
              key={paquete.id}
              className={`tarjeta-modalidad ${esElegido ? "agregada" : ""}`}
              style={{ flexDirection: "column", alignItems: "stretch", gap: 14 }}
            >

              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>

                <div className="codigo-modalidad">{codigo}</div>

                <div className="modalidad-info">
                  <h3>
                    {paquete.nombre} · {paquete.usuarios}{" "}
                    {paquete.usuarios === 1 ? "usuario" : "usuarios"}
                  </h3>
                  <p>{paquete.descripcion}</p>
                </div>

              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 12,
                }}
              >

                {["semestral", "anual"].map((periodo) => {

                  const activo = esElegido && elegido.periodo === periodo;

                  return (

                    <div
                      key={periodo}
                      style={{
                        border: `2px solid ${activo ? "#6EC1E4" : "#DCE6EC"}`,
                        borderRadius: 12,
                        padding: 14,
                        background: activo ? "#EAF6FB" : "#fff",
                      }}
                    >

                      <div className="nota-chica">
                        Precio por pago {periodo}
                      </div>

                      <div className="precio" style={{ margin: "6px 0 10px" }}>
                        S/ {formatoMoneda(paquete.precios[periodo])}
                      </div>

                      <button
                        type="button"
                        onClick={() => onElegir(paquete.id, periodo)}
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: 8,
                          border: "none",
                          cursor: "pointer",
                          fontWeight: 700,
                          background: activo ? "#1C1F2C" : "#6EC1E4",
                          color: activo ? "#fff" : "#1C1F2C",
                        }}
                      >
                        {activo ? "✓ " : ""}Elegir pago {periodo}
                      </button>

                    </div>

                  );

                })}

              </div>

              {esElegido && errorCupon && (
                <div className="aviso-descuento invalido" role="alert">
                  <span>{errorCupon}</span>
                </div>
              )}

            </div>

          );

        })}

      </div>

    </section>

  );

}

export default SeccionPaquetesDistribuidor;
