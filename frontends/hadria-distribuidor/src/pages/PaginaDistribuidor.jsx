// =========================================================
// PÁGINA DEL DISTRIBUIDOR
// -----------------------------------------------------
// Dos modos, igual que la hoja de precios:
//   - Paquetes: elige un paquete y su periodo de pago (semestral/anual).
//   - Tokens:   qué exámenes vendes y cuántos al mes.
//
// El porcentaje de descuento/margen lo define el CUPÓN que se
// ingrese; sin cupón se usa el estándar (ver distribuidorData).
// Solo se muestra la ganancia del centro.
// =========================================================

import { useState } from "react";

import {
  modalidadesTokens,
  tramos,
  paquetes,
  cuponesDistribuidor,
  descuentoBaseDistribuidorPct,
  nivelesCartera,
  cuponPorPeriodo,
} from "../data/distribuidorData";

import {
  buscarCupon,
  formatoMoneda,
  calcularLineaToken,
} from "../utils/distribuidorFormato";

import SelectorModoCompra from "../components/SelectorModoCompra";
import SeccionCuponDistribuidor from "../components/SeccionCuponDistribuidor";
import TablasPreciosTokens from "../components/TablasPreciosTokens";
import SeccionPaquetesDistribuidor from "../components/SeccionPaquetesDistribuidor";
import SeccionTokensDistribuidor from "../components/SeccionTokensDistribuidor";
import SeccionCarteraTokens from "../components/SeccionCarteraTokens";
import PanelResumenDistribuidor from "../components/PanelResumenDistribuidor";
import DetalleDistribuidor from "../components/DetalleDistribuidor";
import GenerarCotizacion from "../components/GenerarCotizacion";


const cantidadesIniciales = Object.fromEntries(
  modalidadesTokens.map((modalidad) => [modalidad.id, 0])
);

