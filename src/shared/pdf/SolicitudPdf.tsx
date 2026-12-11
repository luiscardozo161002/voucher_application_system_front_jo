import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer';

const s = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#000',
    padding: '8mm',
    backgroundColor: '#fff',
  },

  copyWrapper: {
    height: '127mm',
    flexDirection: 'column',
  },

  cutLine: {
    borderTopWidth: 2,
    borderTopColor: '#222',
    borderTopStyle: 'dashed',
    marginTop: '4mm',
    marginBottom: '4mm',
  },

  headerRow: { flexDirection: 'row', marginBottom: '2mm' },

  logoCell: { width: '28mm', alignItems: 'center', justifyContent: 'flex-start' },
  logo: { width: '25mm', height: '25mm', objectFit: 'contain' },
  companyCell: { flex: 1, alignItems: 'center', paddingTop: '2mm' },
  companyName: { fontSize: 9, fontFamily: 'Helvetica-Bold', marginBottom: '1.5mm' },
  companyAddress: { fontSize: 6, lineHeight: 1.1, textAlign: 'center', marginBottom: '1.5mm' },
  companyPhone: { fontSize: 7.5 },
  documentCell: { width: '62mm', alignItems: 'center', paddingTop: '2mm' },
  officeLabel: { fontSize: 6.5, fontFamily: 'Helvetica-Bold', marginBottom: '3mm' },
  documentTitle: { fontSize: 9, fontFamily: 'Helvetica-Bold', marginBottom: '1.5mm' },
  folioRow: { flexDirection: 'row', alignItems: 'flex-end', gap: '4mm' },
  folioLabel: { fontSize: 9, fontFamily: 'Helvetica-Bold' },
  folioValue: { fontSize: 13, fontFamily: 'Helvetica-Bold', letterSpacing: 1 },
  fieldsRow: { flexDirection: 'row', marginTop: '3mm', marginBottom: '5mm', alignItems: 'flex-end' },
  fieldLabel: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', width: '26mm' },
  fieldValue: {
    fontSize: 8.5,
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    paddingBottom: '1mm',
    marginRight: '5mm',
  },
  dateLabel: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', width: '16mm' },
  dateValue: {
    fontSize: 8.5,
    width: '42mm',
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    paddingBottom: '1mm',
  },

  requestText: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', marginBottom: '3mm' },
  tableWrap: {
    borderLeftWidth: 1,
    borderTopWidth: 1,
    borderColor: '#000',
  },
  tableRow: { flexDirection: 'row' },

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

  colQty: { width: '22mm', textAlign: 'center' },
  colUnit: { width: '21mm', textAlign: 'center' },
  colDesc: { flex: 1, textAlign: 'center' },
  colCost: { width: '36mm', textAlign: 'right' },
  colTotal: { width: '30mm', textAlign: 'right' },

  destinationRow: { flexDirection: 'column', marginTop: '3mm', gap: '1mm' },
  destinationLabel: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', width: '63mm' },
  destinationText: { fontSize: 8, lineHeight: 1.15, flex: 1 },

  signaturesRow: { flexDirection: 'row', marginTop: '10mm' },
  signatureCol: { width: '30%', alignItems: 'center' },
  signatureSpacer: { flex: 1 },
  signatureTitle: { fontSize: 8, marginBottom: '4mm', textAlign: 'center' },
  signatureLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    width: '48mm',
    marginBottom: '2mm',
  },
  signatureName: { fontSize: 9, textAlign: 'center' },

  footerNote: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.3,
    textAlign: 'center',
    marginTop: '3mm',
    paddingLeft: '14mm',
    paddingRight: '14mm',
  },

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

interface SolicitudPdfItem {
  description: string;
  quantity: number | null;
  unit: string | null;
  unitCost: number | null;
  total: number | null;
}

interface SolicitudPdfProps {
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

const LOGO = 'https://i.ibb.co/9k6HMy0J/jo-oficial.png';
function fmtMoney(n: number | null | undefined) {
  if (!n || n === 0) return '';
  return '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtQty(n: number | null | undefined) {
  if (!n || n === 0) return '';
  return n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function PedidoCopy({ data, label }: { data: SolicitudPdfProps; label: string }) {
  const rows = data.items;

  return (
    <View style={{ flex: 1, flexDirection: 'column' }}>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <View style={s.headerRow}>
          <View style={s.logoCell}>
            <Image style={s.logo} src={LOGO} />
          </View>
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

          <View style={s.documentCell}>
            <Text style={s.officeLabel}>OFICINAS GENERALES</Text>
            <Text style={s.documentTitle}>PEDIDO</Text>
            <View style={s.folioRow}>
              <Text style={s.folioLabel}>No.</Text>
              <Text style={s.folioValue}>{data.folio}</Text>
            </View>
          </View>
        </View>

        <View style={s.fieldsRow}>
          <Text style={s.fieldLabel}>Proveedor :</Text>
          <Text style={s.fieldValue}>{data.proveedor}</Text>
          <Text style={s.dateLabel}>Fecha:</Text>
          <Text style={s.dateValue}>{data.fecha}</Text>
        </View>

        <Text style={s.requestText}>Solicitamos nos suministre los siguientes articulos</Text>

        <View style={s.tableWrap}>
          <View style={s.tableRow}>
            <Text style={[s.th, s.colQty]}>CANTIDAD</Text>
            <Text style={[s.th, s.colUnit]}>UNIDAD</Text>
            <Text style={[s.th, s.colDesc]}>DESCRIPCION</Text>
            <Text style={[s.th, s.colCost]}>Costo por Unidad</Text>
            <Text style={[s.th, s.colTotal]}>TOTAL</Text>
          </View>
          {rows.map((item) => (
            <View key={`${item.description}|${item.quantity}|${item.unit}|${item.unitCost}`} style={s.tableRow}>
              <Text style={[s.td, s.colQty]}>{fmtQty(item.quantity)}</Text>
              <Text style={[s.td, s.colUnit]}>{item.unit ?? ''}</Text>
              <Text style={[s.td, s.colDesc]}>{item.description}</Text>
              <Text style={[s.td, s.colCost]}>{fmtMoney(item.unitCost)}</Text>
              <Text style={[s.td, s.colTotal]}>{fmtMoney(item.total)}</Text>
            </View>
          ))}
        </View>

        <View style={s.destinationRow}>
          <Text style={s.destinationLabel}>Los articulos se destinara a :</Text>
          <Text style={s.destinationText}>{data.destino}</Text>
        </View>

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

        <Text style={s.footerNote}>
          Agradecemos devolver la copia de esta solicitud con los articulos y posteriormente
          presentar el original junto con la factura para su liquidacion.
        </Text>

      </View>

      <View style={s.copyLabelRow}>
        <Text style={s.copyLabel}>{label}</Text>
      </View>
    </View>
  );
}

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
