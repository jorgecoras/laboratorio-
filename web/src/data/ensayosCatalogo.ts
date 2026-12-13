export type MatrizEnsayo = 'AGUA' | 'AIRE' | 'SUELO' | 'RUIDO';

export interface EnsayoCatalogo {
  codigo: string;
  nombre: string;
  matriz: MatrizEnsayo;
  precio_unit: number;
  metodo?: string;
  acreditacion?: string;
  grupo?: 'GASES' | 'PARTICULADO';
}

export const MATRICES: Array<{ id: MatrizEnsayo; nombre: string; descripcion: string }> = [
  { id: 'AGUA', nombre: 'Agua', descripcion: 'Análisis fisicoquímico y microbiológico de agua' },
  { id: 'AIRE', nombre: 'Aire', descripcion: 'Monitoreo de calidad del aire (gases y material particulado)' },
  { id: 'SUELO', nombre: 'Suelo', descripcion: 'Análisis de contaminantes en suelo' },
  { id: 'RUIDO', nombre: 'Ruido', descripcion: 'Monitoreo de niveles de ruido ambiental' },
];

export const ENSAYOS: EnsayoCatalogo[] = [
  // ── AGUA ──────────────────────────────────────────────────────────────────
  { codigo: 'AGUA-PH', nombre: 'Potencial de hidrógeno (pH)', matriz: 'AGUA', precio_unit: 50, metodo: 'MULTIPARÁMETRO ACREDITADO IN SITU', acreditacion: 'INACAL' },
  { codigo: 'AGUA-COND', nombre: 'Conductividad', matriz: 'AGUA', precio_unit: 50, acreditacion: 'INACAL' },
  { codigo: 'AGUA-OD', nombre: 'Oxígeno disuelto', matriz: 'AGUA', precio_unit: 50, acreditacion: 'INACAL' },
  { codigo: 'AGUA-TEMP', nombre: 'Temperatura', matriz: 'AGUA', precio_unit: 50, acreditacion: 'INACAL' },
  { codigo: 'AGUA-ACEITES', nombre: 'Aceites y Grasas Método infrarrojo', matriz: 'AGUA', precio_unit: 100, metodo: 'ASTM D7066 - 04(2017)', acreditacion: 'INACAL' },
  { codigo: 'AGUA-CN-TOTAL', nombre: 'Cianuro Total', matriz: 'AGUA', precio_unit: 50, metodo: 'SMEWW-APHA-AWWA-WEF Part. 4500-CN-C, F. 24th Ed.', acreditacion: 'INACAL' },
  { codigo: 'AGUA-CN-LIBRE', nombre: 'Cianuro Libre', matriz: 'AGUA', precio_unit: 40, metodo: 'SMEWW-APHA-AWWA-WEF Part. 4500-CN- F. 24th Ed.', acreditacion: 'NO' },
  { codigo: 'AGUA-CLORUROS', nombre: 'Cloruros', matriz: 'AGUA', precio_unit: 30 },
  { codigo: 'AGUA-DUREZA', nombre: 'Dureza Total', matriz: 'AGUA', precio_unit: 20 },
  { codigo: 'AGUA-NITRATOS', nombre: 'Nitratos', matriz: 'AGUA', precio_unit: 30 },
  { codigo: 'AGUA-NITRITOS', nombre: 'Nitritos', matriz: 'AGUA', precio_unit: 30 },
  { codigo: 'AGUA-AMONIACO', nombre: 'Amoniaco', matriz: 'AGUA', precio_unit: 40 },
  { codigo: 'AGUA-COLOR', nombre: 'Color Verdadero', matriz: 'AGUA', precio_unit: 30 },
  { codigo: 'AGUA-DBO', nombre: 'Demanda Bioquímica de Oxígeno', matriz: 'AGUA', precio_unit: 50 },
  { codigo: 'AGUA-DQO', nombre: 'Demanda Química de Oxígeno', matriz: 'AGUA', precio_unit: 30 },
  { codigo: 'AGUA-FENOLES', nombre: 'Fenoles', matriz: 'AGUA', precio_unit: 220 },
  { codigo: 'AGUA-FLUORUROS', nombre: 'Fluoruros', matriz: 'AGUA', precio_unit: 25 },
  { codigo: 'AGUA-FOSFORO', nombre: 'Fósforo Total', matriz: 'AGUA', precio_unit: 50 },
  { codigo: 'AGUA-SST', nombre: 'Sólidos Suspendidos Totales', matriz: 'AGUA', precio_unit: 30 },
  { codigo: 'AGUA-TURBIDEZ', nombre: 'Turbidez', matriz: 'AGUA', precio_unit: 20 },
  { codigo: 'AGUA-SULFATOS', nombre: 'Sulfatos', matriz: 'AGUA', precio_unit: 30 },
  { codigo: 'AGUA-METALES-ICP', nombre: 'Metales ICP masa', matriz: 'AGUA', precio_unit: 150 },
  { codigo: 'AGUA-COLIF-FECALES', nombre: 'Coliformes Fecales por Número más probable (NMP)', matriz: 'AGUA', precio_unit: 50 },
  { codigo: 'AGUA-COLIF-TOTALES', nombre: 'Coliformes Totales', matriz: 'AGUA', precio_unit: 50 },
  { codigo: 'AGUA-PARASITARIAS', nombre: 'Formas parasitarias', matriz: 'AGUA', precio_unit: 100 },
  { codigo: 'AGUA-ECOLI', nombre: 'Escherichia coli por Número más probable (NMP)', matriz: 'AGUA', precio_unit: 60 },
  { codigo: 'AGUA-MICRO-ACUATICOS', nombre: 'Microorganismos acuáticos de vida libre (fitoplancton y zooplancton)', matriz: 'AGUA', precio_unit: 130 },
  { codigo: 'AGUA-HETEROTROFICAS', nombre: 'Bacterias Heterotróficas', matriz: 'AGUA', precio_unit: 50 },
  { codigo: 'AGUA-HUEVOS', nombre: 'Huevos, helmintos y larvas', matriz: 'AGUA', precio_unit: 120 },

  // ── AIRE ──────────────────────────────────────────────────────────────────
  { codigo: 'AIRE-CO', nombre: 'Monóxido de Carbono (CO)', matriz: 'AIRE', precio_unit: 100, grupo: 'GASES', metodo: 'Peter O. Warner "Analysis of air pollutants". 1976 (Validado). No incluye muestreo.', acreditacion: 'INACAL' },
  { codigo: 'AIRE-NO2', nombre: 'Dióxido de Nitrógeno (NO₂)', matriz: 'AIRE', precio_unit: 100, grupo: 'GASES', metodo: 'ASTM D1607-91. 2011. (Validado Modificado y Aplicado Fuera del Alcance) No incluye muestreo.', acreditacion: 'INACAL' },
  { codigo: 'AIRE-SO2', nombre: 'Dióxido de Azufre (SO₂)', matriz: 'AIRE', precio_unit: 100, grupo: 'GASES' },
  { codigo: 'AIRE-H2S', nombre: 'Sulfuro de Hidrógeno (H₂S)', matriz: 'AIRE', precio_unit: 100, grupo: 'GASES' },
  { codigo: 'AIRE-C6H6', nombre: 'Benceno (C₆H₆)', matriz: 'AIRE', precio_unit: 100, grupo: 'GASES' },
  { codigo: 'AIRE-PM10-BV', nombre: 'PM 10 Bajo Volumen', matriz: 'AIRE', precio_unit: 100, grupo: 'PARTICULADO', metodo: 'R-LAB-02. EPA CFR 40, Appendix L. Part 50. 2017 (VALIDADO-2021)', acreditacion: 'IAS' },
  { codigo: 'AIRE-PM25-BV', nombre: 'PM 2.5 Bajo Volumen', matriz: 'AIRE', precio_unit: 100, grupo: 'PARTICULADO', metodo: 'R-LAB-01. EPA CFR 40, Appendix L. Part 50. 2017 (VALIDADO-2021)', acreditacion: 'IAS' },
  { codigo: 'AIRE-PM10-AV', nombre: 'PM 10 Alto Volumen', matriz: 'AIRE', precio_unit: 100, grupo: 'PARTICULADO' },
  { codigo: 'AIRE-PB-PM10', nombre: 'Plomo (Pb) en PM 10', matriz: 'AIRE', precio_unit: 100, grupo: 'PARTICULADO' },
  { codigo: 'AIRE-HG', nombre: 'Mercurio Gaseoso Total', matriz: 'AIRE', precio_unit: 100, grupo: 'PARTICULADO' },

  // ── SUELO ─────────────────────────────────────────────────────────────────
  { codigo: 'SUELO-BTEX', nombre: 'BTEX (Benceno, Tolueno, Etilbenceno, Xilenos)', matriz: 'SUELO', precio_unit: 190, metodo: 'EPA METHOD 8260 D', acreditacion: 'IAS' },
  { codigo: 'SUELO-PAH', nombre: 'PAHs (HAP: Benzo[a]pireno, Naftaleno)', matriz: 'SUELO', precio_unit: 230, metodo: 'EPA METHOD 8270 E', acreditacion: 'IAS' },
  { codigo: 'SUELO-F1', nombre: 'Hidrocarburos Fracción 1 (C6 - C10)', matriz: 'SUELO', precio_unit: 160, metodo: 'EPA METHOD 8015C Rev. 03, 2007', acreditacion: 'IAS' },
  { codigo: 'SUELO-TPH-C10C28', nombre: 'Hidrocarburos Totales de Petróleo (C10 - C28)', matriz: 'SUELO', precio_unit: 150 },
  { codigo: 'SUELO-TPH-C28C40', nombre: 'Hidrocarburos Totales de Petróleo (C28 - C40)', matriz: 'SUELO', precio_unit: 150 },
  { codigo: 'SUELO-PCB', nombre: "PCB's (PCB-28, 52, 101, 118, 138, 153, 180, Total)", matriz: 'SUELO', precio_unit: 200 },
  { codigo: 'SUELO-SVOC', nombre: 'SVOCs / Compuestos Orgánicos Volátiles (COVs)', matriz: 'SUELO', precio_unit: 200 },
  { codigo: 'SUELO-METALES', nombre: 'Metales Totales', matriz: 'SUELO', precio_unit: 180 },
  { codigo: 'SUELO-CR6', nombre: 'Cromo VI', matriz: 'SUELO', precio_unit: 50 },
  { codigo: 'SUELO-CN-LIBRE', nombre: 'Cianuro Libre', matriz: 'SUELO', precio_unit: 60 },

  // ── RUIDO ─────────────────────────────────────────────────────────────────
  { codigo: 'RUIDO-DIURNO', nombre: 'Decibeles en Periodo Diurno (DB)', matriz: 'RUIDO', precio_unit: 150, acreditacion: 'INACAL' },
  { codigo: 'RUIDO-NOCTURNO', nombre: 'Decibeles en Periodo Nocturno (DB)', matriz: 'RUIDO', precio_unit: 150, acreditacion: 'INACAL' },
];

