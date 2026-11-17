// Página a la que vuelve el usuario desde Mercado Pago:
// /pago/resultado?pedido=<id>

import { useEffect, useState } from "react";

import { obtenerPedido } from "../services/api";
import { formatoMoneda } from "../utils/distribuidorFormato";


const mensajes = {
  pagado: "¡Pago recibido! Gracias.",
  pendiente: "Tu pago está pendiente de confirmación. Te avisaremos cuando se acredite.",
  rechazado: "El pago fue rechazado. Puedes intentarlo de nuevo.",
  reembolsado: "El pago fue reembolsado.",
  revision: "Estamos revisando tu pago. Te contactaremos pronto.",
  error: "Hubo un problema con el pedido. Contáctanos.",
};


function ResultadoPago() {

  const id = new URLSearchParams(window.location.search).get("pedido");

  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState("");

  // Mercado Pago avisa al servidor con un pequeño retraso: se consulta
  // varias veces mientras el pedido siga pendiente.
  useEffect(() => {
    if (!id) return undefined;

    let intentos = 0;
    let temporizador;

    const consultar = async () => {
      try {
        const p = await obtenerPedido(id);
        setPedido(p);

        if (p.estado === "pendiente" && intentos++ < 10) {
          temporizador = setTimeout(consultar, 3000);
        }
      } catch (e) {
        setError(e.message);
      }
    };

    consultar();

    return () => clearTimeout(temporizador);
  }, [id]);

  return (

    <section className="seccion" style={{ maxWidth: 560, margin: "40px auto" }}>

      <h2>Resultado del pago</h2>

      {!id && <p>No se encontró el pedido.</p>}

      {error && <div className="mensaje-error" role="alert">{error}</div>}

      {id && !pedido && !error && <p>Consultando tu pedido...</p>}

      {pedido && (
        <>
          <p>{mensajes[pedido.estado] || pedido.estado}</p>
          <p>
            Total: <strong>S/ {formatoMoneda(pedido.total)}</strong>
          </p>
        </>
      )}

      <a className="boton-pagar-ahora" href="/">Volver a la calculadora</a>

    </section>

  );

}

export default ResultadoPago;
