// Conexión con el backend PACS (Mercado Pago).
// Define VITE_API_URL en .env (ej. VITE_API_URL=http://localhost:3000).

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

// Crea la cotización/pedido de tokens y la preferencia de pago.
// tokens: [{ modalidad: "petct", cantidad: 600 }]
export function crearCotizacionTokens({ distribuidor, tokens, cupon }) {
  return pedir("/api/pedidos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      distribuidor,
      cupon,
      items: tokens.map((t) => ({
        examenId: t.modalidad,
        cantidad: t.cantidad,
      })),
    }),
  });
}

export function obtenerPedido(id) {
  return pedir(`/api/pedidos/${encodeURIComponent(id)}`);
}
