import { sol, redondear2 } from "../utils/formato";

function SeccionPaquetes({ paquetes, clientes, onClientes, pct, mostrar }) {
  return (
    <section className="seccion">
      <h2>Paquetes de suscripción multiespecialidad</h2>

      <p className="descripcion">
        Diseñados para clínicas e institutos de diagnóstico integral que requieren
        múltiples accesos y procesamiento continuo de imágenes. Cada paquete se cobra
        por mes al cliente final: indica a cuántos clientes se lo vendes.
      </p>

      <div className="lista-modalidades">
        {paquetes.map((p) => {
          const n = Number(clientes[p.id]) || 0;
          const g = redondear2((p.mensual * pct) / 100);
          const codigo = p.nombre.replace("Paquete ", "").slice(0, 3).toUpperCase();
          const idContador = `hv-clientes-${p.id}`;

          return (
            <div className={`tarjeta-modalidad ${n > 0 ? "agregada" : ""}`} key={p.id}>
              <div className="modalidad-info">
                <div>
                  <span className="codigo-modalidad">{codigo}</span>
                  <h3>{p.nombre} · {p.usuarios} usuario{p.usuarios === 1 ? "" : "s"}</h3>
                </div>
                <strong className="precio">{sol(p.mensual)}<span> / mes por cliente</span></strong>
              </div>

              <p className="descripcion" style={{ marginBottom: 14 }}>{p.descripcion}</p>

              {mostrar && (
                <div className="stats-paquete">
                  <div className="stat-paquete"><small>Tu costo (con cupón)</small><strong>{sol(p.mensual - g)}</strong></div>
                  <div className="stat-paquete"><small>Ganancia por cliente al mes</small><strong>{sol(g)}</strong></div>
                  <div className="stat-paquete"><small>Ganancia por cliente al año</small><strong>{sol(g * 12)}</strong></div>
                </div>
              )}

              <div className="input-cantidad-contenedor" style={{ marginTop: 14 }}>
                <label htmlFor={idContador}>Clientes con este paquete</label>
                <div className="contador-clientes">
                  <button type="button" aria-label={`Quitar un cliente de ${p.nombre}`}
                    onClick={() => onClientes(p.id, Math.max(n - 1, 0))}>−</button>
                  <input id={idContador} type="number" min="0" max="999" value={n}
                    onChange={(e) => onClientes(p.id, e.target.value)} />
                  <button type="button" aria-label={`Agregar un cliente a ${p.nombre}`}
                    onClick={() => onClientes(p.id, n + 1)}>+</button>
                </div>
              </div>

              {n > 0 && (
                <div className="subtotal-modalidad">
                  <span>Total mensual al cliente ({n} cliente{n === 1 ? "" : "s"})</span>
                  <strong>{sol(p.mensual * n)} al mes</strong>
                </div>
              )}
              {n > 0 && mostrar && (
                <div className="subtotal-modalidad">
                  <span>Tu ganancia al mes</span>
                  <strong>{sol(g * n)}</strong>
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
