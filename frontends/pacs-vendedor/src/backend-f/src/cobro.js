// Decide en qué moneda y por cuánto se cobra en Mercado Pago.
import { config } from "./config.js";
import { fallo, redondear } from "./reglas/comun.js";

export function resolverCobro(moneda, totalCent) {
  if (moneda !== "USD") {
    return { monedaCobro: moneda, totalCobroCent: totalCent, tipoCambio: null };
  }

  if (config.cobrarEnUsd) {
    return { monedaCobro: "USD", totalCobroCent: totalCent, tipoCambio: null };
  }

  if (!config.tipoCambioUsdPen) {
    throw fallo("Falta configurar TIPO_CAMBIO_USD_PEN para cobrar en soles.", 500);
  }

  return {
    monedaCobro: "PEN",
    totalCobroCent: redondear(totalCent * config.tipoCambioUsdPen),
    tipoCambio: config.tipoCambioUsdPen,
  };
}
