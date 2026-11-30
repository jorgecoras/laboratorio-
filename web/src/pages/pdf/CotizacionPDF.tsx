import {
  Document, Page, Text, View, StyleSheet, Image, Font,
} from '@react-pdf/renderer';
import type { Cotizacion } from '../../types/comercial';

// Sin guiones automáticos: los nombres de cliente se parten solo por espacios
Font.registerHyphenationCallback((word) => [word]);

// ─── Colores ROCAP ────────────────────────────────────────────────────────────
const C = {
  naranja:      '#E8711A',
  naranjaClaro: '#F59C4A',
  naranjaFondo: '#FDEBD0',
  azulOscuro:   '#1A3A5C',
  azulMedio:    '#2A5080',
  grisFondo:    '#F5F5F5',
  grisLinea:    '#CCCCCC',
  grisTxt:      '#555555',
  negro:        '#1A1A1A',
  blanco:       '#FFFFFF',
  rojo:         '#CC0000',
  tablaHeader:  '#D4894B',
  tablaSubtot:  '#E8C99A',
  tablaGrupoA:  '#F5E6D0',
  tablaGrupoB:  '#EAF0EA',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
// La hoja histórica mide 776.52x1200 pt; para que la portada tenga el mismo
// tamaño que las demás páginas se escala para encajar en A4 (con márgenes
// laterales blancos, sin deformar la imagen).
const COVER_W = 776.52;
const COVER_H = 1200;
const A4_W = 595.28;
const A4_H = 841.89;
const COVER_SCALE = (A4_H - 1) / COVER_H;
const COVER_LEFT = (A4_W - COVER_W * COVER_SCALE) / 2;
const ck = (v: number) => v * COVER_SCALE;

const pen = (v: number) =>
  v.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fechaStr = (iso: string) =>
  new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });

// ─── Estilos ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // ── PORTADA (hoja histórica real, escalada a A4) ──
  portadaHoja: {
    position: 'absolute', left: 0, top: 0, width: A4_W, height: A4_H,
  },
  portadaFondo: {
    position: 'absolute', top: 0, left: COVER_LEFT,
    width: COVER_W * COVER_SCALE, height: A4_H - 1,
  },
  cotNumero: {
    position: 'absolute', left: COVER_LEFT + ck(20), top: ck(119), width: ck(336),
    fontFamily: 'Helvetica-Bold', color: '#E0E0DA', lineHeight: 1.2, letterSpacing: ck(2),
  },
  clienteBloque: {
    position: 'absolute', left: COVER_LEFT + ck(433.5), top: ck(599.5), width: ck(310),
  },
  prepLabel: {
    fontSize: ck(25), fontFamily: 'Helvetica-Bold', color: '#C00000', lineHeight: 1.2,
  },
  clienteNombre: {
    fontSize: ck(22.5), fontFamily: 'Helvetica-Bold', color: '#000000', lineHeight: 1.18, marginTop: ck(33),
  },
  rucLabel: {
    fontSize: ck(26), fontFamily: 'Helvetica-Bold', color: '#C00000', lineHeight: 1.02,
  },
  rucValor: {
    fontSize: ck(24), fontFamily: 'Helvetica-Bold', color: '#000000', lineHeight: 1.11,
  },
  fechaPortada: {
    position: 'absolute', left: COVER_LEFT + ck(206), top: ck(1035), width: ck(175), height: ck(42),
  },
  fechaTexto: {
    position: 'absolute', fontFamily: 'Helvetica-Bold', fontSize: ck(29),
    color: '#59AFC6', letterSpacing: ck(0.5),
  },

  // ── PÁGINA CUERPO ──
  pagina: {
    paddingTop: 28, paddingHorizontal: 36, paddingBottom: 50,
    fontSize: 9, color: C.negro, fontFamily: 'Helvetica',
  },
  encabezado: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14, paddingBottom: 7,
    borderBottomWidth: 2, borderBottomColor: C.naranja,
  },
  encEmpresa: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: C.naranja },
  encCodigo:  { fontSize: 8.5, color: C.grisTxt },
  saludo:     { fontSize: 9, lineHeight: 1.5, marginBottom: 12, color: C.negro },
  secTitulo:  { fontSize: 10, fontFamily: 'Helvetica-Bold', color: C.negro, marginBottom: 2, marginTop: 8 },
  secSubTxt:  { fontSize: 9, color: C.grisTxt, marginBottom: 10, marginLeft: 16 },

  // Tabla
  tabla:         { borderWidth: 1, borderColor: C.grisLinea, marginBottom: 10 },
  thRow:         { flexDirection: 'row', backgroundColor: C.tablaHeader, paddingVertical: 5 },
  thTxt:         { fontSize: 8, fontFamily: 'Helvetica-Bold', color: C.blanco, textAlign: 'center' },
  grupoRow:      { flexDirection: 'row', paddingVertical: 4, paddingHorizontal: 6 },
  grupoTxt:      { fontSize: 8, fontFamily: 'Helvetica-Bold', color: C.negro },
  fila:          { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.grisLinea, paddingVertical: 5, paddingHorizontal: 4 },
  filaAlt:       { backgroundColor: '#FAFAFA' },
  td:            { fontSize: 8, color: C.negro },
  subtotalRow:   { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.grisLinea, backgroundColor: C.tablaSubtot, paddingVertical: 5, paddingHorizontal: 4 },
  subtotalTxt:   { fontSize: 8, fontFamily: 'Helvetica-Bold', color: C.negro, textAlign: 'right' },
  igvRow:        { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.grisLinea, backgroundColor: C.blanco, paddingVertical: 5, paddingHorizontal: 4 },
  totalRow:      { flexDirection: 'row', backgroundColor: C.tablaHeader, paddingVertical: 6, paddingHorizontal: 4 },
  totalTxt:      { fontSize: 9, fontFamily: 'Helvetica-Bold', color: C.blanco, textAlign: 'right' },

  colItem:   { width: 32, textAlign: 'center' },
  colDesc:   { flex: 1 },
  colUnidad: { width: 42, textAlign: 'center' },
  colCant:   { width: 32, textAlign: 'center' },
  colCU:     { width: 55, textAlign: 'right' },
  colTotal:  { width: 60, textAlign: 'right' },

  notaBold:  { fontSize: 8.5, fontFamily: 'Helvetica-Bold', color: C.negro, lineHeight: 1.5, marginBottom: 8 },
  bullet:    { fontSize: 8.5, color: C.negro, lineHeight: 1.5, marginLeft: 10, marginBottom: 2 },

  footer:    { position: 'absolute', bottom: 10, left: 36, right: 36, flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.grisLinea, paddingTop: 4 },
  footerTxt: { fontSize: 7, color: C.grisTxt },
});

