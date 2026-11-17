-- Datos iniciales (SQLite) (precios de lista en S/ por tramo: 200-499, 500-999, 1000-2499, 2500-5000)
INSERT OR IGNORE INTO examenes (id, codigo, nombre) VALUES
  ('petct','PET/CT','PET/CT'),
  ('mn','MN','Medicina Nuclear'),
  ('mr','MR','Resonancia Magnética'),
  ('tc','TC','Tomografía Computarizada'),
  ('mg','MG','Mamografía'),
  ('eco','ECO','Ecografía'),
  ('rx','RX','Rayos X'),
  ('otros','OTROS','Otros');

INSERT OR IGNORE INTO precios_tramo (examen_id, tramo, min_examenes, max_examenes, precio) VALUES
  ('petct',1,200,499,3.33),('petct',2,500,999,2.96),('petct',3,1000,2499,2.59),('petct',4,2500,5000,2.22),
  ('mn',1,200,499,2.90),('mn',2,500,999,2.55),('mn',3,1000,2499,2.25),('mn',4,2500,5000,1.95),
  ('mr',1,200,499,2.70),('mr',2,500,999,2.40),('mr',3,1000,2499,2.10),('mr',4,2500,5000,1.80),
  ('tc',1,200,499,2.25),('tc',2,500,999,2.00),('tc',3,1000,2499,1.75),('tc',4,2500,5000,1.50),
  ('mg',1,200,499,2.20),('mg',2,500,999,2.00),('mg',3,1000,2499,1.80),('mg',4,2500,5000,1.60),
  ('eco',1,200,499,1.12),('eco',2,500,999,1.00),('eco',3,1000,2499,0.87),('eco',4,2500,5000,0.74),
  ('rx',1,200,499,0.90),('rx',2,500,999,0.80),('rx',3,1000,2499,0.70),('rx',4,2500,5000,0.60),
  ('otros',1,200,499,0.85),('otros',2,500,999,0.76),('otros',3,1000,2499,0.66),('otros',4,2500,5000,0.56);

INSERT OR IGNORE INTO cupones (codigo, porcentaje) VALUES
  ('CUPON10',10),('CUPON20',20),('CUPON30',30);
