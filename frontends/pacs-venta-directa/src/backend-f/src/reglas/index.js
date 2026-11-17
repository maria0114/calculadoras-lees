// Motor de cálculo: carga la calculadora, su catálogo y su cupón desde la BD
// y delega en la regla que le corresponde.
import { db } from "../db.js";
import { fallo } from "./comun.js";
import { calcularTokensPaquetes } from "./tokens.js";
import { calcularVentaDirectaPacs } from "./ventaDirectaPacs.js";
import { calcularGphantom } from "./gphantom.js";
import { calcularHadriaVentaDirecta } from "./ventaDirectaHadria.js";

const REGLAS = {
  tokens: calcularTokensPaquetes,
  tokens_paquetes: calcularTokensPaquetes,
  venta_directa_pacs: calcularVentaDirectaPacs,
  gphantom: calcularGphantom,
  hadria_venta_directa: calcularHadriaVentaDirecta,
};

// Las reglas que usan cupón (GPhantom y Hadria venta directa no).
const USA_CUPON = new Set(["tokens", "tokens_paquetes", "venta_directa_pacs"]);

export function obtenerCalculadora(id) {
  const fila = db.prepare("SELECT * FROM calculadoras WHERE id = ? AND activo = 1").get(String(id));
  if (!fila) throw fallo("Calculadora no encontrada.", 404);
  return { ...fila, params: JSON.parse(fila.params) };
}

export function obtenerProductos(calculadoraId) {
  const filas = db.prepare(
    "SELECT id, categoria, nombre, datos FROM productos WHERE calculadora_id = ? AND activo = 1"
  ).all(calculadoraId);

  return new Map(filas.map((f) => [f.id, { id: f.id, categoria: f.categoria, nombre: f.nombre, datos: JSON.parse(f.datos) }]));
}

// Devuelve { codigo, tipo, valor } o null (vacío / inexistente / vencido / inactivo).
export function buscarCupon(calculadoraId, codigo, ahora = new Date()) {
  const limpio = String(codigo ?? "").trim().toUpperCase();
  if (!limpio) return null;

  const fila = db.prepare(
    "SELECT codigo, tipo, valor, vence_en FROM cupones WHERE calculadora_id = ? AND codigo = ? AND activo = 1"
  ).get(calculadoraId, limpio);

  if (!fila) return null;
  // El cupón vale hasta el final del día de vencimiento, hora de Perú (UTC-5).
  if (fila.vence_en && ahora > new Date(`${fila.vence_en}T23:59:59-05:00`)) return null;

  return { codigo: fila.codigo, tipo: fila.tipo, valor: Number(fila.valor) };
}

// items: [{ productoId, cantidad }]   opciones: { almacenamiento: 'hot'|'cold'|null } (venta directa PACS)
export function calcularPedido(calc, { items, cupon: codigoCupon, opciones }) {
  const regla = REGLAS[calc.regla];
  if (!regla) throw fallo("Regla de cálculo desconocida.", 500);

  let cupon = null;
  if (USA_CUPON.has(calc.regla) && String(codigoCupon ?? "").trim() !== "") {
    cupon = buscarCupon(calc.id, codigoCupon);
    if (!cupon) throw fallo("Cupón no válido o vencido.");
  }

  const resultado = regla({ calc, productos: obtenerProductos(calc.id), items, cupon, opciones });

  if (resultado.totalCent <= 0) throw fallo("Total no válido.");

  return { ...resultado, cupon };
}
