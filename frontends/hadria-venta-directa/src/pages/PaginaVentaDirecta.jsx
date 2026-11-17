// =========================================================
// PÁGINA DE VENTA DIRECTA
// -----------------------------------------------------
// Dos modos, igual que la hoja de precios:
//   - Paquetes: cuántos paquetes compra el cliente.
//   - Tokens:   qué exámenes compra y cuántos al mes.
// Se suma la instalación (pago único) una sola vez.
// =========================================================

import { useState } from "react";

import {
  modalidadesTokens,
  tramos,
  paquetes,
  INSTALACION,
  CANTIDAD_MINIMA,
  CANTIDAD_MAXIMA,
} from "../data/ventaDirectaData";

import { calcularLineaToken, calcularLineaPaquete, redondear2 } from "../utils/formato";
import { descargarCotizacionPDF } from "../utils/cotizacionPdf";

import SelectorModoCompra from "../components/SelectorModoCompra";
import DatosCotizacion from "../components/DatosCotizacion";
import TablasPreciosTokens from "../components/TablasPreciosTokens";
import SeccionPaquetes from "../components/SeccionPaquetes";
import SeccionTokens from "../components/SeccionTokens";
import PanelResumen from "../components/PanelResumen";
import DetalleCompra from "../components/DetalleCompra";
import GenerarCotizacion from "../components/GenerarCotizacion";

const cantidadesIniciales = Object.fromEntries(modalidadesTokens.map((m) => [m.id, 0]));
const paquetesIniciales = Object.fromEntries(paquetes.map((p) => [p.id, 0]));