// ─── PORTADA ──────────────────────────────────────────────────────────────────
// Hoja histórica real (web/public/pdf/portada-rocap.jpg) con los datos variables
// dibujados encima en las mismas posiciones del original.

// "COT-0008-2026-RO" → "N°008-2026-RO" (formato de las hojas históricas)
const numeroPortada = (codigo: string): string => {
  const m = /^COT-0*(\d+)-(\d{4})-RO$/i.exec(codigo.trim());
  return m ? `N°${m[1].padStart(3, '0')}-${m[2]}-RO` : codigo;
};

const OUTLINE_OFFSETS: Array<[number, number]> = [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]];

const Portada = ({ cotizacion }: { cotizacion: Cotizacion }) => {
  const numero = numeroPortada(cotizacion.codigo);
  const tamNumero = Math.min(43, Math.floor(330 / (0.58 * Math.max(numero.length, 8))));
  const fecha = fechaStr(cotizacion.creado_en);
  return (
    <Page size="A4" style={{ backgroundColor: C.blanco }}>
      <View style={s.portadaHoja}>
        <Image src="/pdf/portada-rocap.jpg" style={s.portadaFondo} />

        <Text style={[s.cotNumero, { fontSize: ck(tamNumero) }]}>{numero}</Text>

        <View style={s.clienteBloque}>
          <Text style={s.prepLabel}>PREPARADO PARA:</Text>
          <Text style={s.clienteNombre}>{cotizacion.cliente.razon_social.toUpperCase()}</Text>
          {cotizacion.cliente.ruc ? (
            <>
              <Text style={s.rucLabel}>RUC:</Text>
              <Text style={s.rucValor}>{cotizacion.cliente.ruc}</Text>
            </>
          ) : null}
        </View>

        {/* Fecha con contorno, como en la hoja original */}
        <View style={s.fechaPortada}>
          {OUTLINE_OFFSETS.map(([dx, dy]) => (
            <Text key={`${dx}-${dy}`} style={[s.fechaTexto, { left: ck(dx), top: ck(dy) }]}>{fecha}</Text>
          ))}
          <Text style={[s.fechaTexto, { left: 0, top: 0, color: C.blanco }]}>{fecha}</Text>
        </View>
      </View>
    </Page>
  );
};

