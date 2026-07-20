import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer';

/* ─── Estilos ────────────────────────────────────────────────────────────────
   Mapeo 1-a-1 de solicitud.html → @react-pdf/renderer.
   Unidades: mm donde el original usa mm, pt donde usa pt.
   border-collapse emulado con borderLeft+borderTop en contenedor,
   borderRight+borderBottom en cada celda.
──────────────────────────────────────────────────────────────────────────── */
const s = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#000',
    padding: '8mm',
    backgroundColor: '#fff',
  },

  // Cada copia ocupa exactamente la mitad de la hoja carta.
  // Carta=279.4mm, padding 16mm, cut line ~8.5mm → (279.4-16-8.5)/2 ≈ 127mm
  copyWrapper: {
    height: '127mm',
    flexDirection: 'column',
  },

  // ── Cut line ─────────────────────────────────────────────────────────────
  cutLine: {
    borderTopWidth: 2,
    borderTopColor: '#222',
    borderTopStyle: 'dashed',
    marginTop: '4mm',
    marginBottom: '4mm',
  },

  // ── Header (.header-table) ───────────────────────────────────────────────
  headerRow: { flexDirection: 'row', marginBottom: '2mm' },

  // .logo-cell  width:28mm
  logoCell: { width: '28mm', alignItems: 'center', justifyContent: 'flex-start' },
  // img width:25mm height:25mm
  logo: { width: '25mm', height: '25mm', objectFit: 'contain' },

  // .company-cell  text-align:center padding-top:2mm
  companyCell: { flex: 1, alignItems: 'center', paddingTop: '2mm' },
  // .company-name  font-size:9pt font-weight:700 margin-bottom:1.5mm
  companyName: { fontSize: 9, fontFamily: 'Helvetica-Bold', marginBottom: '1.5mm' },
  // .company-address font-size:6pt line-height:1.1 margin-bottom:1.5mm
  companyAddress: { fontSize: 6, lineHeight: 1.1, textAlign: 'center', marginBottom: '1.5mm' },
  // .company-phone  font-size:7.5pt
  companyPhone: { fontSize: 7.5 },

  // .document-cell  width:62mm padding-top:2mm text-align:center
  documentCell: { width: '62mm', alignItems: 'center', paddingTop: '2mm' },
  // .office  font-size:6.5pt font-weight:700 margin-bottom:3mm
  officeLabel: { fontSize: 6.5, fontFamily: 'Helvetica-Bold', marginBottom: '3mm' },
  // .document-title  font-size:9pt font-weight:700 margin-bottom:1.5mm
  documentTitle: { fontSize: 9, fontFamily: 'Helvetica-Bold', marginBottom: '1.5mm' },
  // .number-row  flexDirection:row align:baseline gap:4mm
  folioRow: { flexDirection: 'row', alignItems: 'flex-end', gap: '4mm' },
  // .number-label  font-size:9pt font-weight:700
  folioLabel: { fontSize: 9, fontFamily: 'Helvetica-Bold' },
  // .number-value  font-size:13pt font-weight:700 letter-spacing:1px
  folioValue: { fontSize: 13, fontFamily: 'Helvetica-Bold', letterSpacing: 1 },

  // ── Fields table (.fields-table) ─────────────────────────────────────────
  // margin-top:3mm margin-bottom:5mm
  fieldsRow: { flexDirection: 'row', marginTop: '3mm', marginBottom: '5mm', alignItems: 'flex-end' },
  // .field-label  font-size:8.5pt font-weight:700 white-space:nowrap width:26mm
  fieldLabel: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', width: '26mm' },
  // .field-value  border-bottom:1px solid #000 font-size:8.5pt padding-bottom:1mm
  fieldValue: {
    fontSize: 8.5,
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    paddingBottom: '1mm',
    marginRight: '5mm',
  },
  // .date-label  width:16mm
  dateLabel: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', width: '16mm' },
  // .date-value  width:42mm text-align:center border-bottom:1px
  dateValue: {
    fontSize: 8.5,
    width: '42mm',
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    paddingBottom: '1mm',
  },

  // .request-text  font-size:8.5pt font-weight:700
  requestText: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', marginBottom: '3mm' },

  // ── Items table ──────────────────────────────────────────────────────────
  // border-collapse emulado: contenedor con borderLeft+borderTop,
  // celdas con borderRight+borderBottom
  tableWrap: {
    borderLeftWidth: 1,
    borderTopWidth: 1,
    borderColor: '#000',
  },
  tableRow: { flexDirection: 'row' },

  // th: background:#bfbfbf font-size:7.5pt font-weight:700 height:6mm padding:.8mm 1mm text-align:center
  th: {
    backgroundColor: '#bfbfbf',
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    paddingTop: '0.8mm',
    paddingBottom: '0.8mm',
    paddingLeft: '1mm',
    paddingRight: '1mm',
    textAlign: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#000',
    height: '6mm',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // td: todas las celdas crecen juntas (alignItems:'stretch' por defecto en tableRow)
  td: {
    fontSize: 7.5,
    paddingTop: '0.4mm',
    paddingBottom: '0.4mm',
    paddingLeft: '1mm',
    paddingRight: '1mm',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#000',
    minHeight: '5.5mm',
    justifyContent: 'center',
  },

  // .qty  width:22mm text-align:center
  colQty: { width: '22mm', textAlign: 'center' },
  // .unit  width:21mm text-align:center
  colUnit: { width: '21mm', textAlign: 'center' },
  // .description  flex:1 text-align:center
  colDesc: { flex: 1, textAlign: 'center' },
  // .cost  width:36mm text-align:right
  colCost: { width: '36mm', textAlign: 'right' },
  // .total  width:30mm text-align:right
  colTotal: { width: '30mm', textAlign: 'right' },

  // ── Destination (.destination) ───────────────────────────────────────────
  // grid-template-columns:63mm 1fr margin-top:3mm column-gap:1mm
  destinationRow: { flexDirection: 'column', marginTop: '3mm', gap: '1mm' },
  // .destination-label  font-size:8.5pt font-weight:700 margin-bottom:1mm
  destinationLabel: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', width: '63mm' },
  // .destination-text  font-size:8pt line-height:1.15
  destinationText: { fontSize: 8, lineHeight: 1.15, flex: 1 },

  // ── Signatures (.signatures) ─────────────────────────────────────────────
  // margin-top:3mm
  signaturesRow: { flexDirection: 'row', marginTop: '10mm' },
  // .authorized / .requested  width:30% text-align:center
  signatureCol: { width: '30%', alignItems: 'center' },
  signatureSpacer: { flex: 1 },
  // .signature-title  margin-bottom:4mm
  signatureTitle: { fontSize: 8, marginBottom: '4mm', textAlign: 'center' },
  // .signature-line  border-bottom:1px solid #000 width:48mm margin:0 auto 2mm
  signatureLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    width: '48mm',
    marginBottom: '2mm',
  },
  // .name  font-size:9pt text-align:center
  signatureName: { fontSize: 9, textAlign: 'center' },

  // ── Footer (.footer-note) ────────────────────────────────────────────────
  // font-size:8pt font-weight:700 line-height:1.3 padding:0 14mm text-align:center margin-top:3mm
  footerNote: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.3,
    textAlign: 'center',
    marginTop: '3mm',
    paddingLeft: '14mm',
    paddingRight: '14mm',
  },

  // fila que empuja la etiqueta a la derecha
  copyLabelRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexShrink: 0,
  },
  copyLabel: {
    color: '#d01313',
    fontSize: 13,
    fontFamily: 'Helvetica-Bold',
  },
});

