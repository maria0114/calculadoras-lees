import { useState } from "react";
import { modelos } from "./data/gphantomData";
import { precioConIgv, usd } from "./utils/formato";
import TarjetasModelos from "./components/TarjetasModelos";
import PanelResumen from "./components/PanelResumen";
import DetallePago from "./components/DetallePago";
import GenerarCotizacion from "./components/GenerarCotizacion";
import { idModelo } from "./services/api";

function App() {
  const [cantidades, setCantidades] = useState({});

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
      };
    },
    { unidades: 0, subtotal: 0, conIgv: 0, envio: 0 }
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
        <h1>Calculadora Gphantom · Venta Directa</h1>
        <p>Elige los modelos y las unidades que adquirirás, y mira el precio con y sin IGV, el envío aproximado y tu total a pagar.</p>
      </header>

      <div className="grid">
        <main>
          <TarjetasModelos
            modelos={modelos} cantidades={cantidades}
            onCantidad={cambiarCantidad} onLimpiar={() => setCantidades({})}
          />
        </main>
        <PanelResumen totales={totales} />
      </div>

      <DetallePago
        modelos={modelos} cantidades={cantidades} totales={totales}
      />

      <GenerarCotizacion
        calculadora="gphantom-venta-directa"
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