// ─── DOCUMENTO PRINCIPAL ──────────────────────────────────────────────────────
interface Props { cotizacion: Cotizacion; }

export const CotizacionPDFDoc = ({ cotizacion }: Props) => {
  const version  = cotizacion.versiones[0];
  const detalles = version?.detalles ?? [];
  const cargosAdicionales = version?.cargos_adicionales ?? [];
  const pred     = version?.predicciones_ml?.[0];

  const gastosServicio = detalles;

  const sub01     = gastosServicio.reduce((t, d) => t + Number(d.precio_unit ?? 0) * d.cantidad, 0);
  const sub02     = cargosAdicionales.reduce((t, cargo) => t + Number(cargo.precio_unit) * cargo.cantidad, 0);
  const subTotal  = sub01 + sub02;
  const igv       = subTotal * 0.18;
  const total     = subTotal + igv;
  const mlVal     = pred ? Number(pred.valor_predicho) : null;
  const tieneGastosServicio = gastosServicio.length > 0;
  const tieneGastosAdmin = cargosAdicionales.length > 0;

  return (
    <Document title={`Cotización ${cotizacion.codigo}`} author="CORPORACIÓN ROCAP S.A.C.">

      {/* ═══ PÁGINA 1 — PORTADA ═══ */}
      <Portada cotizacion={cotizacion} />

      {/* ═══ PÁGINA 2 — CUERPO ═══ */}
      <Page size="A4" style={s.pagina}>

        {/* Encabezado */}
        <View style={s.encabezado} fixed>
          <View>
            <Text style={s.encEmpresa}>CORPORACIÓN ROCAP S.A.C.</Text>
            <Text style={s.encCodigo}>CONSTRUCCION & CONSULTORIA & AMBIENTE</Text>
          </View>
          <Text style={s.encCodigo}>{cotizacion.codigo}  ·  {fechaStr(cotizacion.creado_en)}</Text>
        </View>

        {/* Saludo */}
        <Text style={s.saludo}>
          {`De mi consideración:\nPor medio del presente nos es grato saludarlo y a la vez atender su solicitud de cotización:\n`}
          {cotizacion.solicitud?.descripcion?.split('\n')[0] ?? 'Monitoreo de la calidad ambiental'}
          {` asciende al siguiente monto:`}
        </Text>

        {/* Sección costo */}
        <Text style={s.secTitulo}>I.   Costo Base del servicio</Text>
        <Text style={s.secSubTxt}>A continuación, se detallan los costos para el servicio solicitado:</Text>

        {/* ── TABLA ── */}
        <View style={s.tabla}>
          {/* Header */}
          <View style={s.thRow}>
            <Text style={[s.thTxt, s.colItem]}>ITEM</Text>
            <Text style={[s.thTxt, s.colDesc]}>DESCRIPCIÓN</Text>
            <Text style={[s.thTxt, s.colUnidad]}>UNIDAD</Text>
            <Text style={[s.thTxt, s.colCant]}>CANT.</Text>
            <Text style={[s.thTxt, s.colCU]}>C.U (s/.)</Text>
            <Text style={[s.thTxt, s.colTotal]}>COSTO{'\n'}TOTAL</Text>
          </View>

          {/* Grupo A */}
          {tieneGastosServicio && (
            <View style={[s.grupoRow, { backgroundColor: C.tablaGrupoA }]}>
              <Text style={[s.grupoTxt, { flex: 1 }]}>A. GASTOS POR CONCEPTO:</Text>
            </View>
          )}
          {gastosServicio.map((d, i) => (
            <View key={d.id_detalle} style={[s.fila, i % 2 === 1 ? s.filaAlt : {}]}>
              <Text style={[s.td, s.colItem]}>{i + 1}</Text>
              <View style={s.colDesc}>
                <Text style={s.td}>{d.servicio.nombre.toUpperCase()}</Text>
                {d.servicio.descripcion && <Text style={{ fontSize: 7, color: C.grisTxt }}>{d.servicio.descripcion}</Text>}
              </View>
              <Text style={[s.td, s.colUnidad]}>UND</Text>
              <Text style={[s.td, s.colCant]}>{d.cantidad}</Text>
              <Text style={[s.td, s.colCU]}>{pen(Number(d.precio_unit ?? 0))}</Text>
              <Text style={[s.td, s.colTotal, { fontFamily: 'Helvetica-Bold' }]}>
                {pen(Number(d.precio_unit ?? 0) * d.cantidad)}
              </Text>
            </View>
          ))}
          {tieneGastosServicio && (
            <View style={s.subtotalRow}>
              <Text style={[s.subtotalTxt, { flex: 1 }]}>SUBTOTAL 01</Text>
              <Text style={[s.subtotalTxt, s.colTotal]}>{pen(sub01)}</Text>
            </View>
          )}

          {/* Grupo B */}
          {tieneGastosAdmin && (
            <>
              <View style={[s.grupoRow, { backgroundColor: C.tablaGrupoB }]}>
                <Text style={[s.grupoTxt, { flex: 1 }]}>B. GASTOS ADMINISTRATIVOS</Text>
              </View>
              {cargosAdicionales.map((cargo, i) => (
                <View
                  key={cargo.id_cargo_adicional}
                  style={[s.fila, i % 2 === 1 ? s.filaAlt : {}]}
                >
                  <Text style={[s.td, s.colItem]}>{gastosServicio.length + i + 1}</Text>
                  <View style={s.colDesc}>
                    <Text style={s.td}>{cargo.nombre.toUpperCase()}</Text>
                    {cargo.descripcion && <Text style={{ fontSize: 7, color: C.grisTxt }}>{cargo.descripcion}</Text>}
                  </View>
                  <Text style={[s.td, s.colUnidad]}>UND</Text>
                  <Text style={[s.td, s.colCant]}>{cargo.cantidad}</Text>
                  <Text style={[s.td, s.colCU]}>{pen(Number(cargo.precio_unit))}</Text>
                  <Text style={[s.td, s.colTotal, { fontFamily: 'Helvetica-Bold' }]}>
                    {pen(Number(cargo.precio_unit) * cargo.cantidad)}
                  </Text>
                </View>
              ))}
              <View style={s.subtotalRow}>
                <Text style={[s.subtotalTxt, { flex: 1 }]}>SUBTOTAL 02</Text>
                <Text style={[s.subtotalTxt, s.colTotal]}>{pen(sub02)}</Text>
              </View>
            </>
          )}

          {/* Suma */}
          <View style={[s.subtotalRow, { backgroundColor: C.tablaSubtot }]}>
            <Text style={[s.subtotalTxt, { flex: 1 }]}>SUBTOTAL 01 + SUBTOTAL 02</Text>
            <Text style={[s.subtotalTxt, s.colTotal]}>{pen(subTotal)}</Text>
          </View>
          <View style={s.igvRow}>
            <Text style={[s.subtotalTxt, { flex: 1, color: C.grisTxt }]}>IGV 18%</Text>
            <Text style={[s.subtotalTxt, s.colTotal, { color: C.grisTxt }]}>{pen(igv)}</Text>
          </View>
          <View style={s.totalRow}>
            <Text style={[s.totalTxt, { flex: 1 }]}>TOTAL</Text>
            <Text style={[s.totalTxt, s.colTotal]}>{pen(total)}</Text>
          </View>
        </View>

        {/* Badge ML */}
        {mlVal !== null && (
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F0FF', borderWidth: 1, borderColor: '#C4B5FD', borderRadius: 3, padding: 6, marginBottom: 10 }}>
            <Text style={{ fontSize: 7.5, color: '#5B21B6' }}>
              🤖 Ref. ML (interno): estimado histórico S/ {pen(mlVal)}  ·  {pred?.modelo?.nombre ?? 'GradientBoosting'}
            </Text>
          </View>
        )}

        {/* Notas */}
        <Text style={[s.notaBold, { marginTop: 8 }]}>
          NOTA: El contratista se encargará de dar las facilidades de ingreso al personal. También de la movilidad que se encargará de recoger a los monitoristas y llevar los equipos. La movilidad deberá estar a disposición de los monitoristas durante el periodo que se realice el monitoreo.
        </Text>

        <Text style={s.secTitulo}>1.1. Monitoreo</Text>
        <Text style={{ fontSize: 8.5, color: C.negro, marginLeft: 10, marginBottom: 4 }}>Se considera en el monitoreo lo siguiente:</Text>
        {['Metodologías estandarizadas para la toma de muestras, acondicionamiento y su transporte para el análisis.',
          'La medición de parámetros en campo se realizará con equipos que cuentan con Certificado de Calibración Vigente, certificados por INACAL.',
          'Para el trabajo de campo ASIGNAR un personal que nos indique el punto de monitoreo.',
        ].map((t, i) => <Text key={i} style={s.bullet}>• {t}</Text>)}

        <Text style={[s.secTitulo, { marginTop: 8 }]}>1.2. Análisis</Text>
        <Text style={{ fontSize: 8.5, color: C.negro, marginLeft: 10, marginBottom: 4 }}>Se considera en el monitoreo lo siguiente:</Text>
        {['El análisis de las muestras será realizado por un laboratorio acreditado por INACAL.',
          'Según el requerimiento de análisis se evaluarán los parámetros correspondientes.',
        ].map((t, i) => <Text key={i} style={s.bullet}>• {t}</Text>)}

        {/* VII. Confidencialidad */}
        <Text style={[s.secTitulo, { marginTop: 12 }]}>VII. CONFIDENCIALIDAD</Text>
        {['7.1 Toda la información proporcionada por el cliente será tratada con carácter confidencial.',
          '7.2 CORPORACIÓN ROCAP S.A.C se compromete a no divulgar información sin autorización del cliente, salvo requerimiento de autoridad competente.',
          '7.3 Los resultados del monitoreo serán de uso exclusivo del cliente.',
        ].map((t, i) => <Text key={i} style={s.bullet}>{t}</Text>)}

        {/* VIII. Responsabilidad */}
        <Text style={[s.secTitulo, { marginTop: 10 }]}>VIII. RESPONSABILIDAD:</Text>
        {['8.1 El servicio será ejecutado conforme a metodologías estandarizadas y normativa vigente.',
          '8.2 Los resultados reflejan las condiciones del momento del monitoreo y deben ser interpretados dentro de ese contexto.',
          '8.3 La responsabilidad del proveedor se limita al alcance del servicio contratado.',
        ].map((t, i) => <Text key={i} style={s.bullet}>{t}</Text>)}

        {/* IX. Aceptación */}
        <Text style={[s.secTitulo, { marginTop: 10, fontSize: 11 }]}>IX. ACEPTACIÓN DEL SERVICIO:</Text>
        <Text style={[s.bullet, { marginLeft: 0, marginTop: 4 }]}>La prestación de la presente cotización implica la conformidad con los términos establecidos.</Text>
        <Text style={[s.bullet, { marginLeft: 0, marginTop: 4 }]}>La confirmación podrá realizarse mediante:</Text>
        {['Orden de servicio', 'Confirmación de la cotización por correo electrónico', 'Contrato.'].map((t, i) => (
          <Text key={i} style={[s.bullet, { color: C.naranja }]}>    -  {t}</Text>
        ))}

        {/* X. Datos empresa */}
        <Text style={[s.secTitulo, { marginTop: 10, fontSize: 11 }]}>X. DATOS DE LA EMPRESA:</Text>
        {[
          ['Razón Social:', 'CORPORACIÓN ROCAP S.A.C.'],
          ['RUC:', '20608600168'],
          ['Correo:', 'corporacion.rocap.sac@gmail.com'],
          ['Cuenta Corriente Soles:', '5003004843240 INTERBANK'],
          ['CCI:', '00350000300484324062'],
          ['Cuenta de Detracciones:', '00381409341 Banco de la Nación'],
        ].map(([lbl, val], i) => (
          <View key={i} style={{ flexDirection: 'row', marginLeft: 10, marginBottom: 2 }}>
            <Text style={{ fontSize: 8.5, color: C.negro }}>    -  </Text>
            <Text style={{ fontSize: 8.5, fontFamily: 'Helvetica-Bold', color: C.negro, marginRight: 4 }}>{lbl}</Text>
            <Text style={{ fontSize: 8.5, color: C.negro }}>{val}</Text>
          </View>
        ))}

        {/* Atentamente */}
        <View style={{ marginTop: 22 }}>
          <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold', color: C.negro }}>Atentamente,</Text>
          <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold', color: C.negro }}>CORPORACIÓN ROCAP S.A.C.</Text>
        </View>

        {/* Footer */}
        <View style={s.footer} fixed>
          <Text style={s.footerTxt}>CORPORACIÓN ROCAP S.A.C.  ·  Construcción & Consultoría & Ambiente</Text>
          <Text style={s.footerTxt} render={({ pageNumber, totalPages }) => `Pág. ${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
};
