import { IGV_PCT } from "../data/gphantomData";

// Redondeo "como Excel" (medio centavo hacia arriba)
export const redondear2 = (v) => Math.round((Number(v) + 1e-9) * 100) / 100;

export const usd = (v) =>
  "$" +
  redondear2(v).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const precioConIgv = (m) => redondear2(m.precio * (1 + IGV_PCT / 100));
export const precioFinal = (m) => redondear2(precioConIgv(m) + m.envio);
