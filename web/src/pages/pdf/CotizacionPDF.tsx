import {
  Document, Page, Text, View, StyleSheet, Image, Svg, Circle, Rect, Path, G,
} from '@react-pdf/renderer';
import type { Cotizacion } from '../../types/comercial';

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
const pen = (v: number) =>
  v.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fechaStr = (iso: string) =>
  new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });

// ─── Estilos ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  portada: { backgroundColor: C.blanco, fontSize: 10 },

  // Bloque superior izquierdo naranja
  bandaCOT: {
    position: 'absolute',
    top: 0, left: 0,
    width: 185, height: 90,
    backgroundColor: C.naranja,
    paddingLeft: 10, paddingTop: 10,
    zIndex: 10,
  },
  cotTitulo: { fontSize: 26, fontFamily: 'Helvetica-Bold', color: C.blanco, letterSpacing: 0.5 },
  cotNumero: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: C.blanco, marginTop: 2 },

  // Área de fondo azul con foto simulada
  fondoPortada: {
    width: '100%',
    height: 782,
    backgroundColor: C.azulMedio,
    position: 'relative',
  },

  // Bloque logo superior derecho
  logoBloque: {
    position: 'absolute',
    top: 15, right: 15,
    width: 170,
    alignItems: 'center',
  },
  logoEmpresa: {
    fontSize: 14, fontFamily: 'Helvetica-Bold',
    color: C.naranja, textAlign: 'center',
  },
  logoSub: {
    fontSize: 7.5, color: C.blanco, textAlign: 'center', marginTop: 1,
  },

  // Bloque cliente inferior derecho
  clienteBloque: {
    position: 'absolute',
    bottom: 180, right: 15,
    width: 185,
    backgroundColor: C.blanco,
    padding: 10,
    borderRadius: 2,
  },
  prepLabel: {
    fontSize: 9, fontFamily: 'Helvetica-Bold',
    color: C.naranja, marginBottom: 4,
  },
  clienteNombre: {
    fontSize: 10, fontFamily: 'Helvetica-Bold',
    color: C.negro, marginBottom: 4,
  },
  rucLabel: {
    fontSize: 9, fontFamily: 'Helvetica-Bold', color: C.rojo,
  },
  rucValor: {
    fontSize: 10, fontFamily: 'Helvetica-Bold', color: C.negro, marginBottom: 4,
  },
  clienteEmail: { fontSize: 8, color: C.grisTxt },

  // Fecha
  fechaPortada: {
    position: 'absolute',
    bottom: 130, left: 15,
    fontSize: 11, fontFamily: 'Helvetica-Bold', color: C.naranjaClaro,
  },

  // Banda inferior naranja — al pie de página
  bandaInf:      { position: 'absolute', bottom: 14, left: 0, right: 0, height: 14, backgroundColor: C.naranja },
  bandaInfClaro: { position: 'absolute', bottom: 0,  left: 0, right: 0, height: 14, backgroundColor: C.naranjaFondo },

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

// ─── COMPONENTE PORTADA SVG ───────────────────────────────────────────────────
// Replica la portada: fondo azul, foto circular izquierda, círculo naranja, edificios

