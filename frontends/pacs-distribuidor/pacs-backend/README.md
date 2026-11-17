# Backend PACS Distribuidores + Mercado Pago

Node 20+ · Express · SQLite · Checkout Pro (Mercado Pago Perú, soles).

## Flujo
1. En la calculadora el distribuidor elige exámenes y cantidades y pulsa **Pagar ahora**.
2. El frontend hace `POST /api/pedidos`. El servidor **recalcula el total** con los precios de la BD y el cupón, guarda el pedido (`pendiente`) y crea la preferencia en Mercado Pago.
3. El frontend redirige a `initPoint` (Mercado Pago).
4. Mercado Pago avisa a `POST /api/mercadopago/webhook` (firma verificada). El servidor consulta el pago a MP y marca el pedido `pagado` solo si el monto y la moneda coinciden.
5. El usuario vuelve a `FRONTEND_URL/pago/resultado?pedido=<id>` y el frontend consulta `GET /api/pedidos/:id`.

## Puesta en marcha
```bash
cp .env.example .env        # completa los valores
npm install                 # instala express (+ better-sqlite3 si compila en tu equipo)
npm run db:init             # crea data/pacs.db con tablas, precios y cupones
npm run dev
npm test
```
Para probar el webhook en local expón el puerto con ngrok/cloudflared y pon esa URL en `PUBLIC_API_URL`.
En el panel de Mercado Pago: Tus integraciones → Webhooks → evento **Pagos** → URL `https://TU-URL/api/mercadopago/webhook`; copia la clave secreta a `MP_WEBHOOK_SECRET`. Usa credenciales y usuarios de prueba antes de pasar a producción.

## SQLite
La base es un archivo (`data/pacs.db`, o la ruta de `DATABASE_FILE`). El código usa `better-sqlite3` si está instalado y, si no, el `node:sqlite` que trae Node 22.13+; la API es la misma. Si tu otro proyecto usa `better-sqlite3`, puedes apuntar `DATABASE_FILE` al mismo archivo o usar uno aparte (recomendado). Haz copia de seguridad del archivo `.db` (y de sus `-wal`/`-shm`).

## Endpoints
| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/catalogo` | Exámenes y precios por tramo |
| POST | `/api/cupones/validar` `{codigo}` | Valida cupón → `{valido, porcentaje}` |
| POST | `/api/pedidos` | Crea pedido + preferencia → `{pedidoId, total, initPoint}` |
| GET | `/api/pedidos/:id` | Estado del pedido |
| POST | `/api/mercadopago/webhook` | Notificaciones de MP |

`POST /api/pedidos`:
```json
{ "distribuidor": { "nombre": "Clínica San Martín", "email": "pagos@clinica.pe" },
  "cupon": "CUPON30",
  "items": [ { "examenId": "petct", "cantidad": 600 }, { "examenId": "rx", "cantidad": 300 } ] }
```

## Botón "Pagar ahora" en el frontend
```jsx
const pagarAhora = async () => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/pedidos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      distribuidor: { nombre, email },
      cupon: codigoCupon,
      items: plan.map((id) => ({ examenId: id, cantidad: cantidades[id] })),
    }),
  });
  const data = await res.json();
  if (!res.ok) return alert(data.error);
  window.location.href = data.initPoint; // → Mercado Pago
};
```
Los `id` de examen del frontend deben coincidir con los de la BD (`petct, mn, mr, tc, mg, eco, rx, otros`, ya son los mismos).

## Reglas de seguridad ya aplicadas
- El precio nunca viene del navegador: se recalcula en el servidor.
- Webhook con firma HMAC (`x-signature`) y consulta del pago directo a la API de MP.
- Idempotente: un pago = una fila (`pagos.mp_payment_id` único); un pedido pagado no vuelve a rechazado.
- Si el monto pagado no coincide con el pedido, queda en `revision`.
- Nunca subas `.env` al repositorio.

## Pendiente (según tu negocio)
Qué se entrega al pagar (acreditar saldo de tokens, activar cuenta, enviar correo/factura) va en `src/pagos.js`, justo cuando el pedido pasa a `pagado`.
