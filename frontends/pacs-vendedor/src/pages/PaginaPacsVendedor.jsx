import { useState } from "react";
import {
  examenes, tramos, cuponesVendedor, descuentoBaseVendedorPct,
} from "../data/pacsVendedorData";
import {
  buscarCupon, calcularLinea, calcularPrecioVendedor, formatoMoneda,
} from "../utils/pacsFormato";
import BadgeTramo from "../components/BadgeTramo";
import GenerarCotizacion from "../components/GenerarCotizacion";

function Fila({ etiqueta, valor, destacada }) {
  return (
    <div className={`resumen-desglose-fila ${destacada ? "ganancia" : ""}`}>
      <span>{etiqueta}</span>
      <strong>{valor}</strong>
    </div>
  );
}

function PaginaPacsVendedor() {
  const [codigoCupon, setCodigoCupon] = useState("");
  const [cantidades, setCantidades] = useState({});
  const [plan, setPlan] = useState([]);
  const [preciosVenta, setPreciosVenta] = useState({});

  // ---------- cupón ----------
  const porcentajeCupon = buscarCupon(codigoCupon, cuponesVendedor);
  const estadoCupon =
    codigoCupon.trim() === "" ? "vacio" : porcentajeCupon === null ? "invalido" : "valido";
  const descuentoPct =
    estadoCupon === "valido" ? porcentajeCupon : descuentoBaseVendedorPct;

  // ---------- acciones ----------
  const cambiarCantidad = (id, valor) => {
    let n = Number(valor);
    if (isNaN(n) || n < 0) n = 0;
    if (n > 5000) n = 5000;
    setCantidades((a) => ({ ...a, [id]: n }));
  };

  const alternar = (id) => {
    if (plan.includes(id)) {
      setPlan((a) => a.filter((x) => x !== id));
    } else {
      setPlan((a) => [...a, id]);
      setCantidades((a) => ({ ...a, [id]: a[id] || 200 }));
    }
  };

  const cambiarPrecio = (id, v) => setPreciosVenta((a) => ({ ...a, [id]: v }));
  const restablecerPrecio = (id) =>
    setPreciosVenta((a) => { const c = { ...a }; delete c[id]; return c; });

  // ---------- líneas seleccionadas ----------
  const lineas = examenes
    .filter((e) => plan.includes(e.id))
    .map((e) => calcularLinea(e, cantidades[e.id] || 200, tramos, descuentoPct, preciosVenta[e.id]));

  const totales = lineas.reduce(
    (t, l) => ({
      examenes: t.examenes + l.cantidad,
      ingreso: t.ingreso + l.ingresoClienteMensual,
      costo: t.costo + l.costoMensual,
      mensual: t.mensual + l.gananciaMensual,
      anual: t.anual + l.gananciaAnual,
    }),
    { examenes: 0, ingreso: 0, costo: 0, mensual: 0, anual: 0 }
  );

  // ---------- pedido para el backend (Generar cotización / Pagar ahora) ----------
  const construirPedido = () => {
    if (estadoCupon === "invalido") throw new Error("El cupón ingresado no es válido.");

    const items = plan.map((id) => ({
      productoId: id,
      cantidad: Number(cantidades[id]) || 0,
    }));

    if (items.length === 0) throw new Error("Selecciona al menos un examen para continuar.");
    if (items.some((i) => i.cantidad < 200 || i.cantidad > 5000)) {
      throw new Error("Cada examen debe tener entre 200 y 5,000 exámenes.");
    }

    return {
      items,
      cupon: estadoCupon === "valido" ? codigoCupon.trim().toUpperCase() : "",
    };
  };

  const firmaPedido = JSON.stringify([codigoCupon, plan, cantidades]);

  return (
    <div className="contenido-calculadora">
      <main className="modalidades">

        {/* ===== CUPÓN ===== */}
        <section className="seccion">
          <h2>Cupón de vendedor</h2>
          <p className="descripcion">
            Tu descuento por defecto es de {descuentoBaseVendedorPct}%. Si tienes
            otro cupón, ingrésalo y todo se recalcula.
          </p>
          <input
            className="input-cantidad"
            type="text"
            placeholder="Tu código de cupón (opcional)"
            autoComplete="off"
            value={codigoCupon}
            onChange={(e) => setCodigoCupon(e.target.value)}
            style={{ width: "100%" }}
          />
          <div
            className={`aviso-descuento ${estadoCupon === "invalido" ? "invalido" : ""}`}
            style={{ margin: "14px 0 0" }}
          >
            <strong>{descuentoPct}%</strong>
            <span>
              {estadoCupon === "valido" && `Cupón aplicado: ${descuentoPct}% de descuento.`}
              {estadoCupon === "invalido" && `Cupón no válido: se usa el ${descuentoBaseVendedorPct}% estándar.`}
              {estadoCupon === "vacio" && `Descuento estándar de ${descuentoBaseVendedorPct}% aplicado.`}
            </span>
          </div>
        </section>

        {/* ===== TABLAS DE PRECIOS ===== */}
        <section className="seccion">
          <h2>Precios de los exámenes</h2>
          <p className="descripcion">
            El precio con descuento es lo que pagas a LEES. Los precios sugeridos
            son los que recomendamos a tu cliente según su volumen mensual.
          </p>

          <div className="tabla-datos-bloque" style={{ marginTop: 0 }}>
            <h3>Lo que pagas tú (lista y con {descuentoPct}% de descuento)</h3>
            <div className="tabla-datos-contenedor">
              <table className="tabla-datos primera-izquierda">
                <thead>
                  <tr><th>Tipo de examen</th><th>Precio lista</th><th>Tu precio</th></tr>
                </thead>
                <tbody>
                  {examenes.map((e) => (
                    <tr key={e.id}>
                      <td>{e.nombre}</td>
                      <td>S/ {formatoMoneda(e.precioLees)}</td>
                      <td>S/ {formatoMoneda(calcularPrecioVendedor(e, descuentoPct))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="tabla-datos-bloque">
            <h3>Precios sugeridos para vender a tu cliente</h3>
            <div className="tabla-datos-contenedor">
              <table className="tabla-datos primera-izquierda">
                <thead>
                  <tr>
                    <th>Tipo de examen</th>
                    {tramos.map((t) => (
                      <th key={t.min}>{t.min.toLocaleString()} - {t.max.toLocaleString()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {examenes.map((e) => (
                    <tr key={e.id}>
                      <td>{e.nombre}</td>
                      {e.preciosSugeridos.map((p, i) => <td key={i}>S/ {formatoMoneda(p)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="nota-chica" style={{ textAlign: "left" }}>
              Los rangos son la cantidad de exámenes al mes de tu cliente.
            </p>
          </div>
        </section>

        {/* ===== CALCULADORA ===== */}
        <section className="seccion">
          <h2>Venta por tokens (exámenes sueltos)</h2>
          <p className="descripcion">
            Selecciona los exámenes, define la cantidad mensual de tu cliente y el
            precio al que se los venderás.
          </p>

          <div className="lista-modalidades">
            {examenes.map((e) => {
              const sel = plan.includes(e.id);
              const cantidad = Number(cantidades[e.id]) || 200;
              const guardado = preciosVenta[e.id];
              const propio = guardado !== undefined;
              const l = calcularLinea(e, cantidad, tramos, descuentoPct, guardado);
              const progreso = Number((((cantidad - 200) / 4800) * 100).toFixed(2));

              return (
                <div className={`tarjeta-modalidad ${sel ? "agregada" : ""}`} key={e.id}>
                  <div className="modalidad-info">
                    <div>
                      <input
                        id={`chk-${e.id}`}
                        className="checkbox-modalidad"
                        type="checkbox"
                        checked={sel}
                        onChange={() => alternar(e.id)}
                      />
                      <span className="codigo-modalidad">{e.codigo}</span>
                      <label htmlFor={`chk-${e.id}`}><h3>{e.nombre}</h3></label>
                    </div>
                    <strong className="precio">
                      Tu precio: S/ {formatoMoneda(l.precioVendedor)}<span> / examen</span>
                    </strong>
                  </div>

                  {sel && (
                    <>
                      <div className={`control-cantidad tramo-${l.indiceTramo}`}>
                        <div className="cantidad-header">
                          <label htmlFor={`sl-${e.id}`}>Exámenes al mes (estimado de tu cliente)</label>
                          <strong>{cantidad.toLocaleString("es-PE")}</strong>
                        </div>
                        <input
                          id={`sl-${e.id}`}
                          className="slider slider-tramo"
                          style={{ "--progreso": `${progreso}%` }}
                          type="range" min="200" max="5000" step="10"
                          value={cantidad}
                          onChange={(ev) => cambiarCantidad(e.id, ev.target.value)}
                        />
                        <div className="slider-valores"><span>200</span><span>5,000</span></div>

                        <div className="input-cantidad-contenedor">
                          <label htmlFor={`in-${e.id}`}>O ingresa la cantidad</label>
                          <input
                            id={`in-${e.id}`}
                            className="input-cantidad"
                            type="number" min="200" max="5000"
                            value={cantidad}
                            onChange={(ev) => cambiarCantidad(e.id, ev.target.value)}
                          />
                        </div>

                        <BadgeTramo
                          indice={l.indiceTramo}
                          totalTramos={tramos.length}
                          etiqueta={tramos[l.indiceTramo].etiqueta}
                        >
                          Precio sugerido a tu cliente: S/ {formatoMoneda(l.precioSugerido)} / examen
                        </BadgeTramo>

                        <div className="input-cantidad-contenedor" style={{ marginTop: "14px" }}>
                          <label htmlFor={`pv-${e.id}`}>¿A cuánto se lo vas a vender a tu cliente?</label>
                          <div className="venta-precio-campo">
                            <input
                              id={`pv-${e.id}`}
                              className="input-cantidad"
                              type="number" min="0" step="0.01"
                              value={propio ? guardado : l.precioSugerido}
                              onChange={(ev) => cambiarPrecio(e.id, ev.target.value)}
                            />
                            {propio && (
                              <button type="button" className="boton-enlace"
                                onClick={() => restablecerPrecio(e.id)}>
                                Usar precio sugerido
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="stats-token">
                        <div className="stat-token">
                          <small>Precio sugerido</small>
                          <strong>S/ {formatoMoneda(l.precioSugerido)}</strong>
                        </div>
                        <div className="stat-token">
                          <small>Tu precio de venta</small>
                          <strong>S/ {formatoMoneda(l.precioVenta)}</strong>
                        </div>
                        <div className="stat-token">
                          <small>Tu precio (con {descuentoPct}% dcto.)</small>
                          <strong>S/ {formatoMoneda(l.precioVendedor)}</strong>
                        </div>
                        <div className="stat-token destacada">
                          <small>Pagas a LEES ({cantidad.toLocaleString("es-PE")} exámenes)</small>
                          <strong>S/ {formatoMoneda(l.costoMensual)}</strong>
                        </div>
                        <div className="stat-token">
                          <small>Ganancia por examen</small>
                          <strong>S/ {formatoMoneda(l.gananciaPorExamen)}</strong>
                        </div>
                        <div className="stat-token destacada">
                          <small>Ganancia mensual ({cantidad.toLocaleString("es-PE")} exámenes)</small>
                          <strong>S/ {formatoMoneda(l.gananciaMensual)}</strong>
                        </div>
                      </div>

                      {l.gananciaPorExamen < 0 && (
                        <div className="mensaje-pendiente" style={{ marginTop: "10px" }}>
                          ⚠️ Estás vendiendo por debajo de tu precio: pierdes dinero con este precio.
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <GenerarCotizacion
          calculadora="pacs-vendedor"
          moneda="PEN"
          construir={construirPedido}
          firma={firmaPedido}
        />
      </main>

      {/* ===== RESUMEN ===== */}
      <aside className="resumen">
        <h2>Resumen</h2>
        <div className="resumen-desglose" style={{ margin: "0 18px 16px" }}>
          <Fila etiqueta="Descuento aplicado" valor={`${descuentoPct}%`} />
          <Fila etiqueta="Exámenes al mes" valor={totales.examenes.toLocaleString()} />
          <Fila etiqueta="Facturación a tu cliente" valor={`S/ ${formatoMoneda(totales.ingreso)}`} />
          <Fila etiqueta="Lo que pagas a LEES" valor={`S/ ${formatoMoneda(totales.costo)}`} />
          <Fila etiqueta="Tu ganancia mensual" valor={`S/ ${formatoMoneda(totales.mensual)}`} destacada />
          <Fila etiqueta="Tu ganancia anual" valor={`S/ ${formatoMoneda(totales.anual)}`} destacada />
        </div>
        {plan.length === 0 && (
          <p className="nota-chica" style={{ padding: "0 18px 16px" }}>
            Selecciona al menos un examen para ver tu ganancia.
          </p>
        )}
      </aside>
    </div>
  );
}

export default PaginaPacsVendedor;
