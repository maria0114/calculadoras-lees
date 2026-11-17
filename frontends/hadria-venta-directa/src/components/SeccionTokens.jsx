import { calcularLineaToken, formatoMoneda, obtenerTramo } from "../utils/formato";
import { CANTIDAD_MINIMA, CANTIDAD_MAXIMA } from "../data/ventaDirectaData";
import BadgeTramo from "./BadgeTramo";

function SeccionTokens({ modalidadesTokens, tramos, cantidades, plan, onCambiarCantidad, onAlternarModalidad }) {
  return (
    <section className="seccion">
      <h2>Compra por tokens (exámenes sueltos)</h2>

      <p className="descripcion">
        Selecciona los exámenes que necesitas y define cuántos exámenes al mes
        vas a usar. Puedes comprar de {CANTIDAD_MINIMA} hasta{" "}
        {CANTIDAD_MAXIMA.toLocaleString("es-PE")} exámenes al mes.
      </p>

      <div className="lista-modalidades">
        {modalidadesTokens.map((modalidad) => {
          const seleccionada = plan.includes(modalidad.id);
          const cantidad = Number(cantidades[modalidad.id]) || CANTIDAD_MINIMA;
          const linea = calcularLineaToken(modalidad, cantidad, tramos);
          const tramoActual = obtenerTramo(cantidad, tramos);
          const progreso = Number(
            (((cantidad - CANTIDAD_MINIMA) / (CANTIDAD_MAXIMA - CANTIDAD_MINIMA)) * 100).toFixed(2)
          );

          const checkboxId = `vd-checkbox-${modalidad.id}`;
          const sliderId = `vd-slider-${modalidad.id}`;
          const inputId = `vd-input-${modalidad.id}`;

          return (
            <div className={`tarjeta-modalidad ${seleccionada ? "agregada" : ""}`} key={modalidad.id}>
              <div className="modalidad-info">
                <div>
                  <input
                    id={checkboxId}
                    className="checkbox-modalidad"
                    type="checkbox"
                    checked={seleccionada}
                    onChange={() => onAlternarModalidad(modalidad.id)}
                  />
                  <span className="codigo-modalidad">{modalidad.codigo}</span>
                  <label htmlFor={checkboxId}>
                    <h3>{modalidad.nombre}</h3>
                  </label>
                </div>

                <strong className="precio">
                  Precio: S/ {formatoMoneda(linea.precioExamen)}
                  <span> / examen</span>
                </strong>
              </div>

              {seleccionada && (
                <>
                  <div className={`control-cantidad tramo-${linea.indiceTramo}`}>
                    <div className="cantidad-header">
                      <label htmlFor={sliderId}>Exámenes al mes</label>
                      <strong>{cantidad.toLocaleString("es-PE")}</strong>
                    </div>

                    <input
                      id={sliderId}
                      className="slider slider-tramo"
                      style={{ "--progreso": `${progreso}%` }}
                      type="range"
                      min={CANTIDAD_MINIMA}
                      max={CANTIDAD_MAXIMA}
                      step="10"
                      value={cantidad}
                      onChange={(e) => onCambiarCantidad(modalidad.id, e.target.value)}
                    />

                    <div className="slider-valores">
                      <span>{CANTIDAD_MINIMA}</span>
                      <span>{CANTIDAD_MAXIMA.toLocaleString("en-US")}</span>
                    </div>

                    <div className="input-cantidad-contenedor">
                      <label htmlFor={inputId}>O ingresa la cantidad</label>
                      <input
                        id={inputId}
                        className="input-cantidad"
                        type="number"
                        min={CANTIDAD_MINIMA}
                        max={CANTIDAD_MAXIMA}
                        value={cantidad}
                        onChange={(e) => onCambiarCantidad(modalidad.id, e.target.value)}
                      />
                    </div>

                    <BadgeTramo
                      indice={linea.indiceTramo}
                      totalTramos={tramos.length}
                      etiqueta={tramoActual.etiqueta}
                    >
                      Tu precio en este tramo: S/ {formatoMoneda(linea.precioExamen)} / examen
                    </BadgeTramo>
                  </div>

                  <div className="stats-token">
                    <div className="stat-token">
                      <small>Precio por examen</small>
                      <strong>S/ {formatoMoneda(linea.precioExamen)}</strong>
                    </div>

                    <div className="stat-token">
                      <small>Exámenes al mes</small>
                      <strong>{cantidad.toLocaleString("es-PE")}</strong>
                    </div>

                    <div className="stat-token destacada">
                      <small>Importe mensual</small>
                      <strong>S/ {formatoMoneda(linea.importeMensual)}</strong>
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default SeccionTokens;
