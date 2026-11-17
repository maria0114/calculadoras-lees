import { jsPDF } from "jspdf";

const moneda = (v) =>
  `S/ ${Number(v || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Genera la cotización en PDF (mismo estilo corporativo de Hadria).
// datos = { cliente, modo, lineas, mensual, instalacion, inicial }
export function generarCotizacionPDF(datos) {
  const { cliente, modo, lineas, mensual, instalacion, inicial } = datos;

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const ancho = pdf.internal.pageSize.getWidth();
  const alto = pdf.internal.pageSize.getHeight();
  const margen = 15;
  const anchoUtil = ancho - margen * 2;
  let y = 18;

  const fecha = new Date().toLocaleDateString("es-PE");

  // Encabezado corporativo
  pdf.setFillColor(28, 31, 44);
  pdf.rect(0, 0, ancho, 42, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(23);
  pdf.text("HADRIA", margen, y + 2);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text("COTIZACION DE SERVICIOS", margen, y + 11);
  pdf.setFontSize(9);
  pdf.text(`Fecha: ${fecha}`, ancho - margen, y + 2, { align: "right" });
  pdf.setFontSize(8);
  pdf.text("Propuesta comercial - Venta directa", margen, y + 19);

  // Datos de la cotización
  y = 54;
  pdf.setTextColor(28, 31, 44);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(13);
  pdf.text("Detalle de la cotizacion", margen, y);
  y += 9;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(`Cliente: ${(cliente || "").trim() || "No especificado"}`, margen, y);
  y += 7;
  pdf.setFontSize(9);
  pdf.setTextColor(90, 96, 105);
  pdf.text(
    `Modalidad: ${modo === "tokens" ? "Venta por tokens (examenes sueltos)" : "Paquetes de suscripcion"}. Precios en soles (S/). Facturacion mensual.`,
    margen, y
  );
  y += 11;

  const col = { servicio: margen + 2, cantidad: margen + 105, precio: margen + 136, total: ancho - margen - 2 };

  const encabezadoTabla = () => {
    pdf.setFillColor(110, 193, 228);
    pdf.rect(margen, y - 5, anchoUtil, 10, "F");
    pdf.setTextColor(28, 31, 44);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.text("EXAMEN / SERVICIO", col.servicio, y + 1);
    pdf.text("CANT.", col.cantidad, y + 1, { align: "center" });
    pdf.text("PRECIO UNIT.", col.precio, y + 1, { align: "center" });
    pdf.text("IMPORTE MENSUAL", col.total, y + 1, { align: "right" });
    y += 10;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(28, 31, 44);
  };
  encabezadoTabla();

  lineas.forEach((l, i) => {
    if (y > alto - 48) {
      pdf.addPage();
      y = 20;
      encabezadoTabla();
    }
    if (i % 2 === 0) {
      pdf.setFillColor(246, 248, 250);
      pdf.rect(margen, y - 5, anchoUtil, 10, "F");
    }
    const nombre = pdf.splitTextToSize(l.concepto, 85);
    pdf.text(nombre.slice(0, 2), col.servicio, y);
    pdf.text(l.cantidad.toLocaleString("es-PE"), col.cantidad, y, { align: "center" });
    pdf.text(moneda(l.precio), col.precio, y, { align: "center" });
    pdf.text(moneda(l.total), col.total, y, { align: "right" });
    y += Math.max(10, nombre.length * 4);
  });

  // Instalación (pago único)
  if (y > alto - 60) {
    pdf.addPage();
    y = 25;
  }
  pdf.setFillColor(234, 244, 249);
  pdf.rect(margen, y - 5, anchoUtil, 10, "F");
  pdf.text("Instalacion (pago unico)", col.servicio, y);
  pdf.text("1", col.cantidad, y, { align: "center" });
  pdf.text(moneda(instalacion), col.precio, y, { align: "center" });
  pdf.text(moneda(instalacion), col.total, y, { align: "right" });
  y += 14;

  // Resumen comercial
  if (y > alto - 55) {
    pdf.addPage();
    y = 25;
  }
  pdf.setDrawColor(28, 31, 44);
  pdf.line(margen, y, ancho - margen, y);
  y += 9;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text("Total mensual (servicios)", margen, y);
  pdf.setFont("helvetica", "bold");
  pdf.text(moneda(mensual), ancho - margen, y, { align: "right" });
  y += 8;
  pdf.setFont("helvetica", "normal");
  pdf.text("Instalacion (pago unico)", margen, y);
  pdf.setFont("helvetica", "bold");
  pdf.text(moneda(instalacion), ancho - margen, y, { align: "right" });
  y += 11;
  pdf.setFontSize(12);
  pdf.text("TOTAL A PAGAR (PRIMER PAGO)", margen, y);
  pdf.setFontSize(13);
  pdf.text(moneda(inicial), ancho - margen, y, { align: "right" });
  y += 18;

  // Condiciones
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
  [
    "Los importes se calculan segun las cantidades y los precios unitarios indicados.",
    "La instalacion es un pago unico y se suma al primer pago; los meses siguientes se factura solo el total mensual.",
    "La facturacion final queda sujeta a la confirmacion de las condiciones comerciales.",
  ].forEach((nota) => {
    const txt = pdf.splitTextToSize(`- ${nota}`, anchoUtil);
    if (y + txt.length * 4 > alto - 18) {
      pdf.addPage();
      y = 22;
    }
    pdf.text(txt, margen, y);
    y += txt.length * 4 + 2;
  });

  // Pie de página
  const paginas = pdf.internal.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(220, 224, 230);
    pdf.line(margen, alto - 12, ancho - margen, alto - 12);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(100, 105, 115);
    pdf.text("HADRIA | Cotizacion para cliente", margen, alto - 7);
    pdf.text(`Pagina ${p} de ${paginas}`, ancho - margen, alto - 7, { align: "right" });
  }

  return pdf;
}

export function descargarCotizacionPDF(datos) {
  const pdf = generarCotizacionPDF(datos);
  pdf.save(`Cotizacion-HADRIA-${new Date().toISOString().slice(0, 10)}.pdf`);
}
