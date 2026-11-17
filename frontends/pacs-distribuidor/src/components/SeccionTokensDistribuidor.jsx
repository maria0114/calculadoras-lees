
import { useState } from "react";
import { jsPDF } from "jspdf";

import {
  calcularLineaToken,
  formatoMoneda,
  formatoSoles,
  obtenerTramo,
} from "../utils/distribuidorFormato";

import BadgeTramo from "./BadgeTramo";


const monedaPDF = (valor) =>
  `S/ ${Number(valor || 0).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;


function SeccionTokensDistribuidor({
  modalidadesTokens,
  tramos,
  cantidades,
  plan,
  onCambiarCantidad,
  onAlternarModalidad,
  descuentoPct,
  preciosVenta,
  onCambiarPrecioVenta,
  onRestablecerPrecioVenta,
}) {
  const [nombreCliente, setNombreCliente] = useState("");

  // Genera el PDF con las modalidades seleccionadas actualmente.
  const generarPDF = () => {
    const resultados = modalidadesTokens
      .filter((modalidad) => plan.includes(modalidad.id))
      .map((modalidad) => {
        const cantidad = Number(cantidades[modalidad.id]) || 200;
        const valorGuardado = preciosVenta[modalidad.id];

        const linea = calcularLineaToken(
          modalidad,
          cantidad,
          tramos,
          descuentoPct,
          valorGuardado
        );

        const precioUnitario = Number(linea.precioVenta) || 0;

        return {
          nombre: modalidad.nombre,
          codigo: modalidad.codigo,
          cantidad,
          precioUnitario,
          totalMensual: precioUnitario * cantidad,
        };
      });

    if (resultados.length === 0) {
      window.alert(
        "Selecciona al menos un tipo de examen para generar la cotización."
      );
      return;
    }

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const ancho = pdf.internal.pageSize.getWidth();
    const alto = pdf.internal.pageSize.getHeight();
    const margen = 15;
    const anchoUtil = ancho - margen * 2;

    let y = 18;

    const fecha = new Date().toLocaleDateString("es-PE");

    const totalMensual = resultados.reduce(
      (total, item) => total + item.totalMensual,
      0
    );

    const totalExamenes = resultados.reduce(
      (total, item) => total + item.cantidad,
      0
    );

    // Encabezado corporativo.
    pdf.setFillColor(28, 31, 44);
    pdf.rect(0, 0, ancho, 42, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(23);
    pdf.text("PACS", margen, y + 2);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("COTIZACION DE SERVICIOS", margen, y + 11);

    pdf.setFontSize(9);
    pdf.text(`Fecha: ${fecha}`, ancho - margen, y + 2, {
      align: "right",
    });

    pdf.setFontSize(8);
    pdf.text("Propuesta comercial para el cliente", margen, y + 19);

    // Datos de la cotización.
    y = 54;

    pdf.setTextColor(28, 31, 44);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.text("Detalle de la cotizacion", margen, y);

    y += 9;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    pdf.text(
      `Cliente: ${nombreCliente.trim() || "No especificado"}`,
      margen,
      y
    );

    y += 7;

    pdf.setFontSize(9);
    pdf.setTextColor(90, 96, 105);

    pdf.text(
      "Precios expresados en soles (S/). Periodo de facturacion: mensual.",
      margen,
      y
    );

    y += 11;

    // Columnas: modalidad, cantidad, precio unitario e importe.
    const col = {
      modalidad: margen + 2,
      cantidad: margen + 99,
      precio: margen + 130,
      total: ancho - margen - 2,
    };

    const dibujarEncabezadoTabla = () => {
      pdf.setFillColor(110, 193, 228);
      pdf.rect(margen, y - 5, anchoUtil, 10, "F");

      pdf.setTextColor(28, 31, 44);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);

      pdf.text("EXAMEN / SERVICIO", col.modalidad, y + 1);
      pdf.text("CANT.", col.cantidad, y + 1, { align: "center" });
      pdf.text("PRECIO UNIT.", col.precio, y + 1, {
        align: "center",
      });
      pdf.text("IMPORTE MENSUAL", col.total, y + 1, {
        align: "right",
      });

      y += 10;
    };

    dibujarEncabezadoTabla();

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(28, 31, 44);

    resultados.forEach((item, index) => {
      // Evita que una tabla larga se salga de la página.
      if (y > alto - 48) {
        pdf.addPage();
        y = 20;
        dibujarEncabezadoTabla();

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(28, 31, 44);
      }

      if (index % 2 === 0) {
        pdf.setFillColor(246, 248, 250);
        pdf.rect(margen, y - 5, anchoUtil, 10, "F");
      }

      const nombre = pdf.splitTextToSize(
        `${item.codigo ? `${item.codigo} - ` : ""}${item.nombre}`,
        77
      );

      pdf.text(nombre.slice(0, 2), col.modalidad, y);

      pdf.text(
        item.cantidad.toLocaleString("es-PE"),
        col.cantidad,
        y,
        { align: "center" }
      );

      pdf.text(
        monedaPDF(item.precioUnitario),
        col.precio,
        y,
        { align: "center" }
      );

      pdf.text(
        monedaPDF(item.totalMensual),
        col.total,
        y,
        { align: "right" }
      );

      y += Math.max(10, nombre.length * 4);
    });

    // Resumen comercial.
    y += 4;

    if (y > alto - 55) {
      pdf.addPage();
      y = 25;
    }

    pdf.setDrawColor(28, 31, 44);
    pdf.line(margen, y, ancho - margen, y);

    y += 10;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text("Total de examenes :", margen, y);

    pdf.setFont("helvetica", "bold");
    pdf.text(
      totalExamenes.toLocaleString("es-PE"),
      ancho - margen,
      y,
      { align: "right" }
    );

    y += 10;

    pdf.setFontSize(12);
    pdf.text("TOTAL COTIZADO", margen, y);

    pdf.setFontSize(13);
    pdf.text(monedaPDF(totalMensual), ancho - margen, y, {
      align: "right",
    });

    y += 9;

 
    // Condiciones comerciales.
    y += 15;

    if (y > alto - 35) {
      pdf.addPage();
      y = 25;
    }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(28, 31, 44);
    pdf.text("Condiciones de la propuesta", margen, y);

    y += 6;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(90, 96, 105);

    const notas = [
      "Los importes se calculan segun las cantidades y los precios unitarios indicados.",
      
      "La facturacion final queda sujeta a la confirmacion de las condiciones comerciales.",
     
    ];

    notas.forEach((nota) => {
      const lineas = pdf.splitTextToSize(
        `- ${nota}`,
        anchoUtil
      );

      if (y + lineas.length * 4 > alto - 18) {
        pdf.addPage();
        y = 22;
      }

      pdf.text(lineas, margen, y);
      y += lineas.length * 4 + 2;
    });

    // Pie de pagina.
    const paginas = pdf.internal.getNumberOfPages();

    for (let pagina = 1; pagina <= paginas; pagina++) {
      pdf.setPage(pagina);
      pdf.setDrawColor(220, 224, 230);
      pdf.line(margen, alto - 12, ancho - margen, alto - 12);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 105, 115);

      pdf.text("PACS | Cotizacion para cliente", margen, alto - 7);

      pdf.text(
        `Pagina ${pagina} de ${paginas}`,
        ancho - margen,
        alto - 7,
        { align: "right" }
      );
    }

    const fechaArchivo = new Date().toISOString().slice(0, 10);

    pdf.save(`Cotizacion-PACS-${fechaArchivo}.pdf`);
  };

  return (
    <section className="seccion">
      <h2>Venta por tokens (exámenes sueltos)</h2>

      <p className="descripcion">
        Compras los exámenes al precio de distribuidor (precio del rango 200 - 499 con tu descuento) y se los
        vendes a tu cliente al precio que tú elijas. Selecciona
        los exámenes, define las cantidades mensuales y personaliza
        tus precios de venta.
      </p>

      {/* DATOS PARA LA COTIZACION */}
      <div className="datos-cotizacion">
        <label htmlFor="nombre-cliente-cotizacion">
          Nombre del cliente (opcional)
        </label>

        <input
          id="nombre-cliente-cotizacion"
          className="input-cantidad"
          type="text"
          placeholder="Ej. Clínica San Martín"
          value={nombreCliente}
          onChange={(e) => setNombreCliente(e.target.value)}
        />

        <button
          type="button"
          className="boton-pdf"
          onClick={generarPDF}
        >
          Descargar cotización PDF
        </button>
      </div>

      <div className="lista-modalidades">
        {modalidadesTokens.map((modalidad) => {
          const seleccionada = plan.includes(modalidad.id);

          const cantidad =
            Number(cantidades[modalidad.id]) || 200;

          const valorGuardado = preciosVenta[modalidad.id];

          const tienePrecioPropio = valorGuardado !== undefined;

          const linea = calcularLineaToken(
            modalidad,
            cantidad,
            tramos,
            descuentoPct,
            valorGuardado
          );

          const tramoActual = obtenerTramo(cantidad, tramos);

          const progreso = Number(
            (((cantidad - 200) / (5000 - 200)) * 100).toFixed(2)
          );

          const valorInputVenta = tienePrecioPropio
            ? valorGuardado
            : linea.precioSugerido;

          const vendeConPerdida = linea.gananciaPorExamen < 0;

          const checkboxId = `dist-checkbox-${modalidad.id}`;
          const sliderId = `dist-slider-${modalidad.id}`;
          const inputId = `dist-input-${modalidad.id}`;
          const ventaId = `dist-venta-${modalidad.id}`;

          return (
            <div
              className={`tarjeta-modalidad ${
                seleccionada ? "agregada" : ""
              }`}
              key={modalidad.id}
            >
              <div className="modalidad-info">
                <div>
                  <input
                    id={checkboxId}
                    className="checkbox-modalidad"
                    type="checkbox"
                    checked={seleccionada}
                    onChange={() =>
                      onAlternarModalidad(modalidad.id)
                    }
                  />

                  <span className="codigo-modalidad">
                    {modalidad.codigo}
                  </span>

                  <label htmlFor={checkboxId}>
                    <h3>{modalidad.nombre}</h3>
                  </label>
                </div>

                <strong className="precio">
                  Precio distribuidor: S/{" "}
                  {formatoMoneda(linea.precioDistribuidor)}
                  <span> / examen</span>
                </strong>
              </div>

              {seleccionada && (
                <>
                  <div
                    className={`control-cantidad tramo-${linea.indiceTramo}`}
                  >
                    <div className="cantidad-header">
                      <label htmlFor={sliderId}>
                        Exámenes (estimado de tu cliente)
                      </label>

                      <strong>{cantidad.toLocaleString("es-PE")}</strong>
                    </div>

                    <input
                      id={sliderId}
                      className="slider slider-tramo"
                      style={{ "--progreso": `${progreso}%` }}
                      type="range"
                      min="200"
                      max="5000"
                      step="10"
                      value={cantidad}
                      onChange={(e) =>
                        onCambiarCantidad(
                          modalidad.id,
                          e.target.value
                        )
                      }
                    />

                    <div className="slider-valores">
                      <span>200</span>
                      <span>5,000</span>
                    </div>

                    <div className="input-cantidad-contenedor">
                      <label htmlFor={inputId}>
                        O ingresa la cantidad
                      </label>

                      <input
                        id={inputId}
                        className="input-cantidad"
                        type="number"
                        min="200"
                        max="5000"
                        value={cantidad}
                        onChange={(e) =>
                          onCambiarCantidad(
                            modalidad.id,
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <BadgeTramo
                      indice={linea.indiceTramo}
                      totalTramos={tramos.length}
                      etiqueta={tramoActual.etiqueta}
                    >
                      Precio sugerido a tu cliente: S/{" "}
                      {formatoMoneda(linea.precioSugerido)} / examen
                    </BadgeTramo>

                    <div
                      className="input-cantidad-contenedor"
                      style={{ marginTop: "14px" }}
                    >
                      <label htmlFor={ventaId}>
                        ¿A cuánto se lo vas a vender a tu cliente?
                      </label>

                      <div className="venta-precio-campo">
                        <input
                          id={ventaId}
                          className="input-cantidad"
                          type="number"
                          min="0"
                          step="0.01"
                          value={valorInputVenta}
                          onChange={(e) =>
                            onCambiarPrecioVenta(
                              modalidad.id,
                              e.target.value
                            )
                          }
                        />

                        {tienePrecioPropio && (
                          <button
                            type="button"
                            className="boton-enlace"
                            onClick={() =>
                              onRestablecerPrecioVenta(modalidad.id)
                            }
                          >
                            Usar precio sugerido
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="stats-token">
                    <div className="stat-token">
                      <small>Precio sugerido</small>
                      <strong>
                        S/ {formatoMoneda(linea.precioSugerido)}
                      </strong>
                    </div>

                    <div className="stat-token">
                      <small>Tu precio de venta</small>
                      <strong>
                        S/ {formatoMoneda(linea.precioVenta)}
                      </strong>
                    </div>

                    <div className="stat-token">
                      <small>Precio distribuidor</small>
                      <strong>
                        S/ {formatoMoneda(linea.precioDistribuidor)}
                      </strong>
                    </div>

                    <div className="stat-token">
                      <small>
                        Pagas a LEES  ({cantidad.toLocaleString("es-PE")} exámenes)
                      </small>
                      <strong>
                        {formatoSoles(linea.costoMensual)}
                      </strong>
                    </div>

                    <div className="stat-token">
                      <small>Ganancia del centro por examen</small>
                      <strong>
                        {formatoSoles(linea.gananciaPorExamen)}
                      </strong>
                    </div>

                    <div className="stat-token destacada">
                      <small>
                        Ganancia mensual ({cantidad.toLocaleString("es-PE")} exámenes)
                      </small>
                      <strong>
                        {formatoSoles(linea.gananciaMensual)}
                      </strong>
                    </div>
                  </div>

                  {vendeConPerdida && (
                    <div
                      className="mensaje-pendiente"
                      style={{ marginTop: "10px" }}
                    >
                      ⚠️ Estás vendiendo por debajo de tu precio
                      de distribuidor: pierdes dinero con este precio.
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default SeccionTokensDistribuidor;