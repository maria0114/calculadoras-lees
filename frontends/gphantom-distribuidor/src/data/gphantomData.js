// =========================================================
// DATOS — CALCULADORA GPHANTOM PARA DISTRIBUIDORES
// Todo lo que cambie (precios, envíos, cupones) se edita aquí.
// =========================================================

export const IGV_PCT = 18;

// El distribuidor DEBE escribir el cupón. Para agregar otro, añade una línea.
//  pct       = margen total sobre el precio sin IGV
//  vendedor  = parte del margen que gana el vendedor
//  empresa   = parte del margen que gana la empresa
export const cupones = {
  CUPON10: {
    pct: 10,
    vendedor: 3,
    empresa: 7,
    tipo: "Ventas unitarias",
  },
  CUPON15: {
    pct: 15,
    vendedor: 5,
    empresa: 10,
    tipo: "Ventas agrupadas (3 a más a un mismo cliente)",
  },
};

// [nombre, precio sin IGV (USD), envío aproximado (USD)]
const lista = [
  ["Gphantom Breast", 270, 166],
  ["Gphantom Anesthesia", 270, 166],
  ["Gphantom Anesthesia RL", 270, 166],
  ["Gphantom NAV", 270, 166],
  ["Gphantom Thyroid", 270, 166],
  ["Gphantom 5 Vessels Profound", 270, 166],
  ["Gphantom 5 Vessels Superficial", 270, 166],
  ["Gphantom Newborns Arm", 290, 166],
  ["Gphantom Kidney", 2500, 467],
  ["Gphantom Face FB", 500, 229],
  ["Gphantom Knee", 2000, 467],
  ["Gphantom HIP", 2500, 229],
  ["Gphantom HOF", 270, 166],
  ["Gphantom Lumbar", 2000, 467],
  ["Gphantom Face - Middle Third", 360, 166],
  ["Gphantom D2", 900, 467],
  ["Gphantom Face ATM", 350, 229],
  ["Gphantom UGRAFT (anatomical)", 350, 229],
  ["Gphantom UGRAFT", 270, 229],
  ["Gphantom Central Venous Access", 1000, 229],
  ["My first Gphantom", 220, 166],
  ["Gphantom Eye (unit)", 240, 229],
  ["Gphantom Vesical", 900, 166],
  ["Gphantom Biopsy", 270, 166],
  ["Gphantom Mode B", 2000, 467],
];

export const modelos = lista.map(([nombre, precio, envio], id) => ({
  id,
  nombre,
  precio,
  envio,
}));
