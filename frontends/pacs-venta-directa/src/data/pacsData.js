// =========================================================
// DATOS DE LA CALCULADORA PACS
// -----------------------------------------------------
// Todos los precios y reglas de negocio viven aquí.
// Estos son los precios oficiales de "Venta Directa"
// que confirmó el supervisor.
// =========================================================


// =========================================================
// TRAMOS DE CANTIDAD
// -----------------------------------------------------
// Los mismos 4 tramos para todas las modalidades. El
// precio de cada modalidad en cada tramo se define en
// "preciosPorTramo" (mismo orden: índice 0 = primer
// tramo, índice 3 = último tramo).
// =========================================================

export const tramosDescuento = [
  {
    min: 200,
    max: 499,
    etiqueta: "200 - 499 exámenes",
  },
  {
    min: 500,
    max: 999,
    etiqueta: "500 - 999 exámenes",
  },
  {
    min: 1000,
    max: 2499,
    etiqueta: "1,000 - 2,499 exámenes",
  },
  {
    min: 2500,
    max: 5000,
    etiqueta: "2,500 - 5,000 exámenes",
  },
];


// =========================================================
// MODALIDADES
// -----------------------------------------------------
// "preciosPorTramo" trae el precio exacto por examen
// para cada uno de los 4 tramos de arriba, en el mismo
// orden. Ya no es un precio base con % de descuento —
// son los precios reales de la tabla oficial.
// =========================================================

export const modalidades = [
  {
    id: "petct",
    nombre: "PET/CT",
    codigo: "PET-CT",
    preciosPorTramo: [3.33, 2.96, 2.59, 2.22],
  },
  {
    id: "mn",
    nombre: "Medicina Nuclear",
    codigo: "MN",
    preciosPorTramo: [2.90, 2.55, 2.25, 1.95],
  },
  {
    id: "mr",
    nombre: "Resonancia Magnética",
    codigo: "MR",
    preciosPorTramo: [2.70, 2.40, 2.10, 1.80],
  },
  {
    id: "tc",
    nombre: "Tomografía Computarizada",
    codigo: "TC",
    preciosPorTramo: [2.25, 2.00, 1.75, 1.50],
  },
  {
    id: "mg",
    nombre: "Mamografía",
    codigo: "MG",
    preciosPorTramo: [2.20, 2.00, 1.80, 1.60],
  },
  {
    id: "eco",
    nombre: "Ecografía",
    codigo: "ECO",
    preciosPorTramo: [1.12, 1.00, 0.87, 0.74],
  },
  {
    id: "rx",
    nombre: "Rayos X",
    codigo: "RX",
    preciosPorTramo: [0.90, 0.80, 0.70, 0.60],
  },
  {
    id: "otros",
    nombre: "Otros",
    codigo: "OTR",
    preciosPorTramo: [0.85, 0.76, 0.66, 0.56],
  },
];


// =========================================================
// SERVIDOR
// -----------------------------------------------------
// Ya no es una elección entre propio/compartido — según
// confirmó el supervisor, ahora es un único servidor
// compartido, fijo y obligatorio para todos.
// =========================================================

export const servidor = {
  id: "compartido",
  nombre: "Servidor compartido",
  descripcion: "Obligatorio para todas las clínicas.",
  mensual: 190.00,
};


// =========================================================
// ALMACENAMIENTO ADICIONAL
// -----------------------------------------------------
// Por defecto, las imágenes se borran a los 3 meses.
// Si el cliente quiere conservarlas, elige UNO de estos
// dos planes, con cobro MENSUAL.
// =========================================================

export const tiposAlmacenamiento = {
  hot: {
    id: "hot",
    nombre: "Storage Hot",
    capacidad: "256 GB",
    mensual: 260.00,
  },
  cold: {
    id: "cold",
    nombre: "Storage Cold",
    capacidad: "1 TB",
    mensual: 460.00,
  },
};


// =========================================================
// INSTALACIÓN (pago único, obligatorio)
// =========================================================

export const instalacion = 350;

/// =========================================================
// CÓDIGOS DE DESCUENTO
// -----------------------------------------------------
// Se aplican sobre el precio final (pago por uso + pagos
// obligatorios) y solo si el plan llega a 200 estudios.
//
// tipo:  "porcentaje" (valor = %)  o  "monto" (valor = S/)
// vence: opcional, formato "AAAA-MM-DD"
//
// IMPORTANTE: la clave del objeto debe ir en MAYÚSCULAS y
// ser igual al campo "codigo".
// =========================================================

export const codigosDescuento = {
  PACS5: {
    codigo: "PACS5",
    descripcion: "5% de descuento sobre el total",
    tipo: "porcentaje",
    valor: 5,
  },
  PACS10: {
    codigo: "PACS10",
    descripcion: "10% de descuento sobre el total",
    tipo: "porcentaje",
    valor: 10,
    vence: "2026-12-31",
  },
  PACS15: {
    codigo: "PACS15",
    descripcion: "15% de descuento sobre el total",
    tipo: "porcentaje",
    valor: 15,
    vence: "2026-12-31",
  },
}