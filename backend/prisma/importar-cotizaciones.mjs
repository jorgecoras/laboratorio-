import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import mammoth from 'mammoth';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const defaultInputDirectory = resolve(scriptDirectory, '..', '..', 'importaciones_cotizaciones');
const argumentsList = process.argv.slice(2);
const commitRequested = argumentsList.includes('--commit');

function getOption(name) {
  const index = argumentsList.indexOf(name);
  return index < 0 ? undefined : argumentsList[index + 1];
}

function printUsage() {
  console.log([
    'Uso:',
    '  npm run datos:importar -- --preview',
    '  npm run datos:importar -- --commit --admin-id <id_admin>',
    'Opciones:',
    '  --input <ruta>   Carpeta con subcarpetas por año (por defecto, importaciones_cotizaciones)',
    '  --output <ruta>  CSV de revisión (por defecto, previsualizacion_carga.csv dentro de la carpeta)',
  ].join('\n'));
}

function validateArguments() {
  const allowed = new Set(['--preview', '--commit', '--admin-id', '--input', '--output', '--help']);
  const unknown = argumentsList.find((argument) => argument.startsWith('--') && !allowed.has(argument));
  if (unknown) throw new Error(`Opción desconocida: ${unknown}`);
  if (argumentsList.includes('--preview') && commitRequested) {
    throw new Error('Usa --preview o --commit, no ambos.');
  }
  for (const option of ['--admin-id', '--input', '--output']) {
    if (argumentsList.includes(option) && !getOption(option)) {
      throw new Error(`Falta el valor para ${option}.`);
    }
  }
}

function tidy(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function extractLabelValue(text, label) {
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const labelPattern = new RegExp(`(?:^|\\b)${label}\\s*[:\\-]?\\s*(.*)$`, 'i');
  const otherLabels = /\s+(?:FECHA|DIRECCI[ÓO]N|R\.?U\.?C\.?|TEL[ÉE]FONO|CONTACTO|E-MAIL|EMAIL)\s*[:\\-]/i;

  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(labelPattern);
    if (!match) continue;

    let value = match[1] || '';
    if (!value) {
      value = lines.slice(index + 1).find((line) => line && !/^(?:R\.?U\.?C\.?|FECHA|CLIENTE)\b/i.test(line)) || '';
    }
    value = tidy(value.split(otherLabels)[0] || '').replace(/^[:\-\s]+|[:\-\s]+$/g, '');
    if (value && !/^[_\.\-]+$/.test(value)) return value;
  }

  return '';
}

