-- =========================================================
-- BASE DE DATOS PACS DISTRIBUIDORES (SQLite)
-- =========================================================

CREATE TABLE IF NOT EXISTS examenes (
  id      TEXT PRIMARY KEY,            -- 'petct', 'mn', 'mr'...
  codigo  TEXT NOT NULL,
  nombre  TEXT NOT NULL,
  activo  INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS precios_tramo (
  examen_id    TEXT NOT NULL REFERENCES examenes(id),
  tramo        INTEGER NOT NULL,       -- 1..4 (1 = 200-499)
  min_examenes INTEGER NOT NULL,
  max_examenes INTEGER NOT NULL,
  precio       REAL NOT NULL CHECK (precio >= 0),   -- precio de lista en S/
  PRIMARY KEY (examen_id, tramo)
);

CREATE TABLE IF NOT EXISTS cupones (
  codigo     TEXT PRIMARY KEY,         -- siempre en MAYÚSCULAS
  porcentaje REAL NOT NULL CHECK (porcentaje >= 0 AND porcentaje <= 100),
  activo     INTEGER NOT NULL DEFAULT 1,
  vence_en   TEXT                      -- fecha ISO (UTC) o NULL
);

CREATE TABLE IF NOT EXISTS distribuidores (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre    TEXT NOT NULL,
  email     TEXT NOT NULL UNIQUE,
  creado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS pedidos (
  id               TEXT PRIMARY KEY,   -- UUID generado en el servidor
  distribuidor_id  INTEGER NOT NULL REFERENCES distribuidores(id),
  cupon_codigo     TEXT REFERENCES cupones(codigo),
  descuento_pct    REAL NOT NULL DEFAULT 0,
  moneda           TEXT NOT NULL DEFAULT 'PEN',
  total            REAL NOT NULL CHECK (total > 0),
  estado           TEXT NOT NULL DEFAULT 'pendiente'
                   CHECK (estado IN ('pendiente','pagado','rechazado','reembolsado','revision','error')),
  mp_preference_id TEXT,
  creado_en        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  pagado_en        TEXT
);
CREATE INDEX IF NOT EXISTS pedidos_distribuidor_idx ON pedidos(distribuidor_id);
CREATE INDEX IF NOT EXISTS pedidos_estado_idx ON pedidos(estado);

CREATE TABLE IF NOT EXISTS pedido_items (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id       TEXT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  examen_id       TEXT NOT NULL REFERENCES examenes(id),
  cantidad        INTEGER NOT NULL CHECK (cantidad BETWEEN 200 AND 5000),
  precio_lista    REAL NOT NULL,       -- precio tramo 1 al momento de la compra
  precio_unitario REAL NOT NULL,       -- precio_lista con el descuento aplicado
  subtotal        REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS pedido_items_pedido_idx ON pedido_items(pedido_id);

CREATE TABLE IF NOT EXISTS pagos (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id      TEXT NOT NULL REFERENCES pedidos(id),
  mp_payment_id  TEXT NOT NULL UNIQUE,  -- idempotencia: un registro por pago
  estado_mp      TEXT NOT NULL,         -- approved, rejected, pending...
  detalle_mp     TEXT,
  monto          REAL NOT NULL,
  moneda         TEXT,
  respuesta      TEXT NOT NULL,         -- JSON completo de MP (auditoría)
  creado_en      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  actualizado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS pagos_pedido_idx ON pagos(pedido_id);