const PortadaSVG = ({ cliente, ruc, correo, codigo, fecha }: {
  cliente: string; ruc?: string | null; correo?: string | null; codigo: string; fecha: string;
}) => (
  <View style={s.portada}>
    {/* ── Fondo azul principal ── */}
    <View style={s.fondoPortada}>

      {/* Foto circular simulada (técnico en campo) — círculo gris oscuro izquierdo */}
      <Svg style={{ position: 'absolute', top: 60, left: -40, width: 260, height: 260 }}>
        <Circle cx="130" cy="130" r="120" fill="#1a4a6e" />
        {/* Silueta técnico simplificada */}
        <Circle cx="130" cy="85" r="22" fill="#3a7ab8" opacity="0.7" />
        <Path d="M95 160 Q130 120 165 160 L170 230 L90 230 Z" fill="#2a6090" opacity="0.8" />
        {/* Casco */}
        <Path d="M108 70 Q130 50 152 70 L155 85 L105 85 Z" fill="#f0f0f0" opacity="0.9" />
        {/* Chaleco verde */}
        <Path d="M100 165 Q130 150 160 165 L165 220 L95 220 Z" fill="#4a8a3a" opacity="0.7" />
        {/* Maquinaria fondo */}
        <Rect x="155" y="140" width="80" height="60" rx="4" fill="#2a5a80" opacity="0.6" />
        <Rect x="160" y="145" width="30" height="20" rx="2" fill="#1a3a5a" opacity="0.8" />
        <Rect x="195" y="145" width="30" height="20" rx="2" fill="#1a3a5a" opacity="0.8" />
      </Svg>

      {/* Círculo decorativo naranja — grande, superior derecho */}
      <Svg style={{ position: 'absolute', top: -30, right: 20, width: 220, height: 220 }}>
        <Circle cx="110" cy="110" r="90" fill="none" stroke={C.naranja} strokeWidth="28" />
        {/* Corte del círculo lado izquierdo para simular el diseño */}
        <Rect x="0" y="0" width="40" height="220" fill={C.azulMedio} />
      </Svg>

      {/* Logo área superior derecho */}
      <View style={[s.logoBloque, { top: 20 }]}>
        {/* Logo texto ROCAP */}
        <Text style={s.logoEmpresa}>CORPORACION ROCAP S.A.C</Text>
        <Text style={s.logoSub}>CONSTRUCCION & CONSULTORIA & AMBIENTE</Text>
        {/* Edificios decorativos bajo el logo */}
        <Svg style={{ marginTop: 8, width: 160, height: 50 }}>
          {/* Edificio 1 */}
          <Rect x="10" y="20" width="18" height="30" fill={C.naranjaClaro} opacity="0.8" />
          <Rect x="12" y="15" width="14" height="8" fill={C.naranjaClaro} opacity="0.8" />
          {/* Edificio 2 */}
          <Rect x="34" y="10" width="22" height="40" fill={C.naranja} opacity="0.9" />
          <Rect x="36" y="5" width="18" height="8" fill={C.naranja} opacity="0.9" />
          {/* Edificio 3 */}
          <Rect x="62" y="18" width="16" height="32" fill={C.naranjaClaro} opacity="0.8" />
          {/* Ventanas */}
          <Rect x="13" y="23" width="4" height="4" fill={C.blanco} opacity="0.6" />
          <Rect x="20" y="23" width="4" height="4" fill={C.blanco} opacity="0.6" />
          <Rect x="37" y="13" width="4" height="4" fill={C.blanco} opacity="0.6" />
          <Rect x="45" y="13" width="4" height="4" fill={C.blanco} opacity="0.6" />
          <Rect x="37" y="22" width="4" height="4" fill={C.blanco} opacity="0.6" />
          <Rect x="45" y="22" width="4" height="4" fill={C.blanco} opacity="0.6" />
        </Svg>
      </View>

      {/* Edificios decorativos inferiores derecha */}
      <Svg style={{ position: 'absolute', bottom: 200, right: 15, width: 180, height: 80 }}>
        <Rect x="5"  y="30" width="22" height="50" fill={C.naranjaClaro} opacity="0.6" />
        <Rect x="7"  y="22" width="18" height="10" fill={C.naranjaClaro} opacity="0.6" />
        <Rect x="33" y="15" width="28" height="65" fill={C.naranja} opacity="0.7" />
        <Rect x="35" y="8"  width="24" height="10" fill={C.naranja} opacity="0.7" />
        <Rect x="68" y="25" width="20" height="55" fill={C.naranjaClaro} opacity="0.6" />
        <Rect x="96" y="35" width="16" height="45" fill={C.naranjaClaro} opacity="0.5" />
        {/* Ventanas */}
        {[6,13,20].map(x => [32,42,52].map(y => (
          <Rect key={`${x}-${y}`} x={x} y={y} width={4} height={4} fill={C.blanco} opacity={0.5} />
        )))}
        {[35,43,51].map(x => [18,28,38,48,58].map(y => (
          <Rect key={`${x}-${y}`} x={x} y={y} width={4} height={4} fill={C.blanco} opacity={0.5} />
        )))}
      </Svg>

      {/* Bloque COTIZACIÓN superior izquierdo */}
      <View style={s.bandaCOT}>
        <Text style={s.cotTitulo}>COTIZACIÓN</Text>
        <Text style={s.cotNumero}>{codigo}</Text>
      </View>

      {/* Bloque cliente */}
      <View style={s.clienteBloque}>
        <Text style={s.prepLabel}>PREPARADO PARA:</Text>
        <Text style={s.clienteNombre}>{cliente}</Text>
        {ruc && <><Text style={s.rucLabel}>RUC:</Text><Text style={s.rucValor}>{ruc}</Text></>}
        {correo && <Text style={s.clienteEmail}>{correo}</Text>}
      </View>

      {/* Fecha */}
      <Text style={s.fechaPortada}>FECHA: {fecha}</Text>
    </View>

    {/* Bandas al pie — posición absoluta en la página */}
    <View style={s.bandaInf} />
    <View style={s.bandaInfClaro} />
  </View>
);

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
      <Page size="A4" style={{ backgroundColor: C.blanco }}>
        <PortadaSVG
          cliente={cotizacion.cliente.razon_social}
          ruc={cotizacion.cliente.ruc}
          correo={cotizacion.cliente.correo}
          codigo={cotizacion.codigo}
          fecha={fechaStr(cotizacion.creado_en)}
        />
      </Page>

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
