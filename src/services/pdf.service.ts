import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { USER_INFO, CLIENT_INFO, INVOICE_DATA } from "../constants/user-info";

export const generatePdf = () => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const today = new Date();
  const dateStr = format(today, "dd-MM-yyyy");
  const invoiceNum = format(today, "yyyyMM");

  // --- Header Box (Right) ---
  const boxX = 140;
  const boxY = 15;
  const boxWidth = 55;
  doc.setDrawColor(0);
  doc.rect(boxX, boxY, boxWidth, 18); // Outer box
  doc.line(boxX, boxY + 6, boxX + boxWidth, boxY + 6); // First horizontal line
  doc.line(boxX, boxY + 12, boxX + boxWidth, boxY + 12); // Second horizontal line
  doc.line(boxX + 30, boxY, boxX + 30, boxY + 18); // Vertical separator

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Cuenta de cobro", boxX + 2, boxY + 4.5);
  doc.text("Fecha", boxX + 2, boxY + 10.5);
  doc.text("Página", boxX + 2, boxY + 16.5);

  doc.setFont("helvetica", "normal");
  doc.text(invoiceNum, boxX + 32, boxY + 4.5);
  doc.text(dateStr, boxX + 32, boxY + 10.5);
  doc.text("1 de 1", boxX + 32, boxY + 16.5);

  // --- Personal Info (Left) ---
  let cursorY = 15;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(USER_INFO.name, 40, cursorY);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  cursorY += 5;
  doc.text(USER_INFO.id, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.address, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.neighborhood, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.phone, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.email, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.city, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.bank, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.accountType, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.accountNumber, 40, cursorY);
  cursorY += 4;
  doc.text(USER_INFO.swift, 40, cursorY);

  // --- Client Info ---
  cursorY = 100;
  doc.setFont("helvetica", "bold");
  doc.text("Cliente", 15, cursorY);
  doc.text("Rut", 15, cursorY + 5);
  doc.text("Dirección", 15, cursorY + 10);

  doc.setFont("helvetica", "normal");
  doc.text(CLIENT_INFO.name, 60, cursorY);
  doc.text(CLIENT_INFO.rut, 60, cursorY + 5);
  doc.text(CLIENT_INFO.address, 60, cursorY + 10);

  // --- Table Content ---
  autoTable(doc, {
    startY: 120,
    margin: { left: 15 },
    head: [["CONCEPTO", "IMPORTE"]],
    body: [
      [
        INVOICE_DATA.concept,
        `${INVOICE_DATA.amount.toLocaleString()} ${INVOICE_DATA.currency}`,
      ],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [200, 200, 200],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      halign: "center",
    },
    columnStyles: {
      0: { cellWidth: 140 },
      1: { cellWidth: 40, halign: "center" },
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
  });

  // --- Footer Totals & Note (Using autoTable for perfect integration) ---
  const tableFinalY = (doc as jsPDF & { lastAutoTable: { finalY: number } })
    .lastAutoTable.finalY;

  autoTable(doc, {
    startY: tableFinalY,
    margin: { left: 15 },
    body: [
      [
        { content: "TOTAL", styles: { halign: "right", fontStyle: "bold" } },
        {
          content: `${INVOICE_DATA.amount.toLocaleString()} ${INVOICE_DATA.currency}`,
          styles: { halign: "center", fontStyle: "bold" },
        },
      ],
      [
        {
          content: INVOICE_DATA.note,
          colSpan: 2,
          styles: { halign: "center", fontSize: 8, fontStyle: "normal" },
        },
      ],
    ],
    theme: "grid",
    columnStyles: {
      0: { cellWidth: 140 },
      1: { cellWidth: 40 },
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
  });

  return { doc, filename: `Cuenta_Cobro_${invoiceNum}_CarlosBarco.pdf` };
};
