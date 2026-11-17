// =========================================================
// CALCULADORA HADRIA · VENDEDORES INDEPENDIENTES
// -----------------------------------------------------
// Tokens por rangos (deslizador) o paquetes. El cupón (hasta 15%)
// define el costo del vendedor; su ganancia = precio de venta − costo.
// =========================================================

import { useState } from "react";

import {
  tramos, modalidadesTokens, paquetes, cupones, CANTIDAD_MINIMA, CANTIDAD_MAXIMA,
} from "./data/hadriaData";
import { buscarCupon, lineaToken, lineaPaquete } from "./utils/formato";

import SelectorModoCompra from "./components/SelectorModoCompra";
import PanelVendedor from "./components/PanelVendedor";
import TablasPreciosTokens from "./components/TablasPreciosTokens";
import SeccionTokens from "./components/SeccionTokens";
import SeccionPaquetes from "./components/SeccionPaquetes";
import PanelResumen from "./components/PanelResumen";
import DetalleCompra from "./components/DetalleCompra";
import GenerarCotizacion from "./components/GenerarCotizacion";

import "./App.css";

function App() {
  const [codigo, setCodigo] = useState("");
  const [verGanancia, setVerGanancia] = useState(false);
  const [modo, setModo] = useState("paquete");

  // Cupón: CUPON10 → 10%, CUPON15 → 15%
  const porcentaje = buscarCupon(codigo, cupones);
  const estado = codigo.trim() === "" ? "vacio" : porcentaje === null ? "invalido" : "valido";
  const pct = estado === "valido" ? porcentaje : 0;
  const mostrar = verGanancia && estado === "valido";

  // TOKENS: exámenes marcados, cantidades al mes y precio propio (opcional)
  const [plan, setPlan] = useState([]);
  const [cantidades, setCantidades] = useState({});
  const [precios, setPrecios] = useState({});

  const cambiarCantidad = (id, v) => {
    let n = Number(v);
    if (isNaN(n) || n < 0) n = 0;
    if (n > CANTIDAD_MAXIMA) n = CANTIDAD_MAXIMA;
    setCantidades((a) => ({ ...a, [id]: n }));
  };

  const alternar = (id) => {
    if (plan.includes(id)) {
      setPlan(plan.filter((x) => x !== id));
      return;
    }
    setPlan([...plan, id]);
    if ((Number(cantidades[id]) || 0) < CANTIDAD_MINIMA) {
      setCantidades((a) => ({ ...a, [id]: CANTIDAD_MINIMA }));
    }
  };

  // PAQUETES: clientes por paquete
  const [clientes, setClientes] = useState({});
  const cambiarClientes = (id, v) =>
    setClientes((a) => ({ ...a, [id]: Math.max(0, Math.min(999, Math.floor(Number(v) || 0))) }));

  const lineas =
    modo === "tokens"
      ? modalidadesTokens
          .filter((m) => plan.includes(m.id))
          .map((m) => lineaToken(m, Number(cantidades[m.id]) || CANTIDAD_MINIMA, precios[m.id], tramos, pct))
      : paquetes.filter((p) => (clientes[p.id] || 0) > 0).map((p) => lineaPaquete(p, clientes[p.id], pct));

  const t = lineas.reduce(
    (s, l) => ({ items: s.items + 1, total: s.total + l.total, costo: s.costo + l.costo, gMes: s.gMes + l.gMes }),
    { items: 0, total: 0, costo: 0, gMes: 0 }
  );

  // Pedido para el backend (Generar cotización / Pagar ahora)
  const construirPedido = () => {
    if (estado === "invalido") throw new Error("El cupón ingresado no es válido.");
    const cupon = estado === "valido" ? codigo.trim().toUpperCase() : "";

    if (modo === "tokens") {
      const items = plan.map((id) => ({ productoId: id, cantidad: Number(cantidades[id]) || 0 }));
      if (items.length === 0) throw new Error("Selecciona al menos un examen para continuar.");
      if (items.some((i) => i.cantidad < CANTIDAD_MINIMA || i.cantidad > CANTIDAD_MAXIMA)) {
        throw new Error(`Cada examen debe tener entre ${CANTIDAD_MINIMA} y ${CANTIDAD_MAXIMA.toLocaleString("en-US")} exámenes.`);
      }
      return { items, cupon };
    }

    const items = paquetes
      .filter((p) => (clientes[p.id] || 0) > 0)
      .map((p) => ({ productoId: p.id, cantidad: clientes[p.id] }));
    if (items.length === 0) throw new Error("Indica cuántos clientes tendrás en al menos un paquete.");
    return { items, cupon };
  };

  const firmaPedido = JSON.stringify([modo, codigo, plan, cantidades, clientes]);

  return (
    <div className="calculadora">
      <header className="calculadora-header">
        <h1>Calculadora Hadria · Vendedores Independientes</h1>
        <p>
          Cotiza a tu cliente por exámenes sueltos (tokens, por rangos) o por paquetes
          mensuales, y mira cuánto ganas con tu cupón.
        </p>
      </header>

      <div className="contenido-calculadora">
        <main className="modalidades">
          <SelectorModoCompra modo={modo} onCambiarModo={setModo} />

          <PanelVendedor
            codigo={codigo} onCambiar={setCodigo} estado={estado} pct={pct}
            verGanancia={verGanancia} onVerGanancia={setVerGanancia}
          />

          {modo === "paquete" && (
            <SeccionPaquetes paquetes={paquetes} clientes={clientes} onClientes={cambiarClientes} pct={pct} mostrar={mostrar} />
          )}

          {modo === "tokens" && (
            <>
              <TablasPreciosTokens modalidades={modalidadesTokens} tramos={tramos} pct={pct} mostrar={mostrar} />
              <SeccionTokens
                modalidades={modalidadesTokens} tramos={tramos} cantidades={cantidades} plan={plan} precios={precios}
                onCantidad={cambiarCantidad} onAlternar={alternar}
                onPrecio={(id, v) => setPrecios((a) => ({ ...a, [id]: v }))}
                pct={pct} mostrar={mostrar}
              />
            </>
          )}

          <GenerarCotizacion calculadora="hadria-vendedor" moneda="PEN" construir={construirPedido} firma={firmaPedido} />
        </main>

        <PanelResumen modo={modo} t={t} mostrar={mostrar} />
      </div>

      <DetalleCompra lineas={lineas} t={t} mostrar={mostrar} />
    </div>
  );
}

export default App;