// ─── Tipos ─────────────────────────────────────────────────────────────────
export interface SolicitudPdfItem {
  description: string;
  quantity: number | null;
  unit: string | null;
  unitCost: number | null;
  total: number | null;
}

export interface SolicitudPdfProps {
  folio: string;
  fecha: string;
  proveedor: string;
  destino: string;
  autorizador?: string | null;
  solicitante?: string | null;
  items: SolicitudPdfItem[];
  empresa: {
    name: string;
    address: string;
    cityLine: string;
    postalCode: string;
    rfc: string;
    phone: string;
    extension: string;
  };
}

// ─── Helpers ───────────────────────────────────────────────────────────────
const LOGO = 'https://i.ibb.co/ZzGvDk0z/logo.png';
function fmtMoney(n: number | null | undefined) {
  if (!n || n === 0) return '';
  return '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtQty(n: number | null | undefined) {
  if (!n || n === 0) return '';
  return n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ─── Componente de una copia (original o copia) ───────────────────────────
function PedidoCopy({ data, label }: { data: SolicitudPdfProps; label: string }) {
  const rows = data.items;

  return (
    <View style={{ flex: 1, flexDirection: 'column' }}>
    {/* contenido — flex:1 lo expande hasta llenar, overflow:hidden impide que desborde */}
    <View style={{ flex: 1, overflow: 'hidden' }}>
      {/* ── Header (.header-table) ─────────────────────────────────────── */}
      <View style={s.headerRow}>
        {/* .logo-cell */}
        <View style={s.logoCell}>
          <Image style={s.logo} src={LOGO} />
        </View>

        {/* .company-cell */}
        <View style={s.companyCell}>
          <Text style={s.companyName}>{data.empresa.name}</Text>
          <Text style={s.companyAddress}>
            {data.empresa.address}{'\n'}
            {data.empresa.cityLine}{'\n'}
            {'C.P. '}{data.empresa.postalCode}{'  R.F.C. '}{data.empresa.rfc}
          </Text>
          <Text style={s.companyPhone}>
            {'TELS: '}{data.empresa.phone}{'  EXTENSION '}{data.empresa.extension}
          </Text>
        </View>

        {/* .document-cell */}
        <View style={s.documentCell}>
          <Text style={s.officeLabel}>OFICINAS GENERALES</Text>
          <Text style={s.documentTitle}>PEDIDO</Text>
          <View style={s.folioRow}>
            <Text style={s.folioLabel}>No.</Text>
            <Text style={s.folioValue}>{data.folio}</Text>
          </View>
        </View>
      </View>

      {/* ── Fields table (.fields-table) ───────────────────────────────── */}
      <View style={s.fieldsRow}>
        <Text style={s.fieldLabel}>Proveedor :</Text>
        <Text style={s.fieldValue}>{data.proveedor}</Text>
        <Text style={s.dateLabel}>Fecha:</Text>
        <Text style={s.dateValue}>{data.fecha}</Text>
      </View>

      {/* .request-text */}
      <Text style={s.requestText}>Solicitamos nos suministre los siguientes articulos</Text>

      {/* ── Items table ────────────────────────────────────────────────── */}
      <View style={s.tableWrap}>
        {/* thead */}
        <View style={s.tableRow}>
          <Text style={[s.th, s.colQty]}>CANTIDAD</Text>
          <Text style={[s.th, s.colUnit]}>UNIDAD</Text>
          <Text style={[s.th, s.colDesc]}>DESCRIPCION</Text>
          <Text style={[s.th, s.colCost]}>Costo por Unidad</Text>
          <Text style={[s.th, s.colTotal]}>TOTAL</Text>
        </View>
        {/* tbody */}
        {rows.map((item, i) => (
          <View key={i} style={s.tableRow}>
            <Text style={[s.td, s.colQty]}>{fmtQty(item.quantity)}</Text>
            <Text style={[s.td, s.colUnit]}>{item.unit ?? ''}</Text>
            <Text style={[s.td, s.colDesc]}>{item.description}</Text>
            <Text style={[s.td, s.colCost]}>{fmtMoney(item.unitCost)}</Text>
            <Text style={[s.td, s.colTotal]}>{fmtMoney(item.total)}</Text>
          </View>
        ))}
      </View>

      {/* ── Destination (.destination) ─────────────────────────────────── */}
      <View style={s.destinationRow}>
        <Text style={s.destinationLabel}>Los articulos se destinara a :</Text>
        <Text style={s.destinationText}>{data.destino}</Text>
      </View>

      {/* ── Signatures (.signatures) ───────────────────────────────────── */}
      <View style={s.signaturesRow}>
        <View style={s.signatureCol}>
          <Text style={s.signatureTitle}>Autorizado por :</Text>
          <View style={s.signatureLine} />
          <Text style={s.signatureName}>{data.autorizador ?? ''}</Text>
        </View>
        <View style={s.signatureSpacer} />
        <View style={s.signatureCol}>
          <Text style={[s.signatureTitle, { marginBottom: 0 }]}>Solicitado por</Text>
          <Text style={s.signatureTitle}>Nombre y Firma</Text>
          <View style={s.signatureLine} />
          <Text style={s.signatureName}>{data.solicitante ?? ''}</Text>
        </View>
      </View>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <Text style={s.footerNote}>
        Agradecemos devolver la copia de esta solicitud con los articulos y posteriormente
        presentar el original junto con la factura para su liquidacion.
      </Text>

    </View>{/* fin contenido */}

    {/* etiqueta siempre al fondo derecho */}
    <View style={s.copyLabelRow}>
      <Text style={s.copyLabel}>{label}</Text>
    </View>
    </View>
  );
}

// ─── Documento PDF ─────────────────────────────────────────────────────────
export function SolicitudPdf(props: SolicitudPdfProps) {
  return (
    <Document>
      <Page size="LETTER" style={s.page}>
        <View style={s.copyWrapper}>
          <PedidoCopy data={props} label="ORIGINAL" />
        </View>
        <View style={s.cutLine} />
        <View style={s.copyWrapper}>
          <PedidoCopy data={props} label="COPIA" />
        </View>
      </Page>
    </Document>
  );
}