function PaginaDistribuidor() {

  // =========================================
  // MODO: paquete | tokens
  // =========================================

  const [modo, setModo] = useState("paquete");


  // =========================================
  // CUPÓN → PORCENTAJE DE DESCUENTO / MARGEN
  // =========================================

  const [codigoCupon, setCodigoCupon] = useState("");

  const porcentajeCupon = buscarCupon(
    codigoCupon,
    cuponesDistribuidor
  );

  const estadoCupon =
    codigoCupon.trim() === ""
      ? "vacio"
      : porcentajeCupon === null
        ? "invalido"
        : "valido";

  const descuentoPct =
    estadoCupon === "valido"
      ? porcentajeCupon
      : descuentoBaseDistribuidorPct;


  // =========================================
  // PAQUETES: paquete y periodo de pago elegidos
  // -----------------------------------------
  // Semestral solo admite el cupón de 10 %; anual, el de 20 %.
  // =========================================

  const [elegido, setElegido] = useState(null); // { id, periodo }

  const paqueteElegido = paquetes.find((p) => p.id === elegido?.id) ?? null;

  const errorCuponPaquete = (() => {
    if (!elegido || estadoCupon === "vacio") return "";
    if (estadoCupon === "invalido") return "El cupón ingresado no es válido.";
    const permitido = cuponPorPeriodo[elegido.periodo];
    return porcentajeCupon === permitido
      ? ""
      : `El cupón no es válido para el pago ${elegido.periodo}: este periodo solo admite el cupón de ${permitido}%.`;
  })();

  const pctPaquete =
    elegido && estadoCupon === "valido" && !errorCuponPaquete ? porcentajeCupon : 0;

  const precioListaPaquete = paqueteElegido ? paqueteElegido.precios[elegido.periodo] : 0;
  const totalPaquete = Math.round(precioListaPaquete * (100 - pctPaquete)) / 100;


  // =========================================
  // TOKENS: exámenes marcados y cantidades (al mes)
  // =========================================

  const [cantidades, setCantidades] =
    useState(cantidadesIniciales);

  const [plan, setPlan] = useState([]);

  const cambiarCantidad = (id, valor) => {
    let nuevaCantidad = Number(valor);

    if (isNaN(nuevaCantidad) || nuevaCantidad < 0) {
      nuevaCantidad = 0;
    }

    if (nuevaCantidad > 5000) {
      nuevaCantidad = 5000;
    }

    setCantidades({
      ...cantidades,
      [id]: nuevaCantidad,
    });
  };

  const alternarModalidad = (id) => {
    if (plan.includes(id)) {
      setPlan(plan.filter((modalidad) => modalidad !== id));
      return;
    }

    setPlan([...plan, id]);

    const cantidadActual = Number(cantidades[id]) || 0;

    if (cantidadActual < 200) {
      setCantidades({
        ...cantidades,
        [id]: 200,
      });
    }
  };

  // Precio al que el distribuidor decide vender cada examen.
  // Si no elige ninguno, se usa el precio sugerido (B2B).
  const [preciosVenta, setPreciosVenta] = useState({});

  const cambiarPrecioVenta = (id, valor) => {
    setPreciosVenta({
      ...preciosVenta,
      [id]: valor,
    });
  };

  const restablecerPrecioVenta = (id) => {
    const copia = { ...preciosVenta };
    delete copia[id];
    setPreciosVenta(copia);
  };

  // Exámenes al mes por cliente, para la proyección de cartera
  const [volumenCartera, setVolumenCartera] = useState(200);

  const cambiarVolumenCartera = (valor) => {
    let nuevo = Number(valor);

    if (isNaN(nuevo) || nuevo < 0) {
      nuevo = 0;
    }

    if (nuevo > 5000) {
      nuevo = 5000;
    }

    setVolumenCartera(nuevo);
  };


  // =========================================
  // CÁLCULOS — TOKENS
  // =========================================

  const lineasTokens = modalidadesTokens
    .filter((modalidad) => plan.includes(modalidad.id))
    .map((modalidad) => ({
      modalidad,
      linea: calcularLineaToken(
        modalidad,
        Number(cantidades[modalidad.id]) || 200,
        tramos,
        descuentoPct,
        preciosVenta[modalidad.id]
      ),
    }));

  const totalesTokens = lineasTokens.reduce(
    (t, { linea }) => ({
      examenesMensual: t.examenesMensual + linea.cantidad,
      ingresoClienteMensual:
        t.ingresoClienteMensual + linea.ingresoClienteMensual,
      costoMensual: t.costoMensual + linea.costoMensual,
      gananciaMensual: t.gananciaMensual + linea.gananciaMensual,
      gananciaAnual: t.gananciaAnual + linea.gananciaAnual,
    }),
    {
      examenesMensual: 0,
      ingresoClienteMensual: 0,
      costoMensual: 0,
      gananciaMensual: 0,
      gananciaAnual: 0,
    }
  );


  // =========================================
  // PEDIDO PARA EL BACKEND (Generar cotización / Pagar ahora)
  // =========================================

  const construirPedido = () => {
    if (estadoCupon === "invalido") {
      throw new Error("El cupón ingresado no es válido.");
    }

    const cupon =
      estadoCupon === "valido" ? codigoCupon.trim().toUpperCase() : "";

    if (modo === "paquete") {
      if (!elegido) {
        throw new Error("Elige un paquete y su periodo de pago.");
      }

      if (errorCuponPaquete) {
        throw new Error(errorCuponPaquete);
      }

      return {
        items: [{ productoId: elegido.id, cantidad: 1 }],
        opciones: { periodo: elegido.periodo },
        cupon,
      };
    }

    const items = plan.map((id) => ({
      productoId: id,
      cantidad: Number(cantidades[id]) || 0,
    }));

    if (items.length === 0) {
      throw new Error("Selecciona al menos un examen para continuar.");
    }

    if (items.some((i) => i.cantidad < 200 || i.cantidad > 5000)) {
      throw new Error("Cada examen debe tener entre 200 y 5,000 exámenes.");
    }

    return { items, cupon };
  };

  const firmaPedido = JSON.stringify([
    modo, codigoCupon, elegido, plan, cantidades,
  ]);


  // =========================================
  // RENDER
  // =========================================

  return (

    <>

      <div className="contenido-calculadora">

        <main className="modalidades">

          <SelectorModoCompra
            modo={modo}
            onCambiarModo={setModo}
          />

          <SeccionCuponDistribuidor
            codigoCupon={codigoCupon}
            onCambiarCodigoCupon={setCodigoCupon}
            estadoCupon={estadoCupon}
            descuentoPct={descuentoPct}
            descuentoBasePct={descuentoBaseDistribuidorPct}
          />

          {modo === "paquete" && (

            <SeccionPaquetesDistribuidor
              paquetes={paquetes}
              elegido={elegido}
              onElegir={(id, periodo) => setElegido({ id, periodo })}
              errorCupon={errorCuponPaquete}
            />

          )}

          {modo === "tokens" && (

            <>

              <TablasPreciosTokens
                modalidadesTokens={modalidadesTokens}
                tramos={tramos}
                descuentoPct={descuentoPct}
              />

              <SeccionTokensDistribuidor
                modalidadesTokens={modalidadesTokens}
                tramos={tramos}
                cantidades={cantidades}
                plan={plan}
                onCambiarCantidad={cambiarCantidad}
                onAlternarModalidad={alternarModalidad}
                descuentoPct={descuentoPct}
                preciosVenta={preciosVenta}
                onCambiarPrecioVenta={cambiarPrecioVenta}
                onRestablecerPrecioVenta={restablecerPrecioVenta}
              />

              <SeccionCarteraTokens
                modalidadesTokens={modalidadesTokens}
                tramos={tramos}
                niveles={nivelesCartera}
                volumen={volumenCartera}
                onCambiarVolumen={cambiarVolumenCartera}
                descuentoPct={descuentoPct}
              />

            </>

          )}

          <GenerarCotizacion
            calculadora="hadria-distribuidor"
            moneda="PEN"
            construir={construirPedido}
            firma={firmaPedido}
          />

        </main>

        {modo === "paquete" && paqueteElegido && (
          <aside className="resumen">
            <h2>Tu paquete</h2>
            <div className="resultado-principal">
              <span>
                {paqueteElegido.nombre} · pago {elegido.periodo}
              </span>
              <strong>S/ {formatoMoneda(totalPaquete)}</strong>
              <small>
                {pctPaquete > 0
                  ? `Total a pagar a LEES (precio S/ ${formatoMoneda(precioListaPaquete)} − cupón ${pctPaquete}%)`
                  : "Total a pagar a LEES (sin cupón)"}
              </small>
            </div>
          </aside>
        )}

        {modo === "tokens" && (
          <PanelResumenDistribuidor
            modo={modo}
            descuentoPct={descuentoPct}
            totalesPaquetes={{}}
            totalesTokens={totalesTokens}
          />
        )}

      </div>

      {modo === "tokens" && (
        <DetalleDistribuidor
          modo={modo}
          descuentoPct={descuentoPct}
          lineasPaquetes={[]}
          lineasTokens={lineasTokens}
          totalesPaquetes={{}}
          totalesTokens={totalesTokens}
        />
      )}

    </>

  );

}

export default PaginaDistribuidor;
