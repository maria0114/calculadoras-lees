import { sol, indiceTramo, costoExamen, redondear2 } from "../utils/formato";
import { CANTIDAD_MINIMA, CANTIDAD_MAXIMA } from "../data/hadriaData";
import BadgeTramo from "./BadgeTramo";

function SeccionTokens({
  modalidades, tramos, cantidades, plan, precios,
  onCantidad, onAlternar, onPrecio, pct, mostrar,
}) {
  return (
    <section className="seccion">
      <h2>Venta por tokens (exámenes sueltos)</h2>

      <p className="descripcion">
        Marca los exámenes que vas a vender y desplázate para elegir cuántos al mes
        ({CANTIDAD_MINIMA} a {CANTIDAD_MAXIMA.toLocaleString("en-US")}). Si quieres,
        escribe tu propio precio de venta; por defecto se usa el sugerido de tu rango.
      </p>

      <div className="lista-modalidades">
        {modalidades.map((m) => {
          const sel = plan.includes(m.id);
          const cantidad = Number(cantidades[m.id]) || CANTIDAD_MINIMA;
          const i = indiceTramo(cantidad, tramos);
          const sugerido = m.preciosPorTramoB2B[i];
          const elegido = parseFloat(precios[m.id]);
          const precio = Number.isFinite(elegido) && elegido >= 0 ? elegido : sugerido;
          const costo = costoExamen(m, pct);
          const gUnidad = redondear2(precio - costo);
          const progreso = Number((((cantidad - CANTIDAD_MINIMA) / (CANTIDAD_MAXIMA - CANTIDAD_MINIMA)) * 100).toFixed(2));
          const idCheck = `hv-check-${m.id}`;
          const idSlider = `hv-slider-${m.id}`;
          const idInput = `hv-input-${m.id}`;
          const idPrecio = `hv-precio-${m.id}`;

          return (
            <div className={`tarjeta-modalidad ${sel ? "agregada" : ""}`} key={m.id}>
              <div className="modalidad-info">
                <div>
                  <input id={idCheck} className="checkbox-modalidad" type="checkbox"
                    checked={sel} onChange={() => onAlternar(m.id)} />
                  <span className="codigo-modalidad">{m.codigo}</span>
                  <label htmlFor={idCheck}><h3>{m.nombre}</h3></label>
                </div>

                <strong className="precio">
                  Precio sugerido: {sol(sel ? sugerido : m.preciosPorTramoB2B[m.preciosPorTramoB2B.length - 1])}
                  <span> / examen</span>
                </strong>
              </div>

              {sel && (
                <>
                  <div className={`control-cantidad tramo-${i}`}>
                    <div className="cantidad-header">
                      <label htmlFor={idSlider}>Exámenes al mes</label>
                      <strong>{cantidad.toLocaleString("es-PE")}</strong>
                    </div>

                    <input id={idSlider} className="slider slider-tramo"
                      style={{ "--progreso": `${progreso}%` }}
                      type="range" min={CANTIDAD_MINIMA} max={CANTIDAD_MAXIMA} step="10"
                      value={cantidad} onChange={(e) => onCantidad(m.id, e.target.value)} />

                    <div className="slider-valores">
                      <span>{CANTIDAD_MINIMA}</span>
                      <span>{CANTIDAD_MAXIMA.toLocaleString("en-US")}</span>
                    </div>

                    <div className="input-cantidad-contenedor">
                      <label htmlFor={idInput}>O ingresa la cantidad</label>
                      <input id={idInput} className="input-cantidad" type="number"
                        min={CANTIDAD_MINIMA} max={CANTIDAD_MAXIMA}
                        value={cantidad} onChange={(e) => onCantidad(m.id, e.target.value)} />
                    </div>

                    <BadgeTramo indice={i} totalTramos={tramos.length} etiqueta={tramos[i].etiqueta}>
                      Precio sugerido en este rango: {sol(sugerido)} / examen
                    </BadgeTramo>
                  </div>

                  <div className="campo-tb">
                    <label htmlFor={idPrecio}>Tu precio de venta por examen (S/) — opcional</label>
                    <input id={idPrecio} className="input-cantidad" type="number" min="0" step="0.01"
                      placeholder={sugerido.toFixed(2)} value={precios[m.id] ?? ""}
                      onChange={(e) => onPrecio(m.id, e.target.value)} style={{ width: "100%" }} />
                  </div>

                  <div className="stats-token">
                    <div className="stat-token">
                      <small>Precio de venta</small>
                      <strong>{sol(precio)}</strong>
                    </div>
                    <div className="stat-token">
                      <small>Exámenes al mes</small>
                      <strong>{cantidad.toLocaleString("es-PE")}</strong>
                    </div>
                    <div className="stat-token destacada">
                      <small>Total mensual al cliente</small>
                      <strong>{sol(precio * cantidad)}</strong>
                    </div>
                  </div>

                  {mostrar && (
                    <div className="stats-token" style={{ marginTop: 10 }}>
                      <div className="stat-token">
                        <small>Tu costo (con cupón)</small>
                        <strong>{sol(costo)}</strong>
                      </div>
                      <div className="stat-token">
                        <small>Ganancia por examen</small>
                        <strong>{sol(gUnidad)}</strong>
                      </div>
                      <div className="stat-token destacada">
                        <small>Tu ganancia al mes</small>
                        <strong>{sol(gUnidad * cantidad)}</strong>
                      </div>
                    </div>
                  )}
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
