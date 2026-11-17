// =========================================================
// FORMATO Y CÁLCULO — CALCULADORA PARA DISTRIBUIDORES
// =========================================================


// =========================================================
// REDONDEO "COMO EXCEL" (medio centavo se aleja de cero)
// -----------------------------------------------------
// Evita que montos que caen justo en medio centavo
// (ej. 0.595 → 0.60) se redondeen hacia abajo por el error
// de decimales del computador.
// =========================================================

export function redondear2(valor) {
  const n = Number(valor) || 0;
  const signo = n < 0 ? -1 : 1;
  return (signo * Math.round((Math.abs(n) + 1e-9) * 100)) / 100;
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
// = precio del primer tramo (200 - 499) menos el descuento del
// cupón. Se calcula en centavos enteros para no arrastrar
// errores de decimales. Ej. PET/CT con 30%: 3.33 → 2.331
// =========================================================


export function calcularPrecioDistribuidor(
  modalidad,
  descuentoPct,
  indiceTramo
) {
  const precioBase = Number(
    modalidad.preciosPorTramoB2B[indiceTramo]
  ) || 0;

  const descuento = Math.min(
    100,
    Math.max(0, Number(descuentoPct) || 0)
  );

  return redondear2(
    precioBase * (1 - descuento / 100)
  );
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

  // Identificar el tramo según la cantidad de exámenes.
  const indiceTramo = obtenerIndiceTramo(cantidad, tramos);

  // Precio B2B del tramo correspondiente.
  const precioSugerido =
    modalidad.preciosPorTramoB2B[indiceTramo];

  // Precio elegido por el distribuidor.
  const elegido = parseFloat(precioVentaElegido);

  const precioVenta =
    Number.isFinite(elegido) && elegido >= 0
      ? elegido
      : precioSugerido;

  // Precio distribuidor del mismo tramo, con cupón aplicado.
  const precioDistribuidor = calcularPrecioDistribuidor(
    modalidad,
    descuentoPct,
    indiceTramo
  );

  const gananciaPorExamen = redondear2(
    precioVenta - precioDistribuidor
  );

  const ingresoClienteMensual = redondear2(
    cantidad * precioVenta
  );

  const costoMensual = redondear2(
    cantidad * precioDistribuidor
  );

  const gananciaMensual = redondear2(
    ingresoClienteMensual - costoMensual
  );

  const gananciaAnual = redondear2(
    gananciaMensual * 12
  );

  return {
    cantidad,
    indiceTramo,
    precioSugerido,
    precioVenta,
    precioDistribuidor,
    gananciaPorExamen,
    ingresoClienteMensual,
    costoMensual,
    gananciaMensual,
    gananciaAnual,
  };
}


// =========================================================
// FORMATO DE SOLES CON SIGNO (ganancias pueden ser negativas)
// =========================================================

export function formatoSoles(valor) {
  const r = redondear2(valor);
  const texto = formatoMoneda(Math.abs(r));
  return r < 0 ? `-S/ ${texto}` : `S/ ${texto}`;
}
