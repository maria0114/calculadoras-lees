function requerida(nombre) {
  const v = process.env[nombre];
  if (!v) throw new Error(`Falta la variable de entorno ${nombre}`);
  return v;
}

// Orígenes permitidos de los frontends (separados por coma). El primero es el de respaldo.
const frontends = (process.env.FRONTEND_URLS || requerida("FRONTEND_URL"))
  .split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);

export const config = {
  port: Number(process.env.PORT || 3000),
  mpAccessToken: requerida("MP_ACCESS_TOKEN"),
  mpWebhookSecret: requerida("MP_WEBHOOK_SECRET"),
  publicApiUrl: requerida("PUBLIC_API_URL").replace(/\/$/, ""),
  frontendUrls: frontends,

  // GPhantom se cotiza en dólares. true = se cobra en USD; false = se convierte a soles.
  cobrarEnUsd: process.env.MP_COBRAR_EN_USD !== "false",
  tipoCambioUsdPen: Number(process.env.TIPO_CAMBIO_USD_PEN) || null,
};
