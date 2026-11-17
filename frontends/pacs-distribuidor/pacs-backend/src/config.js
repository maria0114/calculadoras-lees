function requerida(nombre) {
  const v = process.env[nombre];
  if (!v) throw new Error(`Falta la variable de entorno ${nombre}`);
  return v;
}

export const config = {
  port: Number(process.env.PORT || 3000),
  mpAccessToken: requerida("MP_ACCESS_TOKEN"),
  mpWebhookSecret: requerida("MP_WEBHOOK_SECRET"),
  publicApiUrl: requerida("PUBLIC_API_URL").replace(/\/$/, ""),
  frontendUrl: requerida("FRONTEND_URL").replace(/\/$/, ""),
};
