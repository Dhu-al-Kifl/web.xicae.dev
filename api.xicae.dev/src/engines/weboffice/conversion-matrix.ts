/**
 * conversion-matrix.ts - Offline Document, Spreadsheet, Presentation & Data Conversion Matrix Engine
 * Matches weboffice.xicae.dev converter hub standards.
 */

export interface ConverterPlan {
  sourceFormat: string;
  targetFormat: string;
  category: 'document' | 'spreadsheet' | 'presentation' | 'publishing' | 'data';
  lossless: boolean;
  mimeSource: string;
  mimeTarget: string;
  standardSource: string;
  standardTarget: string;
  recommendedPipeline: string[];
  webofficeDeeplink: string;
  supported: boolean;
  notes: string;
}

const MIME_MAP: Record<string, string> = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  odt: 'application/vnd.oasis.opendocument.text',
  fodt: 'application/vnd.oasis.opendocument.text-flat-xml',
  rtf: 'application/rtf',
  pdf: 'application/pdf',
  markdown: 'text/markdown',
  md: 'text/markdown',
  mdx: 'text/mdx',
  html: 'text/html',
  txt: 'text/plain',
  epub: 'application/epub+zip',
  tex: 'application/x-tex',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odp: 'application/vnd.oasis.opendocument.presentation',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
  fods: 'application/vnd.oasis.opendocument.spreadsheet-flat-xml',
  csv: 'text/csv',
  tsv: 'text/tab-separated-values',
  json: 'application/json',
  jsonl: 'application/x-ndjson',
  yaml: 'text/yaml',
  xml: 'application/xml'
};

const STANDARD_MAP: Record<string, string> = {
  docx: 'ISO/IEC 29500-1 (OOXML WordprocessingML)',
  odt: 'ISO/IEC 26300 (OpenDocument Text)',
  fodt: 'OASIS OpenDocument Flat XML',
  rtf: 'Microsoft RTF 1.9.1',
  pdf: 'ISO 32000-2 (PDF 2.0)',
  markdown: 'CommonMark 0.31.2 Standard',
  md: 'CommonMark 0.31.2 Standard',
  mdx: 'Unified MDX 3.0',
  html: 'W3C HTML5 Standard',
  txt: 'Unicode UTF-8 Plain Text',
  epub: 'IDPF EPUB 3.3',
  tex: 'Donald Knuth TeX / LaTeX 2e',
  pptx: 'ISO/IEC 29500-1 (PresentationML)',
  odp: 'ISO/IEC 26300 (ODF Presentation)',
  xlsx: 'ISO/IEC 29500-1 (SpreadsheetML)',
  ods: 'ISO/IEC 26300 (ODF Spreadsheet)',
  fods: 'OASIS Flat XML Spreadsheet',
  csv: 'IETF RFC 4180 Standard',
  tsv: 'IANA Tab-Separated Values',
  json: 'ECMA-404 / RFC 8259 Standard',
  jsonl: 'JSON Lines Stream Format',
  yaml: 'YAML 1.2 Specification',
  xml: 'W3C Extensible Markup Language 1.0'
};

const DOC_FORMATS = new Set(['docx', 'odt', 'fodt', 'rtf', 'pdf', 'markdown', 'md', 'mdx', 'html', 'txt', 'epub', 'tex']);
const SHEET_FORMATS = new Set(['xlsx', 'ods', 'fods', 'csv', 'tsv', 'json', 'jsonl', 'yaml', 'xml']);
const PRES_FORMATS = new Set(['pptx', 'odp']);

export function getConversionPlan(rawFrom: string, rawTo: string): ConverterPlan {
  const from = rawFrom.trim().toLowerCase().replace(/^\./, '');
  const to = rawTo.trim().toLowerCase().replace(/^\./, '');

  let category: ConverterPlan['category'] = 'document';
  if (SHEET_FORMATS.has(from) || SHEET_FORMATS.has(to)) {
    category = to === 'pdf' ? 'publishing' : 'spreadsheet';
  } else if (PRES_FORMATS.has(from) || PRES_FORMATS.has(to)) {
    category = 'presentation';
  } else if (from === 'json' || from === 'yaml' || to === 'json' || to === 'yaml') {
    category = 'data';
  }

  const mimeSource = MIME_MAP[from] || 'application/octet-stream';
  const mimeTarget = MIME_MAP[to] || 'application/octet-stream';
  const standardSource = STANDARD_MAP[from] || 'Standard Office Specification';
  const standardTarget = STANDARD_MAP[to] || 'Standard Office Specification';

  const isLossless = (from === 'csv' && to === 'tsv') ||
    (from === 'tsv' && to === 'csv') ||
    (from === 'markdown' && to === 'md') ||
    (from === 'docx' && to === 'odt') ||
    (from === 'xlsx' && to === 'ods') ||
    (from === 'json' && to === 'yaml');

  const pipeline: string[] = [];
  let notes = '';

  if (category === 'spreadsheet') {
    pipeline.push(`Parse ${from.toUpperCase()} stream into in-memory tabular record grid.`);
    pipeline.push(`Normalize column schema, header types, and empty values.`);
    pipeline.push(`Serialize structured records into target ${to.toUpperCase()} specification.`);
    notes = `Direct tabular conversion between ${from.toUpperCase()} and ${to.toUpperCase()}. Preserves cell values and row coordinates.`;
  } else if (category === 'presentation') {
    pipeline.push(`Extract presentation slide hierarchy and text shapes from ${from.toUpperCase()}.`);
    pipeline.push(`Parse titles, bullet hierarchies, presenter notes, and embedded assets.`);
    pipeline.push(`Compile extracted slides into target ${to.toUpperCase()} document/presentation structure.`);
    notes = `Preserves slide outline structure and presenter notes.`;
  } else if (to === 'pdf') {
    pipeline.push(`Ingest ${from.toUpperCase()} layout, styles, and vector elements.`);
    pipeline.push(`Execute client-side layout pagination with standard ISO margins.`);
    pipeline.push(`Render high-fidelity vector PDF conforming to ${standardTarget}.`);
    notes = `Produces immutable, print-ready vector PDF document.`;
  } else {
    pipeline.push(`Deconstruct ${from.toUpperCase()} AST, headings, paragraphs, and styling attributes.`);
    pipeline.push(`Remap inline formatting (bold, italic, links, lists, code spans).`);
    pipeline.push(`Synthesize output ${to.toUpperCase()} markup or OpenDocument container.`);
    notes = `Clean structural conversion adhering to ${standardTarget}.`;
  }

  const supported = Boolean(MIME_MAP[from] && MIME_MAP[to]);
  const targetRoute = to === 'pdf'
    ? 'pdf'
    : category === 'spreadsheet'
      ? 'sheets'
      : category === 'presentation'
        ? 'slides'
        : 'docs';
  const webofficeDeeplink = `https://weboffice.xicae.dev/${targetRoute}/`;

  return {
    sourceFormat: from,
    targetFormat: to,
    category,
    lossless: isLossless,
    mimeSource,
    mimeTarget,
    standardSource,
    standardTarget,
    recommendedPipeline: pipeline,
    webofficeDeeplink,
    supported,
    notes
  };
}

export function getSupportedFormats() {
  return {
    documents: Array.from(DOC_FORMATS),
    spreadsheets: Array.from(SHEET_FORMATS),
    presentations: Array.from(PRES_FORMATS)
  };
}
