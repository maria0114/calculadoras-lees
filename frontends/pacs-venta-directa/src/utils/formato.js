// =========================================================
// UTILIDADES DE FORMATO Y CÁLCULO
// =========================================================


// =========================================================
// FORMATO DE MONEDA
// =========================================================

export function formatoMoneda(valor) {
  return Number(valor).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}


// =========================================================
// ÍNDICE DEL TRAMO QUE CORRESPONDE A UNA CANTIDAD
// -----------------------------------------------------
// Este índice se usa para buscar el precio exacto en
// "preciosPorTramo" de cada modalidad.
// - Cantidad menor al primer tramo (200) → índice 0.
// - Cantidad mayor al último tramo (5,000) → último
//   índice.
// =========================================================

export function obtenerIndiceTramo(cantidad, tramosDescuento) {

  if (cantidad <= 0) {
    return 0;
  }

  const indiceEncontrado = tramosDescuento.findIndex(
    (tramo) =>
      cantidad >= tramo.min && cantidad <= tramo.max
  );

  if (indiceEncontrado !== -1) {
    return indiceEncontrado;
  }

  const ultimoIndice = tramosDescuento.length - 1;

  if (cantidad > tramosDescuento[ultimoIndice].max) {
    return ultimoIndice;
  }

  return 0;
}


// =========================================================
// TRAMO COMPLETO (min, max, etiqueta) QUE CORRESPONDE
// A UNA CANTIDAD
// =========================================================

export function obtenerTramoDescuento(cantidad, tramosDescuento) {
  const indice = obtenerIndiceTramo(
    cantidad,
    tramosDescuento
  );

  return tramosDescuento[indice];
}


// =========================================================
// PRECIO UNITARIO DE UNA MODALIDAD SEGÚN LA CANTIDAD
// -----------------------------------------------------
// Busca el índice del tramo y devuelve el precio real
// de "preciosPorTramo" en esa posición.
// =========================================================

export function calcularPrecioUnitario(
  cantidad,
  modalidad,
  tramosDescuento
) {
  const indice = obtenerIndiceTramo(
    cantidad,
    tramosDescuento
  );

  return modalidad.preciosPorTramo[indice];
}


// =========================================================
// SUBTOTAL DE UNA MODALIDAD (cantidad × precio del
// tramo correspondiente)
// =========================================================

export function calcularSubtotalModalidad(
  cantidad,
  modalidad,
  tramosDescuento
) {
  const precioUnitario = calcularPrecioUnitario(
    cantidad,
    modalidad,
    tramosDescuento
  );

  return cantidad * precioUnitario;
}
// =========================================================
// CÓDIGOS DE DESCUENTO
// =========================================================

export function buscarCodigoDescuento(texto, codigosDescuento) {
  const clave = texto.trim().toUpperCase();

  if (!clave) {
    return { ok: false, error: "Ingresa un código." };
  }

  const codigo = codigosDescuento[clave];

  if (!codigo) {
    return { ok: false, error: "El código no es válido." };
  }

  if (
    codigo.vence &&
    new Date() > new Date(`${codigo.vence}T23:59:59`)
  ) {
    return { ok: false, error: "Este código ya venció." };
  }

  return { ok: true, clave };
}

export function calcularDescuento(codigo, precioFinal) {
  if (!codigo) return 0;

  const descuento =
    codigo.tipo === "porcentaje"
      ? (precioFinal * codigo.valor) / 100
      : codigo.valor;

  // Nunca descontar más de lo que se está cobrando
  return Math.round(Math.min(descuento, precioFinal) * 100) / 100;
}