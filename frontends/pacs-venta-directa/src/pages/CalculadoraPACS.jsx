import { useState } from "react";

import {
  modalidades,
  tramosDescuento,
  servidor,
  tiposAlmacenamiento,
  instalacion,
  codigosDescuento,
} from "../data/pacsData";

import {
  calcularSubtotalModalidad,
  calcularDescuento,
} from "../utils/formato";

import EncabezadoCalculadora from "../components/EncabezadoCalculadora";
import SeccionEstudios from "../components/SeccionEstudios";
import SeccionServidor from "../components/SeccionServidor";
import SeccionAlmacenamiento from "../components/SeccionAlmacenamiento";
import SeccionInstalacion from "../components/SeccionInstalacion";
import PanelResumen from "../components/PanelResumen";
import DetalleCotizacion from "../components/DetalleCotizacion";
import GenerarCotizacion from "../components/GenerarCotizacion";


function CalculadoraPACS() {

  // =========================================
  // CANTIDADES POR MODALIDAD
  // =========================================

  const [cantidades, setCantidades] = useState({
    petct: 0,
    mn: 0,
    mr: 0,
    tc: 0,
    mg: 0,
    eco: 0,
    rx: 0,
    otros: 0,
  });


  // =========================================
  // MODALIDADES MARCADAS (en el plan)
  // =========================================

  const [plan, setPlan] = useState([]);


  // =========================================
  // ALMACENAMIENTO ADICIONAL
  // =========================================

  const [incluyeAlmacenamiento, setIncluyeAlmacenamiento] =
    useState(false);

  const [tipoAlmacenamientoSeleccionado, setTipoAlmacenamientoSeleccionado] =
    useState("hot");


  // =========================================
  // CÓDIGO DE DESCUENTO (solo se guarda la clave)
  // =========================================

  const [claveCodigo, setClaveCodigo] = useState(null);


  // =========================================
  // CAMBIAR CANTIDAD DE UNA MODALIDAD
  // =========================================

  const cambiarCantidad = (id, valor) => {
    let nuevaCantidad = Number(valor);

    if (isNaN(nuevaCantidad) || nuevaCantidad < 0) {
      nuevaCantidad = 0;
    }

    if (nuevaCantidad > 50000) {
      nuevaCantidad = 50000;
    }

    setCantidades({
      ...cantidades,
      [id]: nuevaCantidad,
    });
  };

  // =========================================
// COLOR DEL SLIDER SEGÚN EL TRAMO
// =========================================

// =========================================
// OBTENER EL TRAMO SEGÚN LA CANTIDAD
// =========================================

const obtenerIndiceTramo = (cantidad) => {
  const valor = Number(cantidad);

  if (valor >= 2500) return 3;
  if (valor >= 1000) return 2;
  if (valor >= 500) return 1;

  return 0;
};

const obtenerClaseTramo = (cantidad) => {
  return `tramo-${obtenerIndiceTramo(cantidad)}`;
};
  // =========================================
  // MARCAR / DESMARCAR UNA MODALIDAD
  // -----------------------------------------
  // Al marcarla, si no tenía cantidad (o tenía
  // menos de 200), se inicializa en 200.
  // =========================================

  const alternarModalidad = (id) => {

    const yaEstaEnPlan = plan.includes(id);

    if (yaEstaEnPlan) {
      setPlan(
        plan.filter(
          (modalidad) => modalidad !== id
        )
      );

      return;
    }

    setPlan([
      ...plan,
      id,
    ]);

    const cantidadActual =
      Number(cantidades[id]) || 0;

    if (cantidadActual < 200) {
      setCantidades({
        ...cantidades,
        [id]: 200,
      });
    }
  };


  // =========================================
  // TOTAL DE ESTUDIOS *EN EL PLAN*
  // =========================================

  const totalEnPlan = modalidades.reduce(
    (total, modalidad) => {
      if (!plan.includes(modalidad.id)) {
        return total;
      }

      return (
        total +
        (Number(cantidades[modalidad.id]) || 0)
      );
    },
    0
  );

  const minimoCumplido = totalEnPlan >= 200;

  const estudiosFaltantes =
    totalEnPlan < 200
      ? 200 - totalEnPlan
      : 0;


  // =========================================
  // PAGO POR USO (precio por tramo, por modalidad)
  // =========================================

  const pagoPorUso = modalidades.reduce(
    (total, modalidad) => {
      if (!plan.includes(modalidad.id)) {
        return total;
      }

      const cantidad =
        Number(cantidades[modalidad.id]) || 0;

      return (
        total +
        calcularSubtotalModalidad(
          cantidad,
          modalidad,
          tramosDescuento
        )
      );
    },
    0
  );


  // =========================================
  // COSTO DEL SERVIDOR (anual)
  // =========================================

  const costoServidorAnual =
    servidor.mensual * 12;


  // =========================================
  // COSTO DEL ALMACENAMIENTO (anual)
  // =========================================

  const planAlmacenamientoActual =
    incluyeAlmacenamiento
      ? tiposAlmacenamiento[
          tipoAlmacenamientoSeleccionado
        ]
      : null;

  const costoAlmacenamientoAnual =
    planAlmacenamientoActual
      ? planAlmacenamientoActual.mensual * 12
      : 0;


  // =========================================
  // PAGO OBLIGATORIO (anual)
  // =========================================

  const pagoObligatorio =
    costoServidorAnual +
    instalacion +
    costoAlmacenamientoAnual;


  // =========================================
  // DESCUENTO (sobre el precio final)
  // -----------------------------------------
  // Solo aplica si se cumple el mínimo de 200
  // estudios en el plan.
  // =========================================

  const codigoActivo = claveCodigo
    ? codigosDescuento[claveCodigo]
    : null;

  const precioAntesDescuento =
    pagoPorUso + pagoObligatorio;

  const descuento = minimoCumplido
    ? calcularDescuento(
        codigoActivo,
        precioAntesDescuento
      )
    : 0;


  // =========================================
  // TOTAL PRIMER AÑO
  // =========================================

  const totalPrimerAnio =
    precioAntesDescuento - descuento;


  // =========================================
  // PEDIDO PARA EL BACKEND (Generar cotización / Pagar ahora)
  // =========================================

  const construirPedido = () => {
    const items = plan.map((id) => ({
      productoId: id,
      cantidad: Number(cantidades[id]) || 0,
    }));

    if (items.length === 0) {
      throw new Error("Selecciona al menos una modalidad para continuar.");
    }

    if (!minimoCumplido) {
      throw new Error(
        `El plan necesita al menos 200 estudios (faltan ${estudiosFaltantes}).`
      );
    }

    return {
      items,
      cupon: claveCodigo || "",
      opciones: {
        almacenamiento: incluyeAlmacenamiento
          ? tipoAlmacenamientoSeleccionado
          : null,
      },
    };
  };

  const firmaPedido = JSON.stringify([
    plan, cantidades, incluyeAlmacenamiento,
    tipoAlmacenamientoSeleccionado, claveCodigo,
  ]);


  // =========================================
  // RENDER
  // =========================================

  return (

    <div className="calculadora">

      <EncabezadoCalculadora />


      <div className="contenido-calculadora">

        <main className="modalidades">

          <SeccionEstudios
            modalidades={modalidades}
            tramosDescuento={tramosDescuento}
            cantidades={cantidades}
            plan={plan}
            onCambiarCantidad={cambiarCantidad}
            onAlternarModalidad={alternarModalidad}
            totalEnPlan={totalEnPlan}
            minimoCumplido={minimoCumplido}
            estudiosFaltantes={estudiosFaltantes}
            obtenerClaseTramo={obtenerClaseTramo}
          />

          <SeccionServidor
            servidor={servidor}
          />

          <SeccionAlmacenamiento
            tiposAlmacenamiento={tiposAlmacenamiento}
            incluyeAlmacenamiento={incluyeAlmacenamiento}
            onCambiarIncluyeAlmacenamiento={setIncluyeAlmacenamiento}
            tipoAlmacenamientoSeleccionado={tipoAlmacenamientoSeleccionado}
            onSeleccionarTipoAlmacenamiento={setTipoAlmacenamientoSeleccionado}
          />

          <SeccionInstalacion
            instalacion={instalacion}
          />

          <GenerarCotizacion
            calculadora="pacs-venta-directa"
            moneda="PEN"
            construir={construirPedido}
            firma={firmaPedido}
          />

        </main>

        <PanelResumen
          totalEnPlan={totalEnPlan}
          minimoCumplido={minimoCumplido}
          estudiosFaltantes={estudiosFaltantes}
          pagoPorUso={pagoPorUso}
          pagoObligatorio={pagoObligatorio}
          totalPrimerAnio={totalPrimerAnio}
          descuento={descuento}
          codigosDescuento={codigosDescuento}
          codigoActivo={codigoActivo}
          onAplicarCodigo={setClaveCodigo}
          onQuitarCodigo={() => setClaveCodigo(null)}
        />

      </div>


      <DetalleCotizacion
        modalidades={modalidades}
        tramosDescuento={tramosDescuento}
        cantidades={cantidades}
        plan={plan}
        servidor={servidor}
        incluyeAlmacenamiento={incluyeAlmacenamiento}
        tiposAlmacenamiento={tiposAlmacenamiento}
        tipoAlmacenamientoSeleccionado={tipoAlmacenamientoSeleccionado}
        instalacion={instalacion}
        pagoObligatorio={pagoObligatorio}
        descuento={descuento}
        codigoActivo={codigoActivo}
        totalPrimerAnio={totalPrimerAnio}
      />

    </div>

  );

}

export default CalculadoraPACS;