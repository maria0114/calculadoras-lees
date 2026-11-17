# Backend único — 9 calculadoras + Mercado Pago

Node 20+ (mejor 22.13+) · Express · SQLite · Checkout Pro de Mercado Pago.
Una sola base de datos, un solo servidor y un solo webhook para:

| Calculadora (`id`) | Moneda | Qué se cobra |
|---|---|---|
| `pacs-distribuidor` | S/ | exámenes × (precio tramo 200–499 − cupón) |
| `pacs-vendedor` | S/ | exámenes × (precio último tramo − 15% o cupón) |
| `pacs-venta-directa` | S/ | exámenes por tramo + servidor×12 + instalación + almacenamiento − código |
| `gphantom-distribuidor` / `-vendedor` / `-venta-directa` | **US$** | precio + IGV 18% + envío, por unidad |
| `hadria-distribuidor` | S/ | tokens (último tramo − cupón) o **un paquete con pago semestral/anual** (`opciones.periodo`; semestral solo cupón 10%, anual solo 20%) |
| `hadria-venta-directa` | S/ | tokens (precio del tramo según cantidad) o paquetes (mensual × clientes) + instalación S/ 190 (primer pago). Sin cupón |
| `hadria-vendedor` | S/ | tokens por rangos hasta 99,999 exámenes o paquetes; costo por examen redondeado a céntimos; cupones hasta 15% |

## Puesta en marcha
```bash
cp .env.example .env     # completa los valores
npm install
npm run db:init          # crea data/pacs.db con catálogos y cupones
npm run dev              # o: npm start
npm test
```
> Si ya tenías `data/pacs.db` de la versión anterior (solo PACS), **bórrala** antes de `db:init`: la estructura cambió.

## Flujo "Pagar ahora"
1. El frontend llama `POST /api/calculadoras/:id/pedidos`.
2. El servidor **recalcula el total** con el catálogo de la BD (nunca confía en montos del navegador), guarda el pedido y crea el pago en Mercado Pago con **un solo ítem** por el total (los descuentos cuadran al céntimo).
3. Devuelve `initPoint`; el frontend redirige ahí.
4. Mercado Pago avisa a `POST /api/mercadopago/webhook` (firma HMAC verificada). El servidor consulta el pago a MP y marca el pedido `pagado` solo si **monto y moneda** coinciden; si no, queda en `revision`.
5. El usuario vuelve a `<tu-front>/pago/resultado?pedido=<id>` y se consulta `GET /api/pedidos/:id`.

## Endpoints
| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/calculadoras` | Lista de calculadoras |
| GET | `/api/calculadoras/:id/catalogo` | Productos y precios |
| POST | `/api/calculadoras/:id/cupones/validar` `{codigo}` | → `{valido, tipo, valor}` |
| POST | `/api/calculadoras/:id/pedidos` | Crea pedido + pago → `{pedidoId, codigo, subtotal, descuento, total, estado, initPoint, lineas}` |
| GET | `/api/pedidos/:id` | Estado del pedido |
| POST | `/api/mercadopago/webhook` | Notificaciones de MP (una sola URL para todas) |

Cuerpo de `POST .../pedidos`:
```json
{ "cliente": { "nombre": "Clínica Sur", "email": "pagos@clinica.pe" },
  "cupon": "CUPON30",
  "origen": "http://localhost:5173",
  "items": [ { "productoId": "petct", "cantidad": 600 } ],
  "opciones": { "almacenamiento": "hot" } }
```
- `productoId`: el mismo `id` que usa cada calculadora (exámenes, paquetes o, en GPhantom, el nombre en minúsculas con guiones: `gphantom-breast`).
- `opciones.almacenamiento` (`hot` | `cold`) solo en `pacs-venta-directa`.
- `origen` debe estar en `FRONTEND_URLS` (así nadie puede redirigir a un sitio ajeno).
- En paquetes de Hadria, `cantidad` = número de clientes (se cobra el mes).

## Puertos de las calculadoras (desarrollo)
Cada calculadora corre en su propio puerto y debe estar en `FRONTEND_URLS` (el `.env.example` ya las trae):
`5173` pacs-distribuidor · `5174` pacs-vendedor · `5175` pacs-venta-directa · `5176` gphantom-distribuidor · `5177` gphantom-vendedor · `5178` gphantom-venta-directa · `5179` hadria-distribuidor · `5180` hadria-vendedor · `5181` hadria-venta-directa.
En producción agrega el dominio de cada calculadora (y configura el hosting para que `/pago/resultado` sirva el `index.html`).

## Cambiar precios, cupones o agregar productos
Edita `src/catalogo/<calculadora>.json` y vuelve a correr `npm run db:init` (actualiza sin duplicar). Las reglas de cada calculadora están en `src/catalogo/calculadoras.js` y `src/reglas/`.

## GPhantom en dólares
Con `MP_COBRAR_EN_USD=true` el pago se crea con `currency_id: "USD"`. **No pude confirmar que una cuenta de Mercado Pago Perú acepte cobrar en USD**: pruébalo con credenciales de prueba. Si Mercado Pago lo rechaza, el pedido queda en estado `error` y el API devuelve 502; entonces pon `MP_COBRAR_EN_USD=false` y `TIPO_CAMBIO_USD_PEN=<tu tipo de cambio>` y el pedido se cobrará en soles (el pedido guarda ambos montos y el tipo de cambio).

## Supuestos que conviene confirmar
- **Paquetes de Hadria**: se cobra un mes por cliente (en distribuidor/vendedor `mensual − margen`; en venta directa el precio mensual completo). La versión de Hadria con periodos semestral/anual no estaba en los archivos recibidos.
- **GPhantom**: los cupones solo reparten ganancias en las calculadoras, no cambian el total, así que no se aplican al cobro. El envío (aproximado) se cobra incluido.
- **PACS venta directa**: se copió la fórmula tal cual (pago por uso + obligatorios del año − código) y se exige un mínimo de 200 estudios.
- Un cupón inexistente o vencido **rechaza** el pedido (400).
- Al quedar `pagado` no se hace nada más (correo, activación…). Eso va en `src/pagos.js`.

## Seguridad
El precio nunca viene del navegador · webhook con firma · pagos idempotentes (un pago = una fila) · un pedido pagado no vuelve a rechazado · monto o moneda distintos → `revision` · no subas `.env` al repositorio.