function PaginaVentaDirecta() {
  const [modo, setModo] = useState("paquete");
  const [nombreCliente, setNombreCliente] = useState("");

  // PAQUETES: cantidad por paquete
  const [cantPaquetes, setCantPaquetes] = useState(paquetesIniciales);

  const cambiarCantPaquete = (id, valor) => {
    let n = Number(valor);
    if (isNaN(n) || n < 0) n = 0;
    if (n > 9999) n = 9999;
    setCantPaquetes({ ...cantPaquetes, [id]: n });
  };

  // TOKENS: exámenes marcados y cantidades (al mes)
  const [cantidades, setCantidades] = useState(cantidadesIniciales);
  const [plan, setPlan] = useState([]);

  const cambiarCantidad = (id, valor) => {
    let n = Number(valor);
    if (isNaN(n) || n < 0) n = 0;
    if (n > CANTIDAD_MAXIMA) n = CANTIDAD_MAXIMA;
    setCantidades({ ...cantidades, [id]: n });
  };

  const alternarModalidad = (id) => {
    if (plan.includes(id)) {
      setPlan(plan.filter((m) => m !== id));
      return;
    }
    setPlan([...plan, id]);
    if ((Number(cantidades[id]) || 0) < CANTIDAD_MINIMA) {
      setCantidades({ ...cantidades, [id]: CANTIDAD_MINIMA });
    }
  };

  // CÁLCULOS
  const lineasPaquetes = paquetes
    .filter((p) => (Number(cantPaquetes[p.id]) || 0) > 0)
    .map((paquete) => ({ paquete, linea: calcularLineaPaquete(paquete, cantPaquetes[paquete.id]) }));

  const lineasTokens = modalidadesTokens
    .filter((m) => plan.includes(m.id))
    .map((modalidad) => ({
      modalidad,
      linea: calcularLineaToken(modalidad, Number(cantidades[modalidad.id]) || CANTIDAD_MINIMA, tramos),
    }));

  const esPaquete = modo === "paquete";
  const lineasActivas = esPaquete ? lineasPaquetes : lineasTokens;

  const mensual = redondear2(lineasActivas.reduce((s, { linea }) => s + linea.importeMensual, 0));
  const unidades = lineasActivas.reduce((s, { linea }) => s + linea.cantidad, 0);
  const instalacion = lineasActivas.length > 0 ? INSTALACION : 0;

  const totales = {
    unidades,
    mensual,
    instalacion,
    primerPago: redondear2(mensual + instalacion),
  };

  // PEDIDO PARA EL BACKEND (Generar cotización / Pagar ahora)
  const construirPedido = () => {
    if (esPaquete) {
      const items = paquetes
        .filter((p) => (Number(cantPaquetes[p.id]) || 0) > 0)
        .map((p) => ({ productoId: p.id, cantidad: Number(cantPaquetes[p.id]) }));

      if (items.length === 0) {
        throw new Error("Indica cuántos clientes tendrás en al menos un paquete.");
      }

      return { items };
    }

    const items = plan.map((id) => ({
      productoId: id,
      cantidad: Number(cantidades[id]) || 0,
    }));

    if (items.length === 0) {
      throw new Error("Selecciona al menos un examen para continuar.");
    }

    if (items.some((i) => i.cantidad < CANTIDAD_MINIMA || i.cantidad > CANTIDAD_MAXIMA)) {
      throw new Error(`Cada examen debe tener entre ${CANTIDAD_MINIMA} y ${CANTIDAD_MAXIMA.toLocaleString()} exámenes.`);
    }

    return { items };
  };

  const firmaPedido = JSON.stringify([modo, cantPaquetes, plan, cantidades]);

  // PDF
  const descargarPDF = () => {
    if (lineasActivas.length === 0) {
      window.alert("Agrega al menos un servicio para generar la cotización.");
      return;
    }

    const lineas = esPaquete
      ? lineasPaquetes.map(({ paquete, linea }) => ({
          concepto: `${paquete.nombre} - ${paquete.usuarios} usuario${paquete.usuarios === 1 ? "" : "s"}`,
          cantidad: linea.cantidad,
          precio: paquete.mensual,
          total: linea.importeMensual,
        }))
      : lineasTokens.map(({ modalidad, linea }) => ({
          concepto: `${modalidad.codigo} - ${modalidad.nombre}`,
          cantidad: linea.cantidad,
          precio: linea.precioExamen,
          total: linea.importeMensual,
        }));

    descargarCotizacionPDF({
      cliente: nombreCliente,
      modo: esPaquete ? "paquete" : "tokens",
      lineas,
      mensual: totales.mensual,
      instalacion: totales.instalacion,
      inicial: totales.primerPago,
    });
  };

  return (
    <>
      <div className="contenido-calculadora">
        <main className="modalidades">
          <SelectorModoCompra modo={modo} onCambiarModo={setModo} />

          <DatosCotizacion
            nombreCliente={nombreCliente}
            onCambiarNombre={setNombreCliente}
            onDescargar={descargarPDF}
            deshabilitado={lineasActivas.length === 0}
          />

          {modo === "paquete" && (
            <SeccionPaquetes paquetes={paquetes} cantidades={cantPaquetes} onCambiarCantidad={cambiarCantPaquete} />
          )}

          {modo === "tokens" && (
            <>
              <TablasPreciosTokens modalidadesTokens={modalidadesTokens} tramos={tramos} />
              <SeccionTokens
                modalidadesTokens={modalidadesTokens}
                tramos={tramos}
                cantidades={cantidades}
                plan={plan}
                onCambiarCantidad={cambiarCantidad}
                onAlternarModalidad={alternarModalidad}
              />
            </>
          )}

          <GenerarCotizacion
            calculadora="hadria-venta-directa"
            moneda="PEN"
            construir={construirPedido}
            firma={firmaPedido}
            nombreSugerido={nombreCliente}
          />
        </main>

        <PanelResumen modo={modo} t={totales} />
      </div>

      <DetalleCompra
        modo={modo}
        lineasPaquetes={lineasPaquetes}
        lineasTokens={lineasTokens}
        t={totales}
        tramos={tramos}
      />
    </>
  );
}

export default PaginaVentaDirecta;
