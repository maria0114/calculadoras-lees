// =========================================================
// BOTÓN "GENERAR COTIZACIÓN" + "PAGAR AHORA" (Mercado Pago)
// -----------------------------------------------------
// Props:
//   calculadora  id en el backend (ej. "pacs-vendedor")
//   moneda       "PEN" (soles) | "USD" (dólares)
//   construir    función que devuelve { items, cupon?, opciones? }
//                o lanza un Error con el mensaje a mostrar
//   firma        texto que cambia cuando cambia algo de la calculadora
//                (así se borra la cotización anterior)
//   nombreSugerido  (opcional) nombre que ya escribió el usuario
// =========================================================

import { useEffect, useState } from "react";

import { crearPedido } from "../services/api";
import "./GenerarCotizacion.css";


const textoEstado = {
  pendiente: "Pendiente de pago",
  pagado: "Pagado",
};


function GenerarCotizacion({
  calculadora,
  moneda = "PEN",
  construir,
  firma = "",
  nombreSugerido = "",
}) {

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [cotizacion, setCotizacion] = useState(null);

  const simbolo = moneda === "USD" ? "US$ " : "S/ ";

  const dinero = (valor, simboloUsado = simbolo) =>
    simboloUsado +
    Number(valor).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // Si el usuario cambia algo de la calculadora, la cotización anterior ya no vale.
  useEffect(() => {
    setCotizacion(null);
    setError("");
  }, [firma]);

  const generar = async () => {
    setError("");
    setCotizacion(null);

    let datos;

    try {
      datos = construir();
    } catch (e) {
      setError(e.message);
      return;
    }

    const nombreFinal = nombre.trim() || nombreSugerido.trim();

    if (nombreFinal.length < 2) {
      setError("Escribe tu nombre o razón social.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Escribe un correo electrónico válido.");
      return;
    }

    setCargando(true);

    try {
      const resultado = await crearPedido(calculadora, {
        cliente: { nombre: nombreFinal, email: email.trim() },
        ...datos,
      });

      setCotizacion(resultado);

    } catch (e) {
      setError(e.message || "No se pudo generar la cotización.");

    } finally {
      setCargando(false);
    }
  };

  return (

    <section className="cot-seccion">

      <h2>Generar cotización y pagar</h2>

      <p className="cot-descripcion">
        Genera tu cotización con lo que elegiste y paga ahora con
        Mercado Pago.
      </p>

      <div className="cot-campos">

        <label htmlFor={`cot-nombre-${calculadora}`}>
          Nombre o razón social
        </label>

        <input
          id={`cot-nombre-${calculadora}`}
          type="text"
          placeholder={nombreSugerido || "Ej. Clínica San Martín"}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <label htmlFor={`cot-email-${calculadora}`}>
          Correo electrónico
        </label>

        <input
          id={`cot-email-${calculadora}`}
          type="email"
          placeholder="correo@empresa.pe"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button
          type="button"
          className="cot-boton"
          onClick={generar}
          disabled={cargando}
        >
          {cargando ? "Generando cotización..." : "Generar cotización"}
        </button>

      </div>

      {error && (
        <div className="cot-error" role="alert">
          {error}
        </div>
      )}

      {cotizacion && (

        <div className="cot-resultado" role="status">

          <h3>¡Cotización generada correctamente!</h3>

          <p>Código: <strong>{cotizacion.codigo}</strong></p>

          <ul className="cot-lineas">
            {cotizacion.lineas.map((l) => (
              <li key={l.productoId}>
                <span>{l.titulo}</span>
                <strong>{dinero(l.subtotal)}</strong>
              </li>
            ))}
          </ul>

          {cotizacion.descuento > 0 && (
            <>
              <p>Subtotal: <strong>{dinero(cotizacion.subtotal)}</strong></p>
              <p>Descuento: <strong>- {dinero(cotizacion.descuento)}</strong></p>
            </>
          )}

          <p className="cot-total">
            Total a pagar: <strong>{dinero(cotizacion.total)}</strong>
          </p>

          {cotizacion.monedaCobro !== cotizacion.moneda && (
            <p className="cot-nota">
              Se cobrará en {cotizacion.monedaCobro === "PEN" ? "soles" : "dólares"}:{" "}
              <strong>
                {dinero(cotizacion.totalCobro, cotizacion.monedaCobro === "PEN" ? "S/ " : "US$ ")}
              </strong>
            </p>
          )}

          <p>
            Estado:{" "}
            <strong>{textoEstado[cotizacion.estado] || cotizacion.estado}</strong>
          </p>

          <a className="cot-pagar" href={cotizacion.initPoint}>
            Pagar ahora con Mercado Pago
          </a>

        </div>

      )}

    </section>

  );

}

export default GenerarCotizacion;
