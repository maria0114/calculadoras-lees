import { useState } from "react";
import { usd, precioConIgv, precioFinal, gananciaVendedor, gananciaEmpresa } from "../utils/formato";

function TarjetasModelos({ modelos, cantidades, onCantidad, onLimpiar, cupon, mostrarGanancia }) {
  const [filtro, setFiltro] = useState("");
  const visibles = modelos.filter((m) =>
    m.nombre.toLowerCase().includes(filtro.trim().toLowerCase())
  );

  return (
    <section className="card">
      <h2>Modelos Gphantom</h2>
      <p className="desc">Toca “Agregar” en los modelos que quieras. Precios en dólares (USD).</p>

      <div className="barra">
        <input type="search" placeholder="Buscar modelo…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
        <button className="limpiar" onClick={onLimpiar}>Limpiar cantidades</button>
      </div>

      <div className="tarjetas">
        {visibles.map((m) => {
          const q = cantidades[m.id] || 0;
          return (
            <article key={m.id} className={`modelo ${q > 0 ? "sel" : ""}`}>
              <span className="num">#{m.id + 1}</span>
              <h3>{m.nombre}</h3>
              <div className="precio">
                <small>Precio final</small>
                {usd(precioFinal(m))}
              </div>
              <ul>
                <li><span>Sin IGV</span><span>{usd(m.precio)}</span></li>
                <li><span>Con IGV</span><span>{usd(precioConIgv(m))}</span></li>
                <li><span>Envío aprox.</span><span>{usd(m.envio)}</span></li>
              </ul>
              {mostrarGanancia && (
                <ul className="gan-lista">
                  <li><span>Gan. vendedor</span><span>{usd(gananciaVendedor(m, cupon))}</span></li>
                  <li><span>Gan. empresa</span><span>{usd(gananciaEmpresa(m, cupon))}</span></li>
                </ul>
              )}
              {q === 0 ? (
                <button className="agregar" onClick={() => onCantidad(m.id, 1)}>Agregar</button>
              ) : (
                <div className="qty">
                  <button onClick={() => onCantidad(m.id, q - 1)} aria-label="Menos">−</button>
                  <input type="number" min="0" max="999" value={q} onChange={(e) => onCantidad(m.id, e.target.value)} aria-label={`Unidades de ${m.nombre}`} />
                  <button onClick={() => onCantidad(m.id, q + 1)} aria-label="Más">+</button>
                </div>
              )}
            </article>
          );
        })}
        {visibles.length === 0 && <div className="vacio">No se encontró ningún modelo.</div>}
      </div>
    </section>
  );
}

export default TarjetasModelos;
