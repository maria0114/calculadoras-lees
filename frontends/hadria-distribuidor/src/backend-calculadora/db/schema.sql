-- =========================================================
-- BASE DE DATOS ÚNICA — 9 CALCULADORAS (SQLite)
-- Catálogos y cupones se cargan con: npm run db:init
-- (los precios se editan en src/catalogo/*.json y se vuelve a correr)
-- =========================================================

CREATE TABLE IF NOT EXISTS calculadoras (
  id      TEXT PRIMARY KEY,           -- 'pacs-distribuidor', 'gphantom-vendedor'...
  marca   TEXT NOT NULL,              -- PACS, GPhantom, Hadria
  nombre  TEXT NOT NULL,
  regla   TEXT NOT NULL,              -- tokens | tokens_paquetes | venta_directa_pacs | gphantom
  moneda  TEXT NOT NULL DEFAULT 'PEN',
  params  TEXT NOT NULL DEFAULT '{}', -- JSON con las opciones de la regla
  activo  INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS productos (
  calculadora_id TEXT NOT NULL REFERENCES calculadoras(id),
  id             TEXT NOT NULL,       -- id del examen / paquete / modelo
  categoria      TEXT NOT NULL,       -- token | paquete | modelo | cargo
  nombre         TEXT NOT NULL,
  datos          TEXT NOT NULL,       -- JSON: precios, envío, mensual...
  activo         INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (calculadora_id, id)
);

CREATE TABLE IF NOT EXISTS cupones (
  calculadora_id TEXT NOT NULL REFERENCES calculadoras(id),
  codigo         TEXT NOT NULL,       -- MAYÚSCULAS
  tipo           TEXT NOT NULL DEFAULT 'porcentaje' CHECK (tipo IN ('porcentaje','monto')),
  valor          REAL NOT NULL CHECK (valor >= 0),
  vence_en       TEXT,                -- 'AAAA-MM-DD' o NULL
  activo         INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (calculadora_id, codigo)
);

CREATE TABLE IF NOT EXISTS clientes (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre    TEXT NOT NULL,
  email     TEXT NOT NULL UNIQUE,
  creado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS pedidos (
  id                TEXT PRIMARY KEY,   -- UUID
  calculadora_id    TEXT NOT NULL REFERENCES calculadoras(id),
  cliente_id        INTEGER NOT NULL REFERENCES clientes(id),
  cupon_codigo      TEXT,
  moneda            TEXT NOT NULL,      -- moneda de la calculadora (PEN / USD)
  subtotal_cent     INTEGER NOT NULL,
  descuento_cent    INTEGER NOT NULL DEFAULT 0,
  total_cent        INTEGER NOT NULL CHECK (total_cent > 0),
  moneda_cobro      TEXT NOT NULL,      -- moneda que se cobra en Mercado Pago
  total_cobro_cent  INTEGER NOT NULL CHECK (total_cobro_cent > 0),
  tipo_cambio       REAL,               -- solo si se convirtió USD → PEN
  estado            TEXT NOT NULL DEFAULT 'pendiente'
                    CHECK (estado IN ('pendiente','pagado','rechazado','reembolsado','revision','error')),
  mp_preference_id  TEXT,
  creado_en         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  pagado_en         TEXT
);
CREATE INDEX IF NOT EXISTS pedidos_calc_idx ON pedidos(calculadora_id);
CREATE INDEX IF NOT EXISTS pedidos_cliente_idx ON pedidos(cliente_id);
CREATE INDEX IF NOT EXISTS pedidos_estado_idx ON pedidos(estado);

CREATE TABLE IF NOT EXISTS pedido_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id     TEXT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id   TEXT NOT NULL,          -- sin FK: el pedido guarda su propia foto
  titulo        TEXT NOT NULL,
  cantidad      REAL NOT NULL,
  subtotal_cent INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS pedido_items_pedido_idx ON pedido_items(pedido_id);

CREATE TABLE IF NOT EXISTS pagos (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id      TEXT NOT NULL REFERENCES pedidos(id),
  mp_payment_id  TEXT NOT NULL UNIQUE,
  estado_mp      TEXT NOT NULL,
  detalle_mp     TEXT,
  monto          REAL NOT NULL,
  moneda         TEXT,
  respuesta      TEXT NOT NULL,
  creado_en      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  actualizado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS pagos_pedido_idx ON pagos(pedido_id);
