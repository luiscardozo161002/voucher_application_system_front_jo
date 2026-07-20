import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ExportColumn {
  header: string;
  key: string;
}

function todayStamp() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function exportToExcel(
  rows: Record<string, unknown>[],
  columns: ExportColumn[],
  filename: string,
) {
  const data = rows.map(row =>
    Object.fromEntries(columns.map(c => [c.header.toUpperCase(), row[c.key] ?? ''])),
  );
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Datos');
  XLSX.writeFile(wb, `${filename}-${todayStamp()}.xlsx`);
}

export function exportToPdf(
  rows: Record<string, unknown>[],
  columns: ExportColumn[],
  title: string,
  filename: string,
) {
  const doc = new jsPDF({ orientation: 'portrait' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(title.toUpperCase(), 14, 16);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generado: ${new Date().toLocaleString('es-MX')}`, 14, 22);

  autoTable(doc, {
    startY: 27,
    head: [columns.map(c => c.header.toUpperCase())],
    body: rows.map(row => columns.map(c => String(row[c.key] ?? ''))),
    styles: {
      fontSize:  8,
      textColor: [0, 0, 0],
      fillColor: [255, 255, 255],
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor:  [255, 255, 255],
      textColor:  [0, 0, 0],
      fontStyle:  'bold',
      lineColor:  [0, 0, 0],
      lineWidth:  0.3,
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255],
    },
    columnStyles: {
      // Distribuir columnas justificadas al ancho de la página
    },
    tableWidth: 'auto',
    margin: { left: 14, right: 14 },
  });

  doc.save(`${filename}-${todayStamp()}.pdf`);
}
