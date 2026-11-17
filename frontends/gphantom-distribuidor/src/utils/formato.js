import { IGV_PCT } from "../data/gphantomData";

// Redondeo "como Excel" (medio centavo hacia arriba)
export const redondear2 = (v) => Math.round((Number(v) + 1e-9) * 100) / 100;

export const usd = (v) =>
  "$" +
  redondear2(v).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Devuelve los datos del cupón o null si está vacío / no existe
export function buscarCupon(codigo, cupones) {
  const limpio = (codigo || "").trim().toUpperCase();
  if (!limpio) return null;
  return Object.prototype.hasOwnProperty.call(cupones, limpio)
    ? cupones[limpio]
    : null;
}

export const precioConIgv = (m) => redondear2(m.precio * (1 + IGV_PCT / 100));
export const precioFinal = (m) => redondear2(precioConIgv(m) + m.envio);

// Ganancias por unidad = % sobre el precio sin IGV
export const gananciaVendedor = (m, c) => redondear2((m.precio * c.vendedor) / 100);
export const gananciaEmpresa = (m, c) => redondear2((m.precio * c.empresa) / 100);