export const ensayosPorMatriz = (matriz: MatrizEnsayo): EnsayoCatalogo[] =>
  ENSAYOS.filter((ensayo) => ensayo.matriz === matriz);

// ── Reglas automáticas de alquileres para monitoreo de aire ───────────────────
export const PRECIO_ALQUILER_GASES = 250;
export const PRECIO_ALQUILER_EQUIPO = 250;
export const PRECIO_ESTACION_METEOROLOGICA = 250;

export const CODIGOS_GASES = new Set(['AIRE-CO', 'AIRE-NO2', 'AIRE-SO2', 'AIRE-H2S', 'AIRE-C6H6']);
export const CODIGOS_PARTICULADO_MEDIBLE = new Set(['AIRE-PM10-BV', 'AIRE-PM25-BV', 'AIRE-PM10-AV']);

export interface CargoAutomatico {
  clave: string;
  nombre: string;
  descripcion: string;
  cantidad: number;
  precio_unit: number;
}

/**
 * Genera los alquileres que el Excel suma automáticamente al elegir
 * parámetros de aire:
 *  - Alquiler de gases: cualquier gas seleccionado.
 *  - Alquiler de equipo: al elegir PM10/PM2.5; con más de dos elecciones ×2.
 *  - Estación meteorológica: cualquier ensayo de aire.
 */
