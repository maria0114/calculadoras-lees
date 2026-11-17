// =========================================================
// PÁGINA DEL DISTRIBUIDOR
// -----------------------------------------------------
// PACS solo vende por tokens (exámenes sueltos): qué exámenes
// vendes y cuántos al mes.
//
// El porcentaje de descuento lo define el CUPÓN que se ingrese;
// sin cupón se usa el estándar (ver distribuidorData).
// =========================================================

import { useState } from "react";

import {
  modalidadesTokens,
  tramos,
  cuponesDistribuidor,
  descuentoBaseDistribuidorPct,
  nivelesCartera,
} from "../data/distribuidorData";

import {
  buscarCupon,
  calcularLineaToken,
} from "../utils/distribuidorFormato";

import { crearCotizacionTokens } from "../services/api";

import SeccionCuponDistribuidor from "../components/SeccionCuponDistribuidor";
import TablasPreciosTokens from "../components/TablasPreciosTokens";
import SeccionTokensDistribuidor from "../components/SeccionTokensDistribuidor";
import SeccionCarteraTokens from "../components/SeccionCarteraTokens";
import SeccionGenerarCotizacion from "../components/SeccionGenerarCotizacion";
import PanelResumenDistribuidor from "../components/PanelResumenDistribuidor";
import DetalleDistribuidor from "../components/DetalleDistribuidor";


const cantidadesIniciales = Object.fromEntries(
  modalidadesTokens.map((modalidad) => [modalidad.id, 0])
);

function PaginaDistribuidor() {

  // =========================================
  // COTIZACIÓN (se genera en el backend)
  // =========================================

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [cargando, setCargando] = useState(false);
  const [errorCotizacion, setErrorCotizacion] = useState("");
  const [cotizacion, setCotizacion] = useState(null);

  // Si el usuario cambia algo, la cotización anterior ya no vale.
  const limpiarCotizacion = () => {
    setCotizacion(null);
    setErrorCotizacion("");
  };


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
  // TOKENS: exámenes marcados y cantidades (al mes)
  // =========================================

  const [cantidades, setCantidades] =
    useState(cantidadesIniciales);

  const [plan, setPlan] = useState([]);

  const cambiarCantidad = (id, valor) => {
    limpiarCotizacion();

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
    limpiarCotizacion();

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
  // GENERAR COTIZACIÓN DE TOKENS
  // =========================================

  const generarCotizacion = async () => {
    limpiarCotizacion();

    if (plan.length === 0) {
      setErrorCotizacion("Selecciona al menos un examen para continuar.");
      return;
    }

    const tokens = modalidadesTokens
      .filter((modalidad) => plan.includes(modalidad.id))
      .map((modalidad) => ({
        modalidad: modalidad.id,
        cantidad: Number(cantidades[modalidad.id]) || 0,
      }));

    if (tokens.some((t) => t.cantidad < 200 || t.cantidad > 5000)) {
      setErrorCotizacion(
        "Cada examen seleccionado debe tener entre 200 y 5,000 exámenes."
      );
      return;
    }

    if (estadoCupon === "invalido") {
      setErrorCotizacion("El cupón ingresado no es válido.");
      return;
    }

    if (nombre.trim().length < 2) {
      setErrorCotizacion("Escribe tu nombre o razón social.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorCotizacion("Escribe un correo electrónico válido.");
      return;
    }

    setCargando(true);

    try {
      const resultado = await crearCotizacionTokens({
        distribuidor: { nombre: nombre.trim(), email: email.trim() },
        tokens,
        cupon: estadoCupon === "valido" ? codigoCupon.trim().toUpperCase() : "",
      });

      setCotizacion(resultado);

    } catch (error) {
      setErrorCotizacion(
        error.message || "No se pudo generar la cotización."
      );

    } finally {
      setCargando(false);
    }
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
  // RENDER
  // =========================================

  return (

    <>

      <div className="contenido-calculadora">

        <main className="modalidades">

          <SeccionCuponDistribuidor
            codigoCupon={codigoCupon}
            onCambiarCodigoCupon={(valor) => {
              setCodigoCupon(valor);
              limpiarCotizacion();
            }}
            estadoCupon={estadoCupon}
            descuentoPct={descuentoPct}
            descuentoBasePct={descuentoBaseDistribuidorPct}
          />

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

              <SeccionGenerarCotizacion
                nombre={nombre}
                email={email}
                onCambiarNombre={setNombre}
                onCambiarEmail={setEmail}
                onGenerar={generarCotizacion}
                cargando={cargando}
                error={errorCotizacion}
                cotizacion={cotizacion}
              />

          </>

        </main>

        <PanelResumenDistribuidor
          descuentoPct={descuentoPct}
          totalesTokens={totalesTokens}
        />

      </div>

      <DetalleDistribuidor
        descuentoPct={descuentoPct}
        lineasTokens={lineasTokens}
        totalesTokens={totalesTokens}
      />

    </>

  );

}

export default PaginaDistribuidor;
