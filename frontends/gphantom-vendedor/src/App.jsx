import { useState } from "react";
import { modelos, cupones } from "./data/gphantomData";
import { buscarCupon, gananciaUnidad, precioConIgv, usd } from "./utils/formato";
import SeccionCupon from "./components/SeccionCupon";
import TarjetasModelos from "./components/TarjetasModelos";
import PanelResumen from "./components/PanelResumen";
import DetallePago from "./components/DetallePago";
import GenerarCotizacion from "./components/GenerarCotizacion";
import { idModelo } from "./services/api";

function App() {
  const [codigo, setCodigo] = useState("");
  const [cantidades, setCantidades] = useState({});
  const [verGanancia, setVerGanancia] = useState(false);

  // Se escribe el cupón: CUPON10 → 10%, CUPON15 → 15%
  const porcentaje = buscarCupon(codigo, cupones);
  const estado = codigo.trim() === "" ? "vacio" : porcentaje === null ? "invalido" : "valido";
  const pct = estado === "valido" ? porcentaje : 0;

  const cambiarCantidad = (id, valor) => {
    const n = Math.max(0, Math.min(999, Math.floor(Number(valor) || 0)));
    setCantidades((a) => ({ ...a, [id]: n }));
  };

  const totales = modelos.reduce(
    (t, m) => {
      const q = cantidades[m.id] || 0;
      return {
        unidades: t.unidades + q,
        subtotal: t.subtotal + m.precio * q,
        conIgv: t.conIgv + precioConIgv(m) * q,
        envio: t.envio + m.envio * q,
        ganancia: t.ganancia + gananciaUnidad(m, pct) * q,
      };
    },
    { unidades: 0, subtotal: 0, conIgv: 0, envio: 0, ganancia: 0 }
  );

  // Pedido para el backend (Generar cotización / Pagar ahora). Se cobra en dólares.
  const construirPedido = () => {
    const items = modelos
      .filter((m) => (cantidades[m.id] || 0) > 0)
      .map((m) => ({ productoId: idModelo(m.nombre), cantidad: cantidades[m.id] }));

    if (items.length === 0) throw new Error("Elige al menos un modelo y sus unidades.");

    return { items };
  };

  const firmaPedido = JSON.stringify(cantidades);

  return (
    <div className="app">
      <header>
        <h1>Calculadora Gphantom para Vendedores</h1>
        <p>Elige los modelos y las unidades, y mira el precio con y sin IGV, el envío aproximado y el total a pagar.</p>
      </header>

      <div className="grid">
        <main>
          <SeccionCupon
            codigo={codigo} onCambiar={setCodigo} estado={estado} pct={pct}
            verGanancia={verGanancia} onVerGanancia={setVerGanancia}
          />
          <TarjetasModelos
            modelos={modelos} cantidades={cantidades}
            onCantidad={cambiarCantidad} onLimpiar={() => setCantidades({})}
          />
        </main>
        <PanelResumen totales={totales} />
      </div>

      <DetallePago
        modelos={modelos} cantidades={cantidades} totales={totales}
        mostrarGanancia={verGanancia && estado === "valido"} ganancia={totales.ganancia}
      />

      <GenerarCotizacion
        calculadora="gphantom-vendedor"
        moneda="USD"
        construir={construirPedido}
        firma={firmaPedido}
      />

      {totales.unidades > 0 && (
        <div className="barra-movil">
          <div><small>{totales.unidades} unid. · Total a pagar</small><strong>{usd(totales.conIgv + totales.envio)}</strong></div>
          <a href="#detalle">Ver detalle</a>
        </div>
      )}
    </div>
  );
}

export default App;