function extractCandidateFields(text, fileName, year) {
  const filenameCode = fileName.match(/(?:COTIZACI[ÓO]N\s*(?:N[°º#]\s*)?|COTI?[-.\s]*)(\d{1,5})(?:[-./\s]*(20\d{2}))?/i);
  const documentCode = text.match(/COTIZACI[ÓO]N\s*(?:N[°º#]\s*)?([A-Z0-9][A-Z0-9./-]{1,30})/i);
  const code = documentCode?.[1] || filenameCode?.[0]?.trim() || '';
  const version = fileName.match(/(?:[-_\s])V(\d+)\b/i)?.[1] || '';
  const yearsInName = [...new Set(fileName.match(/20\d{2}/g) || [])];
  const date = text.match(/\bFECHA\s*[:.]?\s*([0-3]?\d[./-][01]?\d[./-](?:20\d{2}|\d{2}))/i)?.[1]
    || text.match(/\b([0-3]?\d\s+DE\s+[A-ZÁÉÍÓÚÑ]+\s+DEL?\s+20\d{2})\b/i)?.[1]
    || '';
  const rucMatch = text.match(/\bR\.?\s*U\.?\s*C\.?\s*[:.\-]?\s*([0-9][0-9.\-\s]{8,20})/i);
  const rucDigits = rucMatch?.[1].replace(/\D/g, '') || '';
  const totalMatches = [...text.matchAll(/\bTOTAL\b[^\d]{0,30}(\d[\d,]*(?:\.\d{1,2})?)/gi)];
  const total = totalMatches.at(-1)?.[1] || '';
  const currency = /\b(?:S\/\.?|PEN)\b/i.test(text) ? 'PEN'
    : /\b(?:US\$|USD|DÓLARES?)\b/i.test(text) ? 'USD'
      : '';
  const client = extractLabelValue(text, 'PREPARADO\\s+PARA')
    || extractLabelValue(text, 'CLIENTE');
  const warnings = [];

  if (!code) warnings.push('codigo_no_detectado');
  if (!client) warnings.push('cliente_no_detectado');
  if (!date) warnings.push('fecha_no_detectada');
  if (rucDigits.length !== 11) warnings.push('ruc_no_detectado_o_incompleto');
  if (!total) warnings.push('total_no_detectado');
  if (text.trim().length < 50) warnings.push('sin_texto_extraible_posible_escaneo');
  if (yearsInName.some((filenameYear) => filenameYear !== year)) warnings.push('anio_en_nombre_no_coincide_con_carpeta');

  return {
    codigo_candidato: code,
    version_candidata: version || null,
    cliente_candidato: client || null,
    ruc_candidato: rucDigits.length === 11 ? rucDigits : null,
    fecha_candidata: date || null,
    moneda_candidata: currency || null,
    total_candidato: total || null,
    anio_carpeta: year,
    anios_en_nombre: yearsInName,
    requiere_revision: true,
    observaciones: warnings,
  };
}

function parseAmount(value) {
  const amount = value.replace(/\s/g, '');
  const commaIndex = amount.lastIndexOf(',');
  const dotIndex = amount.lastIndexOf('.');
  let normalized = amount;

  if (commaIndex >= 0 && dotIndex >= 0) {
    normalized = commaIndex > dotIndex
      ? amount.replace(/\./g, '').replace(',', '.')
      : amount.replace(/,/g, '');
  } else if (commaIndex >= 0) {
    normalized = /,\d{1,2}$/.test(amount)
      ? amount.replace(',', '.')
      : amount.replace(/,/g, '');
  } else if (dotIndex >= 0 && /^\d{1,3}(?:\.\d{3})+$/.test(amount)) {
    normalized = amount.replace(/\./g, '');
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function extractPriceItems(text) {
  const hasPenUnitPrice = /\bPEN\b|C\.?\s*U\.?\s*\(?\s*S\s*\/|(?:^|\s)S\/\.?(?:\s|$)/i.test(text);
  if (!hasPenUnitPrice) return [];

  const items = [];
  const rowPattern = /^\s*(\d{1,3})\s+(.+?)\s+([A-ZÁÉÍÓÚÑ0-9./-]{1,12})\s+([\d,.]+)\s+([\d,.]+)\s+([\d,.]+)\s*$/i;
  const lines = text.split(/\r?\n/).map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);

  const addItem = (itemNumber, description, unit, quantityText, unitPriceText, totalText) => {
    const quantity = parseAmount(quantityText);
    const unitPrice = parseAmount(unitPriceText);
    const lineTotal = parseAmount(totalText);
    if (!description || quantity === null || unitPrice === null || lineTotal === null) return;
    if (quantity <= 0 || unitPrice < 0 || lineTotal < 0) return;
    if (Math.abs(quantity * unitPrice - lineTotal) > 0.02) return;

    items.push({
      item: Number(itemNumber),
      descripcion: tidy(description),
      unidad: unit.toUpperCase(),
      cantidad: quantity,
      precio_unit: unitPrice,
      total: lineTotal,
    });
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const match = line.match(rowPattern);
    if (match) {
      const [, itemNumber, description, unit, quantity, unitPrice, total] = match;
      addItem(itemNumber, description, unit, quantity, unitPrice, total);
      continue;
    }

    if (!/^\d{1,3}$/.test(line)) continue;
    const [description, unit, quantity, unitPrice, total] = lines.slice(index + 1, index + 6);
    if (!description || !unit || !quantity || !unitPrice || !total) continue;
    if (!/^(?:UND?\.?|UNID\.?|D[IÍ]A|KG|M[23]|GLB|INF\.?|SERV(?:ICIO)?|PTO\.?)$/i.test(unit)) continue;
    if (!/^[\d,.]+$/.test(quantity) || !/^[\d,.]+$/.test(unitPrice) || !/^[\d,.]+$/.test(total)) continue;
    if (/^(?:DESCRIPCI[ÓO]N|UNIDAD|CANT\.?|C\.?\s*U\.?|COSTO)$/i.test(description)) continue;

    addItem(line, description, unit, quantity, unitPrice, total);
  }

  return items;
}

async function extractPdf(buffer) {
  const document = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true }).promise;
  try {
    const pages = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ('str' in item ? `${item.str}${item.hasEOL ? '\n' : ' '}` : ''))
        .join('');
      pages.push(pageText);
    }
    return { text: pages.join('\n'), pages: document.numPages, parserWarnings: [] };
  } finally {
    await document.destroy();
  }
}

async function extractDocx(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return {
    text: result.value,
    pages: null,
    parserWarnings: result.messages.map((message) => message.message),
  };
}

function csvCell(value) {
  const text = value == null ? '' : Array.isArray(value) ? value.join('; ') : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

async function readDocuments(inputDirectory) {
  const entries = await readdir(inputDirectory, { withFileTypes: true });
  const yearDirectories = entries
    .filter((entry) => entry.isDirectory() && /^\d{4}$/.test(entry.name))
    .sort((left, right) => left.name.localeCompare(right.name));
  const documents = [];

  for (const yearDirectory of yearDirectories) {
    const directory = resolve(inputDirectory, yearDirectory.name);
    const files = (await readdir(directory, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && ['.pdf', '.docx'].includes(extname(entry.name).toLowerCase()))
      .sort((left, right) => left.name.localeCompare(right.name));

    for (const file of files) {
      const filePath = resolve(directory, file.name);
      const buffer = await readFile(filePath);
      const hash = createHash('sha256').update(buffer).digest('hex');
      const extension = extname(file.name).toLowerCase();
      let extracted;
      let parserError = null;

      try {
        extracted = extension === '.pdf'
          ? await extractPdf(buffer)
          : await extractDocx(buffer);
      } catch (error) {
        parserError = error instanceof Error ? error.message : String(error);
        extracted = { text: '', pages: null, parserWarnings: [] };
      }

      const fields = extractCandidateFields(extracted.text, file.name, yearDirectory.name);
      const priceItems = extractPriceItems(extracted.text);
      if (parserError) fields.observaciones.push(`error_de_lectura: ${parserError}`);
      fields.observaciones.push(...extracted.parserWarnings.map((warning) => `parser: ${warning}`));
      if (priceItems.length === 0) fields.observaciones.push('sin_partidas_con_precio_unitario_extraibles');

      documents.push({
        relativePath: relative(inputDirectory, filePath).split(sep).join('/'),
        fileName: file.name,
        format: extension.slice(1),
        year: yearDirectory.name,
        hash,
        pageCount: extracted.pages,
        extractedCharacters: extracted.text.trim().length,
        priceItems,
        fields,
      });
      if (documents.length % 20 === 0) {
        console.log(`Documentos analizados: ${documents.length}`);
      }
    }
  }

  if (documents.length === 0) {
    throw new Error(`No se encontraron archivos PDF o DOCX dentro de ${inputDirectory}.`);
  }
  return documents;
}

function addDuplicateWarnings(documents) {
  const hashes = new Map();
  for (const document of documents) {
    hashes.set(document.hash, (hashes.get(document.hash) || 0) + 1);
  }
  for (const document of documents) {
    if (hashes.get(document.hash) > 1) {
      document.fields.observaciones.push('archivo_identico_detectado');
    }
  }
}

async function writePreview(documents, outputPath) {
  const headers = [
    'anio_carpeta',
    'archivo',
    'formato',
    'codigo_candidato',
    'version_candidata',
    'cliente_candidato',
    'ruc_candidato',
    'fecha_candidata',
    'moneda_candidata',
    'total_candidato',
    'partidas_con_precio',
    'paginas',
    'caracteres_extraidos',
    'huella_sha256',
    'observaciones',
  ];
  const lines = [headers, ...documents.map((document) => [
    document.year,
    document.fileName,
    document.format,
    document.fields.codigo_candidato,
    document.fields.version_candidata,
    document.fields.cliente_candidato,
    document.fields.ruc_candidato,
    document.fields.fecha_candidata,
    document.fields.moneda_candidata,
    document.fields.total_candidato,
    document.priceItems.map((item) => `${item.descripcion} | ${item.cantidad} ${item.unidad} x ${item.precio_unit}`).join('; '),
    document.pageCount,
    document.extractedCharacters,
    document.hash,
    document.fields.observaciones,
  ])].map((row) => row.map(csvCell).join(',')).join('\r\n');

  await writeFile(outputPath, `\uFEFF${lines}\r\n`, 'utf8');
}

async function loadIntoStaging(documents, adminId) {
  if (!adminId) throw new Error('La carga requiere --admin-id <id_admin>.');
  const dotenv = await import('dotenv');
  dotenv.config({ path: resolve(scriptDirectory, '..', '.env') });
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL no está configurada en backend/.env.');

  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient();
  try {
    return await prisma.$transaction(async (transaction) => {
      const source = await transaction.datos_FuenteRecopilacion.upsert({
        where: { nombre: 'Cotizaciones históricas 2023-2026' },
        create: {
          nombre: 'Cotizaciones históricas 2023-2026',
          tipo: 'documentos_cotizacion',
          descripcion: 'Documentos extraídos para revisión; no son cotizaciones comerciales aprobadas.',
        },
        update: {},
      });
      const originIds = documents.map((document) => `sha256:${document.hash}`);
      const existing = await transaction.datos_RegistroRecopilado.findMany({
        where: { id_origen: { in: originIds } },
        select: { id_origen: true, id_registro_captura: true, datos_raw: true },
      });
      const existingById = new Map(existing.map((record) => [record.id_origen, record]));
      const existingIds = new Set(existingById.keys());
      const pending = documents.filter((document) => !existingIds.has(`sha256:${document.hash}`));
      const updates = documents.filter((document) => {
        const record = existingById.get(`sha256:${document.hash}`);
        const rawData = record?.datos_raw;
        const existingPriceItems = rawData && typeof rawData === 'object' && !Array.isArray(rawData)
          ? rawData.items_precio_candidatos
          : null;
        return record
          && document.priceItems.length > 0
          && (!Array.isArray(existingPriceItems) || existingPriceItems.length === 0);
      });

      if (pending.length === 0 && updates.length === 0) {
        return { inserted: 0, updated: 0, duplicates: documents.length, loteId: null };
      }

      let loteId = null;
      let inserted = 0;
      if (pending.length > 0) {
        const batch = await transaction.datos_LoteRecopilacion.create({
          data: {
            id_fuente: source.id_fuente,
            id_admin: adminId,
            estado: 'completado',
          },
        });
        loteId = batch.id_lote_captura;
        const result = await transaction.datos_RegistroRecopilado.createMany({
          data: pending.map((document) => ({
            id_lote_captura: loteId,
            id_origen: `sha256:${document.hash}`,
            procesado: false,
            datos_raw: {
              tipo: 'cotizacion_historica',
              ruta_relativa: document.relativePath,
              archivo: document.fileName,
              formato: document.format,
              huella_sha256: document.hash,
              paginas: document.pageCount,
              caracteres_extraidos: document.extractedCharacters,
              items_precio_candidatos: document.priceItems,
              ...document.fields,
            },
          })),
        });
        inserted = result.count;
      }

      for (const document of updates) {
        const record = existingById.get(`sha256:${document.hash}`);
        const rawData = record?.datos_raw && typeof record.datos_raw === 'object' && !Array.isArray(record.datos_raw)
          ? record.datos_raw
          : {};
        await transaction.datos_RegistroRecopilado.update({
          where: { id_registro_captura: record.id_registro_captura },
          data: {
            datos_raw: {
              ...rawData,
              items_precio_candidatos: document.priceItems,
            },
          },
        });
      }

      return {
        inserted,
        updated: updates.length,
        duplicates: documents.length - pending.length,
        loteId,
      };
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  validateArguments();
  if (argumentsList.includes('--help')) {
    printUsage();
    return;
  }
  const inputDirectory = resolve(getOption('--input') || defaultInputDirectory);
  const outputPath = resolve(getOption('--output') || resolve(inputDirectory, 'previsualizacion_carga.csv'));
  const documents = await readDocuments(inputDirectory);
  addDuplicateWarnings(documents);
  await writePreview(documents, outputPath);

  console.log(`Documentos revisados: ${documents.length}`);
  console.log(`Partidas históricas con precio unitario detectadas: ${documents.reduce((total, document) => total + document.priceItems.length, 0)}`);
  console.log(`Vista previa: ${outputPath}`);
  console.log('La extracción es preliminar; todos los registros quedan marcados para revisión.');

  if (commitRequested) {
    const result = await loadIntoStaging(documents, getOption('--admin-id'));
    console.log(`Registros agregados al área de revisión: ${result.inserted}`);
    console.log(`Registros históricos actualizados con partidas detectadas: ${result.updated}`);
    console.log(`Archivos ya registrados (omitidos): ${result.duplicates}`);
    if (result.loteId) console.log(`Lote de recopilación: ${result.loteId}`);
    console.log('No se crearon clientes ni cotizaciones comerciales.');
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
