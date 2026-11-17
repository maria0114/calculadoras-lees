// =========================================================
// FORMATO Y CÁLCULO — CALCULADORA PARA DISTRIBUIDORES
// =========================================================


// =========================================================
// REDONDEO "COMO EXCEL" (medio centavo hacia arriba)
// -----------------------------------------------------
// Evita que montos que caen justo en medio centavo
// (ej. 0.595 → 0.60) se redondeen hacia abajo por el error
// de decimales del computador.
// =========================================================

export function redondear2(valor) {
  return Math.round((Number(valor) + 1e-9) * 100) / 100;
}


// =========================================================
// FORMATO DE MONEDA
// =========================================================

export function formatoMoneda(valor) {
  return redondear2(valor).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}


// =========================================================
// TRAMOS
// =========================================================

export function obtenerIndiceTramo(cantidad, tramos) {

  if (cantidad <= 0) {
    return 0;
  }

  const indiceEncontrado = tramos.findIndex(
    (tramo) =>
      cantidad >= tramo.min && cantidad <= tramo.max
  );

  if (indiceEncontrado !== -1) {
    return indiceEncontrado;
  }

  const ultimoIndice = tramos.length - 1;

  if (cantidad > tramos[ultimoIndice].max) {
    return ultimoIndice;
  }

  return 0;
}

export function obtenerTramo(cantidad, tramos) {
  return tramos[obtenerIndiceTramo(cantidad, tramos)];
}


// =========================================================
// CUPÓN
// -----------------------------------------------------
// Devuelve el porcentaje del cupón, o null si el código está
// vacío o no existe. No distingue mayúsculas/minúsculas ni
// espacios.
// =========================================================

export function buscarCupon(codigo, cupones) {
  const limpio = (codigo || "").trim().toUpperCase();

  if (!limpio) {
    return null;
  }

  return Object.prototype.hasOwnProperty.call(cupones, limpio)
    ? cupones[limpio]
    : null;
}


// =========================================================
// TOKENS — PRECIO DISTRIBUIDOR
// -----------------------------------------------------
// = mejor precio B2B del examen (el del último tramo) menos el
// descuento. Se calcula en centavos enteros para no arrastrar
// errores de decimales. Ej. PET Scan con 30%: 1.20 → 0.84
// =========================================================

export function calcularPrecioDistribuidor(
  modalidad,
  descuentoPct
) {
  const precios = modalidad.preciosPorTramoB2B;
  const mejorPrecio = precios[precios.length - 1];
  const centavos = Math.round(mejorPrecio * 100);

  return (centavos * (100 - descuentoPct)) / 10000;
}


// =========================================================
// TOKENS — UNA LÍNEA (un tipo de examen)
// -----------------------------------------------------
// "cantidadMensual" = exámenes al mes de ese tipo.
//  1. Precio sugerido B2B (según el tramo de esa cantidad)
//  2. Precio de venta: el que ELIGE el distribuidor. Si no
//     eligió ninguno, se usa el sugerido.
//  3. Precio distribuidor (con el descuento del cupón)
//  4. Ganancia del centro por examen = (2) − (3)
//  5. Ganancia mensual = (4) × cantidad
//  6. Ganancia anual = (5) × 12
// =========================================================

export function calcularLineaToken(
  modalidad,
  cantidadMensual,
  tramos,
  descuentoPct,
  precioVentaElegido
) {
  const cantidad = Number(cantidadMensual) || 0;

  const indiceTramo = obtenerIndiceTramo(cantidad, tramos);

  const precioSugerido = modalidad.preciosPorTramoB2B[indiceTramo];

  // Si el campo está vacío o no es un número, se usa el sugerido
  const elegido = parseFloat(precioVentaElegido);

  const precioVenta =
    Number.isFinite(elegido) && elegido >= 0
      ? elegido
      : precioSugerido;

  const precioDistribuidor = calcularPrecioDistribuidor(
    modalidad,
    descuentoPct
  );

  const gananciaPorExamen = precioVenta - precioDistribuidor;

  return {
    cantidad,
    indiceTramo,
    precioSugerido,
    precioVenta,
    precioDistribuidor,
    gananciaPorExamen,
    ingresoClienteMensual: cantidad * precioVenta,
    costoMensual: cantidad * precioDistribuidor,
    gananciaMensual: cantidad * gananciaPorExamen,
    gananciaAnual: cantidad * gananciaPorExamen * 12,
  };
}


// =========================================================
// PAQUETES
// -----------------------------------------------------
// La ganancia del centro es el margen (el % del cupón) sobre
// el precio del paquete, por cliente y por mes. Lo anual
// multiplica por 12.
// =========================================================

export function calcularGananciaPaquete(
  paquete,
  clientes,
  margenPct
) {
  const n = Number(clientes) || 0;

  const gananciaPorCliente = (paquete.mensual * margenPct) / 100;

  return {
    clientes: n,
    gananciaPorCliente,
    gananciaAnualPorCliente: gananciaPorCliente * 12,
    facturacionMensual: paquete.mensual * n,
    gananciaMensual: gananciaPorCliente * n,
    gananciaAnual: gananciaPorCliente * n * 12,
  };
}
