// Conexión con el backend único (Mercado Pago).
// Define VITE_API_URL en el .env de esta calculadora (ej. VITE_API_URL=http://localhost:3000).

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function pedir(ruta, opciones) {
  let res;

  try {
    res = await fetch(`${API}${ruta}`, opciones);
  } catch {
    throw new Error("No se pudo conectar con el servidor. Intenta de nuevo.");
  }

  const datos = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(datos.error || "Ocurrió un error. Intenta de nuevo.");
  }

  return datos;
}

// Crea el pedido (cotización) y el pago de Mercado Pago.
// cuerpo: { cliente: {nombre, email}, items: [{productoId, cantidad}], cupon?, opciones? }
export function crearPedido(calculadora, cuerpo) {
  return pedir(`/api/calculadoras/${calculadora}/pedidos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...cuerpo,
      origen: window.location.origin, // a dónde vuelve el usuario después de pagar
    }),
  });
}

export function obtenerPedido(id) {
  return pedir(`/api/pedidos/${encodeURIComponent(id)}`);
}

// Id de un modelo GPhantom en el backend (nombre en minúsculas con guiones).
export function idModelo(nombre) {
  return nombre
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