export const calcularCargosAire = (codigosSeleccionados: Set<string>): CargoAutomatico[] => {
  const cargos: CargoAutomatico[] = [];
  const hayAire = codigosSeleccionados.size > 0;
  if (!hayAire) return cargos;

  const hayGases = [...codigosSeleccionados].some((codigo) => CODIGOS_GASES.has(codigo));
  const pmSeleccionados = [...codigosSeleccionados].filter((codigo) => CODIGOS_PARTICULADO_MEDIBLE.has(codigo)).length;

  if (hayGases) {
    cargos.push({
      clave: 'alquiler-gases',
      nombre: 'Alquiler de gases',
      descripcion: 'Se suma automáticamente al elegir parámetros gaseosos',
      cantidad: 1,
      precio_unit: PRECIO_ALQUILER_GASES,
    });
  }

  if (pmSeleccionados > 0) {
    cargos.push({
      clave: 'alquiler-equipo',
      nombre: 'Alquiler de equipo de material particulado',
      descripcion: 'Se suma al elegir PM10 / PM2.5; con más de dos elecciones se duplica',
      cantidad: pmSeleccionados > 2 ? 2 : 1,
      precio_unit: PRECIO_ALQUILER_EQUIPO,
    });
  }

  cargos.push({
    clave: 'estacion-meteorologica',
    nombre: 'Alquiler de estación meteorológica',
    descripcion: 'Aplica a todo monitoreo de parámetros de aire',
    cantidad: 1,
    precio_unit: PRECIO_ESTACION_METEOROLOGICA,
  });

  return cargos;
};
