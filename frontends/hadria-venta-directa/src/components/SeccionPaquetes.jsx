import { calcularLineaPaquete, formatoMoneda } from "../utils/formato";
import { INSTALACION } from "../data/ventaDirectaData";

function SeccionPaquetes({ paquetes, cantidades, onCambiarCantidad }) {
  return (
    <section className="seccion">
      <h2>Paquetes de suscripción multiespecialidad</h2>

      <p className="descripcion">
        Diseñados para clínicas e institutos de diagnóstico integral que requieren
        múltiples accesos y procesamiento continuo de imágenes. Elige el paquete
        que necesitas; la instalación (S/ {formatoMoneda(INSTALACION)}) es un pago
        único.
      </p>

      <div className="lista-modalidades">
        {paquetes.map((paquete) => {
          const n = Number(cantidades[paquete.id]) || 0;
          const linea = calcularLineaPaquete(paquete, n);
          const codigo = paquete.nombre.replace("Paquete ", "").slice(0, 3).toUpperCase();
          const contadorId = `cantidad-${paquete.id}`;

          return (
            <div className={`tarjeta-modalidad ${n > 0 ? "agregada" : ""}`} key={paquete.id}>
              <div className="modalidad-info">
                <div>
                  <span className="codigo-modalidad">{codigo}</span>
                  <h3>
                    {paquete.nombre} · {paquete.usuarios} usuario{paquete.usuarios === 1 ? "" : "s"}
                  </h3>
                </div>

                <strong className="precio">
                  S/ {formatoMoneda(paquete.mensual)}
                  <span> / mes</span>
                </strong>
              </div>

              <p className="descripcion" style={{ marginBottom: "14px" }}>
                {paquete.descripcion}
              </p>

              <div className="stats-paquete">
                <div className="stat-paquete">
                  <small>Precio mensual</small>
                  <strong>S/ {formatoMoneda(paquete.mensual)}</strong>
                </div>
                <div className="stat-paquete">
                  <small>Instalación (pago único)</small>
                  <strong>S/ {formatoMoneda(INSTALACION)}</strong>
                </div>
                <div className="stat-paquete">
                  <small>Primer pago</small>
                  <strong>S/ {formatoMoneda(paquete.mensual + INSTALACION)}</strong>
                </div>
              </div>

              <div className="input-cantidad-contenedor" style={{ marginTop: "14px" }}>
                <label htmlFor={contadorId}>Cantidad de paquetes</label>

                <div className="contador-clientes">
                  <button
                    type="button"
                    aria-label={`Quitar un ${paquete.nombre}`}
                    onClick={() => onCambiarCantidad(paquete.id, Math.max(n - 1, 0))}
                  >
                    −
                  </button>
                  <input
                    id={contadorId}
                    type="number"
                    min="0"
                    value={n}
                    onChange={(e) => onCambiarCantidad(paquete.id, e.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={`Agregar un ${paquete.nombre}`}
                    onClick={() => onCambiarCantidad(paquete.id, n + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              {n > 0 && (
                <div className="subtotal-modalidad">
                  <span>
                    Importe mensual ({n} paquete{n === 1 ? "" : "s"})
                  </span>
                  <strong>S/ {formatoMoneda(linea.importeMensual)} al mes</strong>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default SeccionPaquetes;
