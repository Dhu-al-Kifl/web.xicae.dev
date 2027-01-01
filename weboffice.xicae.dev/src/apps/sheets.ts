import '../styles/tokens.css';
import '../styles/shell.css';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Plus,
  Trash2,
  ArrowUpAZ,
  ArrowDownZA,
  BarChart3,
  Undo2,
  Redo2,
  Upload,
  Calculator,
  Sigma,
  Snowflake,
  X,
  Filter,
  Table2,
  FolderOpen,
  Search,
  WrapText,
  Columns3,
} from 'lucide';
import {
  attachMobileNav,
  escapeHtml,
  iconSvg,
  mountShell,
  openPopoverMenu,
  registerWebMcpTools,
  toast,
} from '../core/ui';
import { colLetter, db, formatRelTime, safeFilename, triggerDownload, uid } from '../core/storage';
import {
  colToIdx,
  evaluateSheetFormula,
  FORMULA_CATALOG,
  parseDelimited,
  TAX_PROFILES,
} from '../core/formulas';
import {
  exportCsv,
  exportSheetJson,
  exportSheetMarkdown,
  exportSheetYaml,
  exportTsv,
  exportXlsx,
  importXlsx,
} from '../core/exporters';
import type { CellStyle, SheetTab, WorkbookRecord } from '../core/types';

function makeEmptySheet(name = 'Sheet 1', rows = 50, cols = 20): SheetTab {
  return {
    id: uid('sh'),
    name,
    rows,
    cols,
    cells: {},
    styles: {},
    colWidths: {},
    freezeRow: true,
    freezeCol: false,
    rules: [],
  };
}

const SHEET_TEMPLATES: Array<{ label: string; title: string; cells: Record<string, string>; styles?: Record<string, CellStyle> }> = [
  {
    label: 'Monthly Budget',
    title: 'Monthly Budget',
    cells: {
      A1: 'Category', B1: 'Planned', C1: 'Actual', D1: 'Variance',
      A2: 'Housing', B2: '1500', C2: '1500', D2: '=B2-C2',
      A3: 'Food', B3: '550', C3: '490', D3: '=B3-C3',
      A4: 'Transport', B4: '220', C4: '260', D4: '=B4-C4',
      A5: 'Utilities', B5: '180', C5: '165', D5: '=B5-C5',
      A6: 'Software', B6: '90', C6: '90', D6: '=B6-C6',
      A7: 'Total', B7: '=SUM(B2:B6)', C7: '=SUM(C2:C6)', D7: '=SUM(D2:D6)',
    },
    styles: {
      A1: { bold: true }, B1: { bold: true, align: 'right' }, C1: { bold: true, align: 'right' }, D1: { bold: true, align: 'right' },
      A7: { bold: true }, B7: { bold: true, format: 'currency', currency: '$' }, C7: { bold: true, format: 'currency', currency: '$' }, D7: { bold: true, format: 'currency', currency: '$' },
    },
  },
  {
    label: 'SaaS Metrics',
    title: 'SaaS Metrics',
    cells: {
      A1: 'Month', B1: 'MRR', C1: 'New', D1: 'Churned', E1: 'Net Growth',
      A2: 'Jan', B2: '12000', C2: '2400', D2: '400', E2: '=C2-D2',
      A3: 'Feb', B3: '14000', C3: '2900', D3: '550', E3: '=C3-D3',
      A4: 'Mar', B4: '16350', C4: '3600', D4: '480', E4: '=C4-D4',
      A5: 'Apr', B5: '19470', C5: '4100', D5: '620', E5: '=C5-D5',
      A6: 'Summary', B6: '=AVERAGE(B2:B5)', C6: '=SUM(C2:C5)', D6: '=SUM(D2:D5)', E6: '=SUM(E2:E5)',
    },
  },
  {
    label: 'Loan EMI Calculator',
    title: 'Loan EMI Calculator',
    cells: {
      A1: 'Parameter', B1: 'Value',
      A2: 'Principal', B2: '250000',
      A3: 'Annual Rate', B3: '0.065',
      A4: 'Months', B4: '240',
      A5: 'Monthly Payment', B5: '=PMT(B3/12,B4,-B2)',
      A6: 'Total Paid', B6: '=B5*B4',
      A7: 'Total Interest', B7: '=B6-B2',
    },
  },
];

function formatCellDisplay(val: string | number | boolean, st?: CellStyle): string {
  if (val === '' || val === undefined || val === null) return '';
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  const num = typeof val === 'number' ? val : NaN;
  if (!Number.isNaN(num) && st?.format) {
    const dec = st.decimals ?? (st.format === 'currency' ? 2 : st.format === 'percent' ? 1 : 2);
    if (st.format === 'currency') return `${st.currency || '$'}${num.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec })}`;
    if (st.format === 'percent') return `${(num * 100).toFixed(dec)}%`;
    if (st.format === 'number') return num.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  return String(val);
}

function isLightCellBg(hex: string | undefined): boolean {
  if (!hex) return false;
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(clean)) return false;
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.52;
}

function isDarkCellInk(hex: string | undefined): boolean {
  if (!hex) return false;
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(clean)) return false;
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.30;
}

async function init() {
  const all = await db.workbooks.list();
  const paramId = new URLSearchParams(window.location.search).get('id');
  let wb: WorkbookRecord = (paramId && all.find((x) => x.id === paramId)) || all[0] || {
    id: uid('wb'),
    title: 'Untitled Workbook',
    activeSheetId: '',
    sheets: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  if (!wb.sheets.length) {
    const s = makeEmptySheet('Sheet 1');
    s.cells = {
      A1: 'Item', B1: 'Qty', C1: 'Price', D1: 'Total',
      A2: 'Domain', B2: '1', C2: '12', D2: '=B2*C2',
      A3: 'Compute', B3: '3', C3: '25', D3: '=B3*C3',
      A4: 'Subtotal', D4: '=SUM(D2:D3)',
    };
    s.styles = {
      A1: { bold: true }, B1: { bold: true, align: 'right' }, C1: { bold: true, align: 'right' }, D1: { bold: true, align: 'right' },
      A4: { bold: true }, D4: { bold: true, format: 'currency', currency: '$' },
    };
    wb.sheets = [s];
    wb.activeSheetId = s.id;
    await db.workbooks.save(wb);
  }

  const getSheet = () => wb.sheets.find((s) => s.id === wb.activeSheetId) || wb.sheets[0];
  let selRow = 0;
  let selCol = 0;
  let anchorRow = 0;
  let anchorCol = 0;
  let isDraggingRange = false;
  let filterText = '';
  let drawerTab: 'files' | 'chart' | 'pivot' | 'calc' | 'rules' | null = null;
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  const undoStack: string[] = [];
  const redoStack: string[] = [];

  const shiftFormula = (raw: string, dRow: number, dCol: number): string => {
    if (!raw.startsWith('=')) return raw;
    return raw.replace(/(\$?)([A-Z]{1,2})(\$?)(\d+)/g, (_m, cFix, colStr, rFix, rowStr) => {
      const nc = cFix ? colToIdx(colStr) : Math.max(0, Math.min(25, colToIdx(colStr) + dCol));
      const nr = rFix ? Number(rowStr) : Math.max(1, Number(rowStr) + dRow);
      return `${cFix}${colLetter(nc)}${rFix}${nr}`;
    });
  };
  const parseMergeRange = (m: string) => {
    const [a, b] = m.split(':');
    const p1 = a?.match(/^([A-Z]+)(\d+)$/);
    const p2 = b?.match(/^([A-Z]+)(\d+)$/);
    if (!p1 || !p2) return null;
    const r0 = Math.min(Number(p1[2]) - 1, Number(p2[2]) - 1);
    const r1 = Math.max(Number(p1[2]) - 1, Number(p2[2]) - 1);
    const c0 = Math.min(colToIdx(p1[1]), colToIdx(p2[1]));
    const c1 = Math.max(colToIdx(p1[1]), colToIdx(p2[1]));
    return { r0, r1, c0, c1 };
  };

  const getRangeBounds = () => ({
    r0: Math.min(anchorRow, selRow),
    r1: Math.max(anchorRow, selRow),
    c0: Math.min(anchorCol, selCol),
    c1: Math.max(anchorCol, selCol),
  });
  const forEachSelectedAddr = (fn: (addr: string, r: number, c: number) => void) => {
    const { r0, r1, c0, c1 } = getRangeBounds();
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        fn(`${colLetter(c)}${r + 1}`, r, c);
      }
    }
  };

  const pushUndo = () => {
    undoStack.push(JSON.stringify(getSheet()));
    if (undoStack.length > 40) undoStack.shift();
    redoStack.length = 0;
  };

  const style = document.createElement('style');
  style.textContent = `
    .sh-fxbar { height: 38px; flex-shrink: 0; display: flex; align-items: center; gap: 8px; padding: 0 14px; background: #000000; border-bottom: 1px solid var(--border); }
    .sh-addr { min-width: 62px; height: 26px; padding: 0 10px; display: inline-grid; place-items: center; border-radius: 999px; background: var(--bg-pill-grad); border: 1px solid var(--border); box-shadow: var(--border-rim); font-family: var(--font-mono); font-size: 11px; color: var(--ink-bright); font-weight: 600; flex-shrink: 0; cursor: pointer; }
    .sh-addr:hover { border-color: var(--border-strong); background: var(--bg-pill-hover); }
    .sh-fx { flex: 1; height: 28px; padding: 0 12px; border-radius: 999px; border: 1px solid var(--border); background: rgba(12,12,14,0.95); color: var(--ink); font-family: var(--font-mono); font-size: 12px; outline: none; }
    .sh-fx:focus { border-color: var(--border-strong); }
    .sh-chips { height: 36px; flex-shrink: 0; display: flex; align-items: center; gap: 5px; padding: 0 14px; background: #000000; border-bottom: 1px solid var(--border); overflow-x: auto; scrollbar-width: none; }
    .sh-chips::-webkit-scrollbar { display: none; }
    .sh-chip { height: 24px; padding: 0 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-pill-grad); box-shadow: var(--border-rim); font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-secondary); white-space: nowrap; flex-shrink: 0; transition: border-color var(--t-fast), color var(--t-fast), background var(--t-fast); }
    .sh-chip:hover { border-color: var(--border-strong); color: var(--ink-bright); background: var(--bg-pill-hover); }
    .sh-chip.is-auto { background: var(--cta-bg); border-color: rgba(255,255,255,0.75); color: #050506; font-weight: 700; }
    .sh-grid-wrap { flex: 1; min-width: 0; overflow: auto; background: #000000; position: relative; }
    .sh-table { border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: 12.5px; }
    .sh-th, .sh-rh { background: #050506; color: var(--ink-muted); font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; text-align: center; border-right: 1px solid var(--border); border-bottom: 1px solid var(--border); user-select: none; }
    .sh-th { position: sticky; top: 0; z-index: 6; height: 28px; width: 118px; }
    .sh-col-resizer { position: absolute; top: 0; right: -3px; width: 7px; height: 100%; cursor: col-resize; z-index: 9; }
    .sh-col-resizer:hover { background: rgba(255,255,255,0.35); }
    .sh-rh { position: sticky; left: 0; z-index: 5; width: 44px; height: 28px; }
    .sh-rh-resizer { position: absolute; left: 0; bottom: -3px; width: 100%; height: 6px; cursor: row-resize; z-index: 9; }
    .sh-rh-resizer:hover { background: rgba(255,255,255,0.35); }
    .sh-spark { width: 100%; height: 22px; display: block; }
    .sh-corner { position: sticky; top: 0; left: 0; z-index: 8; width: 44px; height: 28px; background: #050506; border-right: 1px solid var(--border); border-bottom: 1px solid var(--border); }
    .sh-td { height: 28px; border-right: 1px solid rgba(255, 255, 255, 0.06); border-bottom: 1px solid rgba(255, 255, 255, 0.06); padding: 0 9px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink); background: #000000; cursor: cell; font-family: var(--font-sans); vertical-align: middle; user-select: none; }
    .sh-td.is-in-range { background: rgba(255, 255, 255, 0.08); }
    .sh-td.is-sel { box-shadow: inset 0 0 0 1.5px #ffffff; background: rgba(255, 255, 255, 0.10); z-index: 2; position: relative; }
    .sh-td.is-freeze-row { position: sticky; top: 28px; z-index: 4; background: #08080a; border-bottom: 1px solid var(--border-strong); font-weight: 600; color: var(--ink-bright); }
    .sh-td.is-freeze-col { position: sticky; left: 44px; z-index: 3; background: #08080a; border-right: 1px solid var(--border-strong); }
    .sh-td.is-err { color: #fb7185; font-family: var(--font-mono); font-size: 11px; }
    .sh-td input { width: 100%; height: 100%; border: none; outline: none; background: transparent; color: var(--ink-bright); font: inherit; padding: 0; }
    .sh-cell-dd { width: 100%; height: 24px; background: transparent; color: var(--ink-bright); border: none; outline: none; font: inherit; font-size: 12px; cursor: pointer; }
    .sh-cell-dd option { background: #0e0e12; color: #f4f4f6; }
    .sh-tabs { height: 38px; flex-shrink: 0; display: flex; align-items: center; gap: 6px; padding: 0 14px; background: #050506; border-top: 1px solid var(--border); overflow-x: auto; }
    .sh-tab { height: 26px; padding: 0 13px; border-radius: 999px; font-size: 11.5px; font-weight: 500; color: var(--ink-secondary); border: 1px solid var(--border); background: transparent; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast); }
    .sh-tab:hover { color: var(--ink-bright); background: var(--bg-hover); }
    .sh-tab.is-active { background: var(--bg-pill-hover); color: var(--ink-bright); border-color: var(--border-strong); box-shadow: var(--border-rim); }
    .sh-ac { position: fixed; min-width: 240px; max-height: 200px; overflow-y: auto; background: linear-gradient(180deg, #16161a 0%, #0b0b0d 100%); box-shadow: var(--shadow-popover); border-radius: 12px; padding: 5px; z-index: 150; }
    .sh-ac-item { display: flex; justify-content: space-between; gap: 10px; width: 100%; padding: 6px 9px; border-radius: 7px; font-size: 11.5px; text-align: left; }
    .sh-ac-item:hover { background: var(--bg-active); }
    .sh-find-bar { position: fixed; top: 96px; right: 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px; border-radius: 14px; background: linear-gradient(180deg, #16161a 0%, #0b0b0d 100%); border: 1px solid var(--border-strong); box-shadow: var(--shadow-popover); z-index: 140; max-width: 360px; }
    .sh-file-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg-surface-grad); font-size: 12px; cursor: pointer; }
    .sh-file-item.is-cur { border-color: rgba(255,255,255,0.45); background: var(--bg-elevated); }
  `;
  document.head.appendChild(style);

  const shell = await mountShell({
    activeApp: 'sheets',
    title: wb.title,
    editableTitle: true,
    onTitleChange: (t) => {
      wb.title = t || 'Untitled Workbook';
      scheduleSave();
    },
    exportMenu: () => [
      { heading: 'Export Workbook' },
      { label: 'Excel (.xlsx)', icon: Table2, onClick: async () => { const blob = await exportXlsx(wb.sheets); triggerDownload(blob, safeFilename(wb.title, 'xlsx')); toast('Exported .xlsx', 'ok'); } },
      { label: 'CSV (.csv)', onClick: () => triggerDownload(exportCsv(getSheet()), safeFilename(getSheet().name, 'csv')) },
      { label: 'TSV (.tsv)', onClick: () => triggerDownload(exportTsv(getSheet()), safeFilename(getSheet().name, 'tsv')) },
      { label: 'JSON (.json)', onClick: () => triggerDownload(exportSheetJson(getSheet()), safeFilename(getSheet().name, 'json')) },
      { label: 'YAML (.yaml)', onClick: () => triggerDownload(exportSheetYaml(getSheet()), safeFilename(getSheet().name, 'yaml')) },
      { label: 'Markdown Table (.md)', onClick: () => triggerDownload(exportSheetMarkdown(getSheet()), safeFilename(getSheet().name, 'md')) },
      { divider: true },
      { label: 'Import .xlsx / .csv / .tsv', icon: Upload, onClick: () => fileInp.click() },
    ],
    commands: () => [
      ...SHEET_TEMPLATES.map((t) => ({ id: `stpl-${t.label}`, group: 'Templates', label: t.label, icon: Table2, run: () => loadTemplate(t) })),
      { id: 'sh-files', group: 'Workbook', label: 'Switch Workbook', icon: FolderOpen, run: () => toggleDrawer('files') },
      { id: 'sh-find', group: 'Sheets', label: 'Find & Replace', hint: 'Ctrl+F', icon: Search, run: toggleFind },
      { id: 'sh-pivot', group: 'Sheets', label: 'Pivot / Group Summary', icon: Table2, run: () => toggleDrawer('pivot') },
      { id: 'sh-chart', group: 'Sheets', label: 'Open Chart Builder', icon: BarChart3, run: () => toggleDrawer('chart') },
      { id: 'sh-calc', group: 'Sheets', label: 'VAT / GST Calculator', icon: Calculator, run: () => toggleDrawer('calc') },
      { id: 'sh-ins-row', group: 'Grid', label: 'Insert Row Above', icon: Plus, run: () => insertRowAt(selRow) },
      { id: 'sh-del-row', group: 'Grid', label: 'Delete Active Row', icon: Trash2, run: () => deleteRowAt(selRow) },
      { id: 'sh-ins-col', group: 'Grid', label: 'Insert Column Left', icon: Columns3, run: () => insertColAt(selCol) },
      { id: 'sh-del-col', group: 'Grid', label: 'Delete Active Column', icon: Trash2, run: () => deleteColAt(selCol) },
      { id: 'sh-dedupe', group: 'Data', label: 'Remove Duplicate Rows', icon: Trash2, run: dedupeRows },
    ],
  });

  const ribbon = document.createElement('div');
  ribbon.className = 'wo-ribbon';
  ribbon.innerHTML = `
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="shFilesBtn" title="Workbooks">${iconSvg(FolderOpen, 13)}</button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-icon-btn" id="shUndo" title="Undo">${iconSvg(Undo2, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shRedo" title="Redo">${iconSvg(Redo2, 13)}</button>
    </div>
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="shBold" title="Bold">${iconSvg(Bold, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shItalic" title="Italic">${iconSvg(Italic, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shUnder" title="Underline">${iconSvg(Underline, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shStrike" title="Strikethrough"><s style="font-size:11.5px;">S</s></button>
      <button type="button" class="wo-icon-btn" id="shTextColor" title="Text color"><span style="font-size:11px;font-weight:700;border-bottom:2px solid #ffffff;">A</span></button>
      <button type="button" class="wo-icon-btn" id="shFillColor" title="Cell fill"><span style="width:12px;height:12px;border-radius:3px;border:1px solid var(--border-strong);background:rgba(255,255,255,0.16);display:inline-block;"></span></button>
      <button type="button" class="wo-icon-btn" id="shBorder" title="Toggle cell border"><span style="width:12px;height:12px;border:1.5px solid currentColor;border-radius:2px;display:inline-block;"></span></button>
      <button type="button" class="wo-icon-btn" id="shWrapBtn" title="Wrap text">${iconSvg(WrapText, 13)}</button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-icon-btn" data-align="left" title="Align left">${iconSvg(AlignLeft, 13)}</button>
      <button type="button" class="wo-icon-btn" data-align="center" title="Align center">${iconSvg(AlignCenter, 13)}</button>
      <button type="button" class="wo-icon-btn" data-align="right" title="Align right">${iconSvg(AlignRight, 13)}</button>
    </div>
    <div class="wo-pill-group">
      <button type="button" class="wo-btn" id="shFmtCurr" style="height:24px;padding:0 6px;border:none;background:transparent;" title="USD">$</button>
      <button type="button" class="wo-btn" id="shFmtEur" style="height:24px;padding:0 6px;border:none;background:transparent;" title="EUR">€</button>
      <button type="button" class="wo-btn" id="shFmtInr" style="height:24px;padding:0 6px;border:none;background:transparent;" title="INR">₹</button>
      <button type="button" class="wo-btn" id="shFmtPct" style="height:24px;padding:0 6px;border:none;background:transparent;" title="Percent">%</button>
      <button type="button" class="wo-btn" id="shFmtNum" style="height:24px;padding:0 6px;border:none;background:transparent;" title="Number">.00</button>
      <button type="button" class="wo-btn" id="shDecLess" style="height:24px;padding:0 5px;border:none;background:transparent;" title="Decrease decimals">.0−</button>
      <button type="button" class="wo-btn" id="shDecMore" style="height:24px;padding:0 5px;border:none;background:transparent;" title="Increase decimals">.0+</button>
    </div>
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="shAutoSum" title="AutoSum">${iconSvg(Sigma, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shSortAsc" title="Sort A→Z">${iconSvg(ArrowUpAZ, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shSortDesc" title="Sort Z→A">${iconSvg(ArrowDownZA, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shFreeze" title="Freeze options">${iconSvg(Snowflake, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shGridOps" title="Rows, Columns, Merge & Dropdowns">${iconSvg(Columns3, 13)}</button>
    </div>
    <div class="wo-pill-group" style="padding:2px 8px;">
      <span style="color:var(--ink-muted);display:flex;">${iconSvg(Filter, 12)}</span>
      <input id="shFilter" placeholder="Filter…" style="width:60px;height:24px;background:transparent;border:none;outline:none;font-size:11.5px;color:var(--ink);" />
    </div>
    <button type="button" class="wo-btn" id="shTemplates" style="height:28px;">Templates</button>
    <div style="flex:1;"></div>
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="shFindBtn" title="Find & Replace">${iconSvg(Search, 13)}</button>
      <button type="button" class="wo-btn" id="shPivotBtn" style="height:24px;padding:0 7px;border:none;background:transparent;" title="Pivot Summary">Pivot</button>
      <button type="button" class="wo-btn" id="shRulesBtn" style="height:24px;padding:0 7px;border:none;background:transparent;" title="Conditional formatting">Rules</button>
      <button type="button" class="wo-icon-btn" id="shChartBtn" title="Chart Builder">${iconSvg(BarChart3, 13)}</button>
      <button type="button" class="wo-icon-btn" id="shCalcBtn" title="VAT/GST Calculator">${iconSvg(Calculator, 13)}</button>
    </div>
  `;
  shell.root.appendChild(ribbon);

  const fxBar = document.createElement('div');
  fxBar.className = 'sh-fxbar';
  fxBar.innerHTML = `
    <span class="sh-addr" id="shAddr">A1</span>
    <span style="font-family:var(--font-mono);color:var(--ink-muted);font-size:11.5px;font-style:italic;">fx</span>
    <input class="sh-fx" id="shFx" placeholder="Enter value or formula (=SUM(A1:A5))" autocomplete="off" />
  `;
  shell.root.appendChild(fxBar);

  const chipsBar = document.createElement('div');
  chipsBar.className = 'sh-chips';
  chipsBar.innerHTML = `
    <button type="button" class="sh-chip" data-ins="=">=</button>
    <button type="button" class="sh-chip" data-ins="+">+</button>
    <button type="button" class="sh-chip" data-ins="-">-</button>
    <button type="button" class="sh-chip" data-ins="*">*</button>
    <button type="button" class="sh-chip" data-ins="/">/</button>
    <button type="button" class="sh-chip" data-ins="(">(</button>
    <button type="button" class="sh-chip" data-ins=")">)</button>
    <div class="wo-sep"></div>
    <button type="button" class="sh-chip is-auto" id="shChipAuto">Σ Auto</button>
    <button type="button" class="sh-chip" data-ins="=SUM(">SUM</button>
    <button type="button" class="sh-chip" data-ins="=AVERAGE(">AVG</button>
    <button type="button" class="sh-chip" data-ins="=IF(">IF</button>
    <button type="button" class="sh-chip" data-ins="=COUNT(">COUNT</button>
    <button type="button" class="sh-chip" data-ins="=ROUND(">ROUND</button>
    <button type="button" class="sh-chip" data-ins="=MIN(">MIN</button>
    <button type="button" class="sh-chip" data-ins="=MAX(">MAX</button>
    <button type="button" class="sh-chip" data-ins="=VLOOKUP(">VLOOKUP</button>
    <button type="button" class="sh-chip" data-ins="=PMT(">PMT</button>
    <button type="button" class="sh-chip" data-ins="=CONCAT(">CONCAT</button>
    <button type="button" class="sh-chip" data-ins="=TODAY()">TODAY</button>
    <button type="button" class="sh-chip" data-ins="=TRIM(">TRIM</button>
  `;
  shell.root.appendChild(chipsBar);

  const ws = document.createElement('div');
  ws.className = 'wo-workspace';
  ws.innerHTML = `
    <h1 class="sr-only">Sheets</h1>
    <div class="sh-grid-wrap" id="shWrap"><table class="sh-table" id="shTable"></table></div>
    <aside class="wo-drawer hidden" id="shDrawer">
      <div class="wo-drawer-head"><span id="shDrawerTitle">Chart</span><button type="button" class="wo-icon-btn" id="shDrawerClose">${iconSvg(X, 13)}</button></div>
      <div class="wo-drawer-body" id="shDrawerBody"></div>
    </aside>
  `;
  shell.root.appendChild(ws);

  const tabsBar = document.createElement('div');
  tabsBar.className = 'sh-tabs';
  shell.root.appendChild(tabsBar);

  const status = document.createElement('footer');
  status.className = 'wo-statusbar';
  status.innerHTML = `
    <div class="wo-status-group"><span id="shColStats">Ready</span></div>
    <div class="wo-status-group"><span>${FORMULA_CATALOG.length}+ functions</span><span>XLSX / CSV / JSON</span></div>
  `;
  shell.root.appendChild(status);
  attachMobileNav(shell.root);

  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = '.xlsx,.csv,.tsv';
  fileInp.className = 'hidden';
  document.body.appendChild(fileInp);

  const tableEl = ws.querySelector<HTMLTableElement>('#shTable')!;
  const fxInput = fxBar.querySelector<HTMLInputElement>('#shFx')!;
  const addrEl = fxBar.querySelector<HTMLElement>('#shAddr')!;
  const drawer = ws.querySelector<HTMLElement>('#shDrawer')!;
  const drawerTitle = ws.querySelector<HTMLElement>('#shDrawerTitle')!;
  const drawerBody = ws.querySelector<HTMLElement>('#shDrawerBody')!;
  const statsEl = status.querySelector<HTMLElement>('#shColStats')!;

  chipsBar.querySelectorAll<HTMLButtonElement>('[data-ins]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const ins = chip.dataset.ins || '';
      const cur = fxInput.value;
      fxInput.value = cur.startsWith('=') && ins.startsWith('=') ? cur + ins.slice(1) : cur + ins;
      fxInput.focus();
    });
  });
  chipsBar.querySelector('#shChipAuto')?.addEventListener('click', () => {
    ribbon.querySelector<HTMLButtonElement>('#shAutoSum')?.click();
  });

  const curAddr = () => `${colLetter(selCol)}${selRow + 1}`;
  const getRaw = (a: string): string => {
    const bang = a.indexOf('!');
    if (bang > 0) {
      const shName = a.slice(0, bang).replace(/^'|'$/g, '').toLowerCase();
      const target = wb.sheets.find((x) => x.name.toLowerCase() === shName);
      return target?.cells[a.slice(bang + 1).replace(/\$/g, '').toUpperCase()] ?? '';
    }
    return getSheet().cells[a.replace(/\$/g, '').toUpperCase()] ?? '';
  };

  function scheduleSave() {
    shell.setSaveState('saving');
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        await db.workbooks.save(wb);
        shell.setSaveState('saved');
      } catch {
        shell.setSaveState('error');
      }
    }, 320);
  }

  const openSheetsModal = (
    title: string,
    placeholder: string,
    initialVal: string,
    cta: string,
    onConfirm: (val: string) => void
  ) => {
    document.querySelector('.wo-modal-backdrop[data-kind="sh-inp"]')?.remove();
    const bd = document.createElement('div');
    bd.className = 'wo-modal-backdrop';
    bd.dataset.kind = 'sh-inp';
    bd.innerHTML = `
      <div class="wo-modal" style="max-width:420px;padding:20px;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:15px;color:var(--ink-bright);">${escapeHtml(title)}</strong>
          <button type="button" class="wo-icon-btn" id="shInpClose">${iconSvg(X, 14)}</button>
        </div>
        <input class="wo-input mono" id="shInpVal" value="${escapeHtml(initialVal)}" placeholder="${escapeHtml(placeholder)}" style="height:36px;" />
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="wo-btn" id="shInpCancel">Cancel</button>
          <button type="button" class="wo-btn wo-btn-primary" id="shInpOk">${escapeHtml(cta)}</button>
        </div>
      </div>
    `;
    document.body.appendChild(bd);
    const inp = bd.querySelector<HTMLInputElement>('#shInpVal')!;
    const submit = () => {
      const v = inp.value.trim();
      bd.remove();
      if (v) onConfirm(v);
    };
    bd.querySelector('#shInpClose')?.addEventListener('click', () => bd.remove());
    bd.querySelector('#shInpCancel')?.addEventListener('click', () => bd.remove());
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.remove(); });
    bd.querySelector('#shInpOk')?.addEventListener('click', submit);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      else if (e.key === 'Escape') { e.preventDefault(); bd.remove(); }
    });
    setTimeout(() => { inp.focus(); inp.select(); }, 20);
  };

  function renderTabs() {
    tabsBar.innerHTML =
      wb.sheets
        .map(
          (s) =>
            `<button type="button" class="sh-tab ${s.id === wb.activeSheetId ? 'is-active' : ''}" data-sid="${s.id}">${escapeHtml(s.name)}</button>`
        )
        .join('') +
      `<button type="button" class="wo-icon-btn" id="shAddTab" title="New sheet">${iconSvg(Plus, 13)}</button>` +
      (wb.sheets.length > 1
        ? `<button type="button" class="wo-icon-btn" id="shDelTab" title="Delete active sheet">${iconSvg(Trash2, 12)}</button>`
        : '');
    tabsBar.querySelectorAll<HTMLButtonElement>('[data-sid]').forEach((b) => {
      b.addEventListener('click', () => {
        wb.activeSheetId = b.dataset.sid!;
        selRow = 0;
        selCol = 0;
        renderTabs();
        renderGrid();
        scheduleSave();
      });
      b.addEventListener('dblclick', () => {
        const s = wb.sheets.find((x) => x.id === b.dataset.sid);
        if (!s) return;
        openSheetsModal('Rename Sheet', 'Sheet name', s.name, 'Rename', (n) => {
          s.name = n.slice(0, 31);
          renderTabs();
          scheduleSave();
        });
      });
    });
    tabsBar.querySelector('#shAddTab')?.addEventListener('click', () => {
      const s = makeEmptySheet(`Sheet ${wb.sheets.length + 1}`);
      wb.sheets.push(s);
      wb.activeSheetId = s.id;
      renderTabs();
      renderGrid();
      scheduleSave();
    });
    tabsBar.querySelector('#shDelTab')?.addEventListener('click', () => {
      if (wb.sheets.length <= 1) return;
      wb.sheets = wb.sheets.filter((s) => s.id !== wb.activeSheetId);
      wb.activeSheetId = wb.sheets[0].id;
      renderTabs();
      renderGrid();
      scheduleSave();
    });
  }

  function updateColStats() {
    const s = getSheet();
    const { r0, r1, c0, c1 } = getRangeBounds();
    const multi = r0 !== r1 || c0 !== c1;
    const nums: number[] = [];
    if (multi) {
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const raw = s.cells[`${colLetter(c)}${r + 1}`];
          if (!raw) continue;
          const v = raw.startsWith('=') ? evaluateSheetFormula(raw, getRaw) : raw;
          const n = typeof v === 'number' ? v : Number(String(v).replace(/[$€£₹¥,]/g, ''));
          if (!Number.isNaN(n) && String(v).trim() !== '') nums.push(n);
        }
      }
      if (nums.length) {
        const sum = nums.reduce((a, b) => a + b, 0);
        statsEl.textContent = `${colLetter(c0)}${r0 + 1}:${colLetter(c1)}${r1 + 1} · Count ${nums.length} · Sum ${sum.toFixed(2)} · Avg ${(sum / nums.length).toFixed(2)}`;
      } else {
        statsEl.textContent = `Selected ${colLetter(c0)}${r0 + 1}:${colLetter(c1)}${r1 + 1}`;
      }
      return;
    }
    for (let r = 0; r < s.rows; r++) {
      const raw = s.cells[`${colLetter(selCol)}${r + 1}`];
      if (!raw) continue;
      const v = raw.startsWith('=') ? evaluateSheetFormula(raw, getRaw) : raw;
      const n = typeof v === 'number' ? v : Number(String(v).replace(/[$€£₹¥,]/g, ''));
      if (!Number.isNaN(n) && String(v).trim() !== '') nums.push(n);
    }
    if (nums.length) {
      const sum = nums.reduce((a, b) => a + b, 0);
      statsEl.textContent = `Col ${colLetter(selCol)}: Count ${nums.length} · Sum ${sum.toFixed(2)} · Avg ${(sum / nums.length).toFixed(2)} · Min ${Math.min(...nums)} · Max ${Math.max(...nums)}`;
    } else {
      statsEl.textContent = `${curAddr()} · Ready`;
    }
  }

  function syncFormulaBar() {
    const { r0, r1, c0, c1 } = getRangeBounds();
    addrEl.textContent = r0 === r1 && c0 === c1 ? curAddr() : `${colLetter(c0)}${r0 + 1}:${colLetter(c1)}${r1 + 1}`;
    fxInput.value = getSheet().cells[curAddr()] ?? '';
    updateColStats();
  }

  function paintSelectionHighlights() {
    const { r0, r1, c0, c1 } = getRangeBounds();
    const multi = r0 !== r1 || c0 !== c1;
    tableEl.querySelectorAll<HTMLTableCellElement>('td[data-r]').forEach((td) => {
      const r = Number(td.dataset.r);
      const c = Number(td.dataset.c);
      td.classList.toggle('is-sel', r === selRow && c === selCol);
      td.classList.toggle('is-in-range', multi && r >= r0 && r <= r1 && c >= c0 && c <= c1);
    });
    syncFormulaBar();
  }

  function renderGrid() {
    const s = getSheet();
    const q = filterText.trim().toLowerCase();
    const { r0, r1, c0, c1 } = getRangeBounds();
    const multi = r0 !== r1 || c0 !== c1;
    const mergeMaster = new Map<string, { rowspan: number; colspan: number }>();
    const mergeSkip = new Set<string>();
    (s.merges || []).forEach((m) => {
      const b = parseMergeRange(m);
      if (!b) return;
      mergeMaster.set(`${b.r0}:${b.c0}`, { rowspan: b.r1 - b.r0 + 1, colspan: b.c1 - b.c0 + 1 });
      for (let r = b.r0; r <= b.r1; r++) {
        for (let c = b.c0; c <= b.c1; c++) {
          if (r !== b.r0 || c !== b.c0) mergeSkip.add(`${r}:${c}`);
        }
      }
    });
    const head = `<thead><tr><th class="sh-corner"></th>${Array.from({ length: s.cols }, (_, c) => {
      const w = s.colWidths?.[c] || 118;
      return `<th class="sh-th" data-hc="${c}" style="width:${w}px;min-width:${w}px;">${colLetter(c)}<span class="sh-col-resizer" data-resize-c="${c}" title="Drag to resize · Double-click to fit"></span></th>`;
    }).join('')}</tr></thead>`;
    const renderSparklineSvg = (encoded: string): string => {
      const parts = encoded.split(':');
      const kind = parts[1] === 'bar' ? 'bar' : 'line';
      const nums = (parts[2] || '').split(',').map(Number).filter((n) => !Number.isNaN(n));
      if (!nums.length) return '';
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      const span = max - min || 1;
      if (kind === 'bar') {
        const bw = 96 / Math.max(1, nums.length);
        return `<svg class="sh-spark" viewBox="0 0 100 24" preserveAspectRatio="none">${nums.map((v, i) => {
          const h = Math.max(2, ((v - min) / span) * 19 + 2);
          return `<rect x="${(i * bw + bw * 0.14).toFixed(1)}" y="${(22 - h).toFixed(1)}" width="${Math.max(1.5, bw * 0.72).toFixed(1)}" height="${h.toFixed(1)}" rx="1" fill="#60a5fa"/>`;
        }).join('')}</svg>`;
      }
      const pts = nums.map((v, i) => {
        const x = nums.length === 1 ? 50 : (i / (nums.length - 1)) * 96 + 2;
        const y = 21 - ((v - min) / span) * 18;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      return `<svg class="sh-spark" viewBox="0 0 100 24" preserveAspectRatio="none"><polyline fill="none" stroke="#34d399" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/></svg>`;
    };

    const bodyRows: string[] = [];
    for (let r = 0; r < s.rows; r++) {
      if (q && r > 0) {
        const hit = Array.from({ length: s.cols }, (_, c) => (s.cells[`${colLetter(c)}${r + 1}`] || '').toLowerCase()).some((v) => v.includes(q));
        if (!hit) continue;
      }
      const rowH = s.rowHeights?.[r];
      const rhStyle = rowH ? ` style="height:${rowH}px;"` : '';
      const tds: string[] = [];
      for (let c = 0; c < s.cols; c++) {
        if (mergeSkip.has(`${r}:${c}`)) continue;
        const addr = `${colLetter(c)}${r + 1}`;
        const raw = s.cells[addr] ?? '';
        const val = raw.startsWith('=') ? evaluateSheetFormula(raw, getRaw, new Set(), wb.namedRanges) : raw;
        const isSpark = typeof val === 'string' && val.startsWith('__SPARKLINE__:');
        const st = s.styles[addr];
        const ddOpts = s.validations?.[addr];
        const span = mergeMaster.get(`${r}:${c}`);
        const spanAttr = span ? `rowspan="${span.rowspan}" colspan="${span.colspan}"` : '';
        const isErr = typeof val === 'string' && /^#(DIV\/0!|N\/A|VALUE!|REF!|NUM!|NAME\?|CYCLE!)$/.test(val);
        const css: string[] = [];
        if (rowH) css.push(`height:${rowH}px`);
        if (st?.bold) css.push('font-weight:700');
        if (st?.italic) css.push('font-style:italic');
        if (st?.underline && st?.strike) css.push('text-decoration:underline line-through');
        else if (st?.underline) css.push('text-decoration:underline');
        else if (st?.strike) css.push('text-decoration:line-through');
        let effColor = st?.color;
        let effBg = st?.bg;
        if (st?.border) css.push('border:1px solid rgba(255,255,255,0.35)');
        if (st?.wrap) css.push('white-space:normal;word-break:break-word;line-height:1.3;padding-top:4px;padding-bottom:4px;');
        if (st?.align) css.push(`text-align:${st.align}`);
        else if (typeof val === 'number') css.push('text-align:right');
        if (s.rules?.length && val !== '' && !isSpark) {
          for (const rule of s.rules) {
            const numV = Number(String(val).replace(/[$€£₹¥,]/g, ''));
            const numT = Number(rule.value);
            const bothNum = !Number.isNaN(numV) && !Number.isNaN(numT);
            const hit =
              rule.operator === '>' ? bothNum && numV > numT
                : rule.operator === '<' ? bothNum && numV < numT
                  : rule.operator === '>=' ? bothNum && numV >= numT
                    : rule.operator === '<=' ? bothNum && numV <= numT
                      : rule.operator === '=' ? (bothNum ? numV === numT : String(val).toLowerCase() === rule.value.toLowerCase())
                        : String(val).toLowerCase().includes(rule.value.toLowerCase());
            if (hit) {
              if (rule.color) effColor = rule.color;
              if (rule.bg) effBg = rule.bg;
            }
          }
        }
        const lightBg = isLightCellBg(effBg);
        if (effBg) css.push(`background:${effBg}`);
        if (lightBg) {
          css.push(`color:${effColor && !isLightCellBg(effColor) ? effColor : '#09090b'}`);
        } else if (effColor && !isDarkCellInk(effColor)) {
          css.push(`color:${effColor}`);
        }
        const cls = ['sh-td'];
        if (r === selRow && c === selCol) cls.push('is-sel');
        else if (multi && r >= r0 && r <= r1 && c >= c0 && c <= c1) cls.push('is-in-range');
        if (s.freezeRow && r === 0) cls.push('is-freeze-row');
        if (s.freezeCol && c === 0) cls.push('is-freeze-col');
        if (isErr) cls.push('is-err');
        const ddStyle = lightBg ? ' style="color:#09090b;"' : '';
        const inner = ddOpts?.length
          ? `<select class="sh-cell-dd" data-dd-addr="${addr}"${ddStyle}><option value="">—</option>${ddOpts.map((o) => `<option value="${escapeHtml(o)}" ${raw === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}</select>`
          : isSpark
            ? renderSparklineSvg(String(val))
            : escapeHtml(formatCellDisplay(val, st));
        tds.push(`<td class="${cls.join(' ')}" ${spanAttr} data-r="${r}" data-c="${c}" style="${css.join(';')}">${inner}</td>`);
      }
      bodyRows.push(`<tr data-rr="${r}"><th class="sh-rh"${rhStyle}>${r + 1}<span class="sh-rh-resizer" data-resize-r="${r}" title="Drag to resize row · Double-click to reset"></span></th>${tds.join('')}</tr>`);
    }
    tableEl.innerHTML = `${head}<tbody>${bodyRows.join('')}</tbody>`;
    tableEl.querySelectorAll<HTMLSelectElement>('[data-dd-addr]').forEach((sel) => {
      sel.addEventListener('change', () => {
        pushUndo();
        const a = sel.dataset.ddAddr!;
        if (sel.value === '') delete s.cells[a];
        else s.cells[a] = sel.value;
        renderGrid();
        scheduleSave();
      });
    });
    ribbon.querySelector('#shFreeze')?.classList.toggle('is-active', s.freezeRow || s.freezeCol);
    ribbon.querySelector('#shWrapBtn')?.classList.toggle('is-active', Boolean(s.styles[curAddr()]?.wrap));
    syncFormulaBar();
    if (drawerTab === 'chart') renderChartDrawer();
  }

  function startInlineEdit(r: number, c: number, seed?: string) {
    const td = tableEl.querySelector<HTMLTableCellElement>(`td[data-r="${r}"][data-c="${c}"]`);
    if (!td) return;
    const addr = `${colLetter(c)}${r + 1}`;
    const inp = document.createElement('input');
    inp.value = seed !== undefined ? seed : getSheet().cells[addr] ?? '';
    const st = getSheet().styles[addr];
    if (isLightCellBg(st?.bg)) {
      inp.style.color = '#09090b';
      inp.style.background = st!.bg!;
    } else if (td.style.color) {
      inp.style.color = td.style.color;
    }
    td.textContent = '';
    td.appendChild(inp);
    inp.focus();
    let aborted = false;
    const commit = (moveDown: boolean) => {
      if (aborted) return;
      aborted = true;
      pushUndo();
      if (inp.value === '') delete getSheet().cells[addr];
      else getSheet().cells[addr] = inp.value;
      if (moveDown) { selRow = Math.min(getSheet().rows - 1, selRow + 1); anchorRow = selRow; anchorCol = selCol; }
      renderGrid();
      scheduleSave();
    };
    inp.addEventListener('blur', () => commit(false));
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commit(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        aborted = true;
        renderGrid();
      }
    });
  }

  // Column & row drag-to-resize, double-click auto-fit, and single-tap active cell edit
  let downWasSameActive = false;
  let downPos = { x: 0, y: 0 };
  tableEl.addEventListener('mousedown', (e) => {
    const colResizer = (e.target as HTMLElement).closest<HTMLElement>('[data-resize-c]');
    if (colResizer) {
      e.preventDefault();
      e.stopPropagation();
      const c = Number(colResizer.dataset.resizeC);
      const startX = e.clientX;
      const startW = getSheet().colWidths?.[c] || 118;
      const onMove = (ev: MouseEvent) => {
        const w = Math.max(54, Math.min(480, startW + (ev.clientX - startX)));
        getSheet().colWidths = { ...(getSheet().colWidths || {}), [c]: w };
        const th = tableEl.querySelector<HTMLElement>(`th[data-hc="${c}"]`);
        if (th) { th.style.width = `${w}px`; th.style.minWidth = `${w}px`; }
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        scheduleSave();
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      return;
    }

    const rowResizer = (e.target as HTMLElement).closest<HTMLElement>('[data-resize-r]');
    if (rowResizer) {
      e.preventDefault();
      e.stopPropagation();
      const r = Number(rowResizer.dataset.resizeR);
      const startY = e.clientY;
      const startH = getSheet().rowHeights?.[r] || 28;
      const onMove = (ev: MouseEvent) => {
        const h = Math.max(22, Math.min(260, startH + (ev.clientY - startY)));
        getSheet().rowHeights = { ...(getSheet().rowHeights || {}), [r]: h };
        const tr = tableEl.querySelector<HTMLElement>(`tr[data-rr="${r}"]`);
        if (tr) {
          tr.querySelectorAll<HTMLElement>('th, td').forEach((el) => { el.style.height = `${h}px`; });
        }
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        scheduleSave();
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      return;
    }

    const td = (e.target as HTMLElement).closest<HTMLTableCellElement>('td[data-r]');
    if (!td || (e.target as HTMLElement).closest('select, input')) return;
    const r = Number(td.dataset.r);
    const c = Number(td.dataset.c);
    downWasSameActive = !e.shiftKey && r === selRow && c === selCol && anchorRow === r && anchorCol === c;
    downPos = { x: e.clientX, y: e.clientY };
    selRow = r;
    selCol = c;
    if (!e.shiftKey) {
      anchorRow = r;
      anchorCol = c;
      isDraggingRange = true;
    }
    paintSelectionHighlights();
  });
  tableEl.addEventListener('mousemove', (e) => {
    if (!isDraggingRange) return;
    const td = (e.target as HTMLElement).closest<HTMLTableCellElement>('td[data-r]');
    if (!td) return;
    const r = Number(td.dataset.r);
    const c = Number(td.dataset.c);
    if (r !== selRow || c !== selCol) {
      downWasSameActive = false;
      selRow = r;
      selCol = c;
      paintSelectionHighlights();
    }
  });
  window.addEventListener('mouseup', (e) => {
    const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5;
    const shouldQuickEdit = downWasSameActive && !moved && !(e.target as HTMLElement)?.closest('input, select');
    isDraggingRange = false;
    downWasSameActive = false;
    if (shouldQuickEdit && !tableEl.querySelector('td.is-sel input')) {
      startInlineEdit(selRow, selCol);
    }
  });
  tableEl.addEventListener('dblclick', (e) => {
    const colResizer = (e.target as HTMLElement).closest<HTMLElement>('[data-resize-c]');
    if (colResizer) {
      const c = Number(colResizer.dataset.resizeC);
      const s = getSheet();
      let maxLen = 6;
      for (let r = 0; r < s.rows; r++) {
        const val = s.cells[`${colLetter(c)}${r + 1}`];
        if (val) maxLen = Math.max(maxLen, String(val).length);
      }
      s.colWidths = { ...(s.colWidths || {}), [c]: Math.min(340, Math.max(84, maxLen * 8 + 24)) };
      renderGrid();
      scheduleSave();
      return;
    }
    const rowResizer = (e.target as HTMLElement).closest<HTMLElement>('[data-resize-r]');
    if (rowResizer) {
      const r = Number(rowResizer.dataset.resizeR);
      const s = getSheet();
      if (s.rowHeights) delete s.rowHeights[r];
      renderGrid();
      scheduleSave();
      return;
    }
    const td = (e.target as HTMLElement).closest<HTMLTableCellElement>('td[data-r]');
    if (!td) return;
    selRow = Number(td.dataset.r);
    selCol = Number(td.dataset.c);
    anchorRow = selRow;
    anchorCol = selCol;
    startInlineEdit(selRow, selCol);
  });

  // Formula bar autocomplete
  let acEl: HTMLElement | null = null;
  const closeAc = () => { acEl?.remove(); acEl = null; };
  fxInput.addEventListener('input', () => {
    const val = fxInput.value;
    const m = val.match(/=([A-Za-z]+)$/);
    if (!m) { closeAc(); return; }
    const q = m[1].toUpperCase();
    const matches = FORMULA_CATALOG.filter((f) => f.name.startsWith(q)).slice(0, 7);
    if (!matches.length) { closeAc(); return; }
    closeAc();
    acEl = document.createElement('div');
    acEl.className = 'sh-ac';
    const rect = fxInput.getBoundingClientRect();
    acEl.style.left = `${rect.left}px`;
    acEl.style.top = `${rect.bottom + 4}px`;
    acEl.innerHTML = matches
      .map(
        (f) => `<button type="button" class="sh-ac-item" data-fn="${f.name}"><strong class="mono" style="color:var(--ink-bright);">${f.name}</strong><span style="color:var(--ink-muted);font-size:10.5px;">${f.desc}</span></button>`
      )
      .join('');
    document.body.appendChild(acEl);
    acEl.querySelectorAll<HTMLButtonElement>('[data-fn]').forEach((b) => {
      b.addEventListener('mousedown', (ev) => {
        ev.preventDefault();
        fxInput.value = `=${b.dataset.fn}(`;
        closeAc();
        fxInput.focus();
      });
    });
  });
  fxInput.addEventListener('blur', () => setTimeout(closeAc, 120));
  fxInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      pushUndo();
      if (fxInput.value === '') delete getSheet().cells[curAddr()];
      else getSheet().cells[curAddr()] = fxInput.value;
      closeAc();
      selRow = Math.min(getSheet().rows - 1, selRow + 1);
      anchorRow = selRow;
      anchorCol = selCol;
      renderGrid();
      scheduleSave();
    }
  });

  // Find & Replace bar
  let findBar: HTMLElement | null = null;
  function toggleFind() {
    if (findBar) { findBar.remove(); findBar = null; return; }
    findBar = document.createElement('div');
    findBar.className = 'sh-find-bar';
    findBar.innerHTML = `
      <input class="wo-input" id="shFindQ" placeholder="Find…" style="width:120px;height:28px;" />
      <input class="wo-input" id="shRepQ" placeholder="Replace…" style="width:120px;height:28px;" />
      <button type="button" class="wo-btn wo-btn-primary" id="shRepGo" style="height:28px;">Replace All</button>
      <button type="button" class="wo-icon-btn" id="shFindX">${iconSvg(X, 13)}</button>
    `;
    document.body.appendChild(findBar);
    findBar.querySelector('#shFindX')?.addEventListener('click', () => { findBar?.remove(); findBar = null; });
    findBar.querySelector('#shRepGo')?.addEventListener('click', () => {
      const q = (findBar!.querySelector('#shFindQ') as HTMLInputElement).value;
      const rep = (findBar!.querySelector('#shRepQ') as HTMLInputElement).value;
      if (!q) return;
      pushUndo();
      const s = getSheet();
      let n = 0;
      for (const [k, v] of Object.entries(s.cells)) {
        if (v.includes(q)) { s.cells[k] = v.split(q).join(rep); n++; }
      }
      renderGrid();
      scheduleSave();
      toast(`Replaced in ${n} cell${n === 1 ? '' : 's'}`, 'ok');
    });
    (findBar.querySelector('#shFindQ') as HTMLInputElement).focus();
  }

  function insertRowAt(atRow: number) {
    pushUndo();
    const s = getSheet();
    const nextCells: Record<string, string> = {};
    const nextStyles: Record<string, CellStyle> = {};
    for (const [k, v] of Object.entries(s.cells)) {
      const m = k.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const r = Number(m[2]) - 1;
      nextCells[r >= atRow ? `${m[1]}${r + 2}` : k] = v;
    }
    for (const [k, v] of Object.entries(s.styles)) {
      const m = k.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const r = Number(m[2]) - 1;
      nextStyles[r >= atRow ? `${m[1]}${r + 2}` : k] = v;
    }
    s.cells = nextCells;
    s.styles = nextStyles;
    s.rows++;
    renderGrid();
    scheduleSave();
  }

  function deleteRowAt(atRow: number) {
    pushUndo();
    const s = getSheet();
    const nextCells: Record<string, string> = {};
    const nextStyles: Record<string, CellStyle> = {};
    for (const [k, v] of Object.entries(s.cells)) {
      const m = k.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const r = Number(m[2]) - 1;
      if (r === atRow) continue;
      nextCells[r > atRow ? `${m[1]}${r}` : k] = v;
    }
    for (const [k, v] of Object.entries(s.styles)) {
      const m = k.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const r = Number(m[2]) - 1;
      if (r === atRow) continue;
      nextStyles[r > atRow ? `${m[1]}${r}` : k] = v;
    }
    s.cells = nextCells;
    s.styles = nextStyles;
    s.rows = Math.max(10, s.rows - 1);
    renderGrid();
    scheduleSave();
  }

  function insertColAt(atCol: number) {
    pushUndo();
    const s = getSheet();
    const nextCells: Record<string, string> = {};
    const nextStyles: Record<string, CellStyle> = {};
    for (const [k, v] of Object.entries(s.cells)) {
      const m = k.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const c = colToIdx(m[1]);
      nextCells[c >= atCol ? `${colLetter(c + 1)}${m[2]}` : k] = v;
    }
    for (const [k, v] of Object.entries(s.styles)) {
      const m = k.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const c = colToIdx(m[1]);
      nextStyles[c >= atCol ? `${colLetter(c + 1)}${m[2]}` : k] = v;
    }
    s.cells = nextCells;
    s.styles = nextStyles;
    if (s.cols < 26) s.cols++;
    renderGrid();
    scheduleSave();
  }

  function deleteColAt(atCol: number) {
    pushUndo();
    const s = getSheet();
    const nextCells: Record<string, string> = {};
    const nextStyles: Record<string, CellStyle> = {};
    for (const [k, v] of Object.entries(s.cells)) {
      const m = k.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const c = colToIdx(m[1]);
      if (c === atCol) continue;
      nextCells[c > atCol ? `${colLetter(c - 1)}${m[2]}` : k] = v;
    }
    for (const [k, v] of Object.entries(s.styles)) {
      const m = k.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const c = colToIdx(m[1]);
      if (c === atCol) continue;
      nextStyles[c > atCol ? `${colLetter(c - 1)}${m[2]}` : k] = v;
    }
    s.cells = nextCells;
    s.styles = nextStyles;
    s.cols = Math.max(4, s.cols - 1);
    selCol = Math.min(s.cols - 1, selCol);
    anchorCol = selCol;
    renderGrid();
    scheduleSave();
  }

  // Keyboard navigation + Shift range + Fill Down (Ctrl+D) + copy/paste TSV
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); toggleFind(); return; }
    const tag = (document.activeElement as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const s = getSheet();
    const moveSel = (nr: number, nc: number) => {
      selRow = Math.max(0, Math.min(s.rows - 1, nr));
      selCol = Math.max(0, Math.min(s.cols - 1, nc));
      if (!e.shiftKey) { anchorRow = selRow; anchorCol = selCol; }
      paintSelectionHighlights();
    };
    if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(selRow + 1, selCol); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(selRow - 1, selCol); }
    else if (e.key === 'ArrowRight' || e.key === 'Tab') { e.preventDefault(); moveSel(selRow, selCol + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); moveSel(selRow, selCol - 1); }
    else if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); startInlineEdit(selRow, selCol); }
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      pushUndo();
      forEachSelectedAddr((addr) => { delete s.cells[addr]; });
      renderGrid();
      scheduleSave();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      pushUndo();
      const { r0, r1, c0, c1 } = getRangeBounds();
      for (let c = c0; c <= c1; c++) {
        const seed = s.cells[`${colLetter(c)}${r0 + 1}`] ?? '';
        for (let r = r0 + 1; r <= r1; r++) {
          if (seed) s.cells[`${colLetter(c)}${r + 1}`] = shiftFormula(seed, r - r0, 0);
        }
      }
      renderGrid();
      scheduleSave();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); doRedo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
      const { r0, r1, c0, c1 } = getRangeBounds();
      const lines: string[] = [];
      for (let r = r0; r <= r1; r++) {
        lines.push(Array.from({ length: c1 - c0 + 1 }, (_, i) => s.cells[`${colLetter(c0 + i)}${r + 1}`] ?? '').join('\t'));
      }
      navigator.clipboard?.writeText(lines.join('\n'));
      toast(r0 === r1 && c0 === c1 ? `Copied ${curAddr()}` : `Copied ${colLetter(c0)}${r0 + 1}:${colLetter(c1)}${r1 + 1}`, 'info');
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      startInlineEdit(selRow, selCol, e.key);
    }
  });

  window.addEventListener('paste', (e) => {
    const tag = (document.activeElement as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const txt = e.clipboardData?.getData('text/plain');
    if (!txt) return;
    e.preventDefault();
    pushUndo();
    const rows = parseDelimited(txt, txt.includes('\t') ? '\t' : ',');
    const s = getSheet();
    rows.forEach((row, dr) => {
      row.forEach((val, dc) => {
        const r = selRow + dr;
        const c = selCol + dc;
        if (r < s.rows && c < s.cols) {
          s.cells[`${colLetter(c)}${r + 1}`] = val;
        }
      });
    });
    renderGrid();
    scheduleSave();
    toast(`Pasted ${rows.length} rows`, 'ok');
  });

  function doUndo() {
    const prev = undoStack.pop();
    if (!prev) return;
    redoStack.push(JSON.stringify(getSheet()));
    const idx = wb.sheets.findIndex((x) => x.id === wb.activeSheetId);
    wb.sheets[idx] = JSON.parse(prev);
    renderGrid();
    scheduleSave();
  }
  function doRedo() {
    const next = redoStack.pop();
    if (!next) return;
    undoStack.push(JSON.stringify(getSheet()));
    const idx = wb.sheets.findIndex((x) => x.id === wb.activeSheetId);
    wb.sheets[idx] = JSON.parse(next);
    renderGrid();
    scheduleSave();
  }

  function mutateStyle(patch: Partial<CellStyle>) {
    const s = getSheet();
    pushUndo();
    forEachSelectedAddr((addr) => {
      s.styles[addr] = { ...(s.styles[addr] || {}), ...patch };
    });
    renderGrid();
    scheduleSave();
  }

  function sortActiveCol(asc: boolean) {
    pushUndo();
    const s = getSheet();
    const rowsData: Array<Record<number, { v: string; st?: CellStyle }>> = [];
    for (let r = 1; r < s.rows; r++) {
      let hasAny = false;
      const row: Record<number, { v: string; st?: CellStyle }> = {};
      for (let c = 0; c < s.cols; c++) {
        const a = `${colLetter(c)}${r + 1}`;
        if (s.cells[a]) { hasAny = true; row[c] = { v: s.cells[a], st: s.styles[a] }; }
      }
      if (hasAny) rowsData.push(row);
    }
    rowsData.sort((a, b) => {
      const av = a[selCol]?.v ?? '';
      const bv = b[selCol]?.v ?? '';
      const an = Number(av);
      const bn = Number(bv);
      const cmp = !Number.isNaN(an) && !Number.isNaN(bn) && av !== '' && bv !== '' ? an - bn : av.localeCompare(bv);
      return asc ? cmp : -cmp;
    });
    for (let r = 1; r < s.rows; r++) {
      for (let c = 0; c < s.cols; c++) {
        const a = `${colLetter(c)}${r + 1}`;
        delete s.cells[a];
        delete s.styles[a];
      }
    }
    rowsData.forEach((row, i) => {
      Object.entries(row).forEach(([c, cell]) => {
        const a = `${colLetter(Number(c))}${i + 2}`;
        s.cells[a] = cell.v;
        if (cell.st) s.styles[a] = cell.st;
      });
    });
    renderGrid();
    scheduleSave();
    toast(`Sorted ${colLetter(selCol)} ${asc ? 'A→Z' : 'Z→A'}`, 'ok');
  }

  function dedupeRows() {
    pushUndo();
    const s = getSheet();
    const seen = new Set<string>();
    let removed = 0;
    const kept: Array<Record<number, string>> = [];
    for (let r = 0; r < s.rows; r++) {
      const vals = Array.from({ length: s.cols }, (_, c) => s.cells[`${colLetter(c)}${r + 1}`] ?? '');
      if (vals.every((v) => v === '')) continue;
      const key = JSON.stringify(vals);
      if (seen.has(key)) { removed++; continue; }
      seen.add(key);
      const rec: Record<number, string> = {};
      vals.forEach((v, c) => { if (v) rec[c] = v; });
      kept.push(rec);
    }
    s.cells = {};
    kept.forEach((rec, r) => Object.entries(rec).forEach(([c, v]) => { s.cells[`${colLetter(Number(c))}${r + 1}`] = v; }));
    renderGrid();
    scheduleSave();
    toast(`Removed ${removed} duplicate row${removed === 1 ? '' : 's'}`, 'ok');
  }

  function renderChartDrawer() {
    drawerTitle.textContent = 'Chart Builder';
    const s = getSheet();
    const cfg = s.chart || { type: 'bar' as const, labelCol: 0, valueCol: 1, startRow: 2, endRow: 10, title: s.name };
    const points: Array<{ label: string; value: number }> = [];
    for (let r = cfg.startRow; r <= cfg.endRow; r++) {
      const lbl = s.cells[`${colLetter(cfg.labelCol)}${r}`] || '';
      const rawV = s.cells[`${colLetter(cfg.valueCol)}${r}`] || '';
      const val = rawV.startsWith('=') ? Number(evaluateSheetFormula(rawV, getRaw)) : Number(rawV.replace(/[$€£₹¥,]/g, ''));
      if (lbl && !Number.isNaN(val)) points.push({ label: lbl, value: val });
    }
    const maxV = Math.max(...points.map((p) => p.value), 1);
    const totalV = Math.max(points.reduce((a, b) => a + Math.max(0, b.value), 0), 1);
    const pieColors = ['#ffffff', '#a1a1aa', '#52525b', '#e4e4e7', '#38bdf8', '#71717a', '#27272a'];
    const makePie = () => {
      let acc = 0;
      const slices = points.map((p, i) => {
        const frac = Math.max(0, p.value) / totalV;
        const a0 = acc * Math.PI * 2 - Math.PI / 2;
        acc += frac;
        const a1 = acc * Math.PI * 2 - Math.PI / 2;
        const x0 = 120 + 54 * Math.cos(a0), y0 = 78 + 54 * Math.sin(a0);
        const x1 = 120 + 54 * Math.cos(a1), y1 = 78 + 54 * Math.sin(a1);
        const large = frac > 0.5 ? 1 : 0;
        return `<path d="M120,78 L${x0.toFixed(1)},${y0.toFixed(1)} A54,54 0 ${large},1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${pieColors[i % pieColors.length]}" stroke="#050507" stroke-width="1.5"/>`;
      }).join('');
      return `<svg viewBox="0 0 240 160" width="100%" style="background:#050507;border:1px solid var(--border);border-radius:12px;">${slices}</svg>`;
    };
    const svg =
      cfg.type === 'bar'
        ? `<svg viewBox="0 0 240 160" width="100%" style="background:#050507;border:1px solid var(--border);border-radius:12px;">
            ${points.map((p, i) => {
              const bw = Math.max(8, 200 / Math.max(points.length, 1) - 6);
              const x = 20 + i * (200 / Math.max(points.length, 1));
              const h = (Math.max(0, p.value) / maxV) * 110;
              return `<rect x="${x}" y="${132 - h}" width="${bw}" height="${h}" rx="4" fill="#e4e4e7"/><text x="${x + bw / 2}" y="148" font-size="8" fill="#a1a1aa" text-anchor="middle">${escapeHtml(p.label.slice(0, 8))}</text>`;
            }).join('')}
          </svg>`
        : cfg.type === 'area'
          ? `<svg viewBox="0 0 240 160" width="100%" style="background:#050507;border:1px solid var(--border);border-radius:12px;">
              <polygon fill="rgba(255,255,255,0.16)" points="20,132 ${points.map((p, i) => `${20 + (i / Math.max(points.length - 1, 1)) * 200},${130 - (Math.max(0, p.value) / maxV) * 105}`).join(' ')} 220,132"/>
              <polyline fill="none" stroke="#ffffff" stroke-width="2" points="${points.map((p, i) => `${20 + (i / Math.max(points.length - 1, 1)) * 200},${130 - (Math.max(0, p.value) / maxV) * 105}`).join(' ')}"/>
            </svg>`
          : cfg.type === 'pie'
            ? makePie()
            : `<svg viewBox="0 0 240 160" width="100%" style="background:#050507;border:1px solid var(--border);border-radius:12px;">
                <polyline fill="none" stroke="#ffffff" stroke-width="2" points="${points.map((p, i) => `${20 + (i / Math.max(points.length - 1, 1)) * 200},${130 - (Math.max(0, p.value) / maxV) * 105}`).join(' ')}"/>
                ${points.map((p, i) => `<circle cx="${20 + (i / Math.max(points.length - 1, 1)) * 200}" cy="${130 - (Math.max(0, p.value) / maxV) * 105}" r="3" fill="#a1a1aa"/>`).join('')}
              </svg>`;

    drawerBody.innerHTML = `
      <div style="display:flex;gap:6px;">
        <select class="wo-select" id="chType" style="flex:1;">
          <option value="bar" ${cfg.type === 'bar' ? 'selected' : ''}>Bar Chart</option>
          <option value="line" ${cfg.type === 'line' ? 'selected' : ''}>Line Chart</option>
          <option value="area" ${cfg.type === 'area' ? 'selected' : ''}>Area Chart</option>
          <option value="pie" ${cfg.type === 'pie' ? 'selected' : ''}>Pie Chart</option>
        </select>
        <input class="wo-input" id="chCols" value="${colLetter(cfg.labelCol)},${colLetter(cfg.valueCol)}" style="width:70px;font-family:var(--font-mono);" title="LabelCol,ValueCol" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <input class="wo-input" id="chStart" type="number" value="${cfg.startRow}" style="min-width:0;width:100%;" placeholder="Start row" />
        <input class="wo-input" id="chEnd" type="number" value="${cfg.endRow}" style="min-width:0;width:100%;" placeholder="End row" />
      </div>
      ${points.length ? svg : `<div style="font-size:11.5px;color:var(--ink-muted);padding:12px 0;">Select label & numeric columns (e.g. A,B rows 2–6) to plot a chart.</div>`}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <button type="button" class="wo-btn" id="chDlSvg" ${points.length ? '' : 'disabled'}>SVG</button>
        <button type="button" class="wo-btn wo-btn-primary" id="chDlPng" ${points.length ? '' : 'disabled'}>PNG</button>
      </div>
    `;
    const updateCfg = () => {
      const cols = (drawerBody.querySelector('#chCols') as HTMLInputElement).value.split(',');
      s.chart = {
        type: (drawerBody.querySelector('#chType') as HTMLSelectElement).value as 'bar' | 'line' | 'area' | 'pie',
        labelCol: Math.max(0, colToIdx(cols[0]?.trim() || 'A')),
        valueCol: Math.max(0, colToIdx(cols[1]?.trim() || 'B')),
        startRow: Math.max(1, Number((drawerBody.querySelector('#chStart') as HTMLInputElement).value) || 2),
        endRow: Math.max(2, Number((drawerBody.querySelector('#chEnd') as HTMLInputElement).value) || 10),
        title: s.name,
      };
      scheduleSave();
      renderChartDrawer();
    };
    drawerBody.querySelector('#chType')?.addEventListener('change', updateCfg);
    drawerBody.querySelector('#chCols')?.addEventListener('change', updateCfg);
    drawerBody.querySelector('#chStart')?.addEventListener('change', updateCfg);
    drawerBody.querySelector('#chEnd')?.addEventListener('change', updateCfg);
    drawerBody.querySelector('#chDlSvg')?.addEventListener('click', () => {
      triggerDownload(new Blob([svg], { type: 'image/svg+xml' }), safeFilename(`${s.name}-chart`, 'svg'));
    });
    drawerBody.querySelector('#chDlPng')?.addEventListener('click', () => {
      const img = new Image();
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 960;
        c.height = 640;
        c.getContext('2d')!.drawImage(img, 0, 0, 960, 640);
        URL.revokeObjectURL(url);
        c.toBlob((png) => { if (png) triggerDownload(png, safeFilename(`${s.name}-chart`, 'png')); }, 'image/png');
      };
      img.src = url;
    });
  }

  function renderCalcDrawer() {
    drawerTitle.textContent = 'VAT / GST Calculator';
    drawerBody.innerHTML = `
      <select class="wo-select" id="txCountry">${TAX_PROFILES.map((p) => `<option value="${p.code}">${p.name} (${p.type} ${p.rate}%)</option>`).join('')}</select>
      <input class="wo-input" id="txAmt" type="number" value="1000" placeholder="Amount" />
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink-secondary);"><input type="checkbox" id="txInc" /> Amount includes tax</label>
      <div id="txOut" style="padding:12px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border);font-family:var(--font-mono);font-size:12px;display:grid;gap:6px;"></div>
      <button type="button" class="wo-btn wo-btn-primary" id="txInsert">Insert into ${curAddr()}</button>
    `;
    const calc = () => {
      const code = (drawerBody.querySelector('#txCountry') as HTMLSelectElement).value;
      const amt = Math.max(0, Number((drawerBody.querySelector('#txAmt') as HTMLInputElement).value) || 0);
      const inc = (drawerBody.querySelector('#txInc') as HTMLInputElement).checked;
      const p = TAX_PROFILES.find((x) => x.code === code) || TAX_PROFILES[0];
      const net = inc ? amt / (1 + p.rate / 100) : amt;
      const tax = inc ? amt - net : net * (p.rate / 100);
      const gross = inc ? amt : net + tax;
      drawerBody.querySelector('#txOut')!.innerHTML = `
        <div style="display:flex;justify-content:space-between;"><span>Net</span><span>${p.symbol}${net.toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between;color:var(--ink-secondary);"><span>${p.type} (${p.rate}%)</span><span>${p.symbol}${tax.toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between;color:var(--ink-bright);font-weight:700;"><span>Gross</span><span>${p.symbol}${gross.toFixed(2)}</span></div>
      `;
      return { net, tax, gross };
    };
    calc();
    drawerBody.querySelector('#txCountry')?.addEventListener('change', calc);
    drawerBody.querySelector('#txAmt')?.addEventListener('input', calc);
    drawerBody.querySelector('#txInc')?.addEventListener('change', calc);
    drawerBody.querySelector('#txInsert')?.addEventListener('click', () => {
      const { gross } = calc();
      pushUndo();
      getSheet().cells[curAddr()] = String(Math.round(gross * 100) / 100);
      renderGrid();
      scheduleSave();
      toast('Inserted gross total', 'ok');
    });
  }

  function renderRulesDrawer() {
    drawerTitle.textContent = 'Conditional Rules';
    const s = getSheet();
    s.rules = s.rules || [];
    drawerBody.innerHTML = `
      <div style="display:grid;grid-template-columns:72px 1fr;gap:6px;">
        <select class="wo-select" id="rlOp" style="border-radius:8px;">
          <option value=">">&gt;</option>
          <option value="<">&lt;</option>
          <option value=">=">&gt;=</option>
          <option value="<=">&lt;=</option>
          <option value="=">=</option>
          <option value="contains">has</option>
        </select>
        <input class="wo-input" id="rlVal" placeholder="Value (e.g. 100)" style="min-width:0;width:100%;" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <label style="font-size:10.5px;color:var(--ink-muted);">Text<input class="wo-input" id="rlColor" type="color" value="#ffffff" style="height:30px;padding:2px;width:100%;"/></label>
        <label style="font-size:10.5px;color:var(--ink-muted);">Fill<input class="wo-input" id="rlBg" type="color" value="#1c1c21" style="height:30px;padding:2px;width:100%;"/></label>
      </div>
      <button type="button" class="wo-btn wo-btn-primary" id="rlAdd">Add Rule</button>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
        ${s.rules.map((r) => `<div style="display:flex;align-items:center;justify-content:space-between;padding:7px 9px;border-radius:8px;border:1px solid var(--border);background:var(--bg-surface);font-size:11.5px;">
          <span style="color:${r.color};">${escapeHtml(r.operator)} ${escapeHtml(r.value)}</span>
          <button type="button" class="wo-icon-btn" data-rl-del="${r.id}">${iconSvg(Trash2, 12)}</button>
        </div>`).join('')}
      </div>
    `;
    drawerBody.querySelector('#rlAdd')?.addEventListener('click', () => {
      const value = (drawerBody.querySelector('#rlVal') as HTMLInputElement).value.trim();
      if (!value) return;
      s.rules.push({
        id: uid('rl'),
        range: 'ALL',
        operator: (drawerBody.querySelector('#rlOp') as HTMLSelectElement).value as any,
        value,
        color: (drawerBody.querySelector('#rlColor') as HTMLInputElement).value,
        bg: (drawerBody.querySelector('#rlBg') as HTMLInputElement).value,
      });
      renderRulesDrawer();
      renderGrid();
      scheduleSave();
    });
    drawerBody.querySelectorAll<HTMLButtonElement>('[data-rl-del]').forEach((b) => {
      b.addEventListener('click', () => {
        s.rules = s.rules.filter((x) => x.id !== b.dataset.rlDel);
        renderRulesDrawer();
        renderGrid();
        scheduleSave();
      });
    });
  }

  async function renderFilesDrawer() {
    drawerTitle.textContent = 'Workbooks';
    const wbs = await db.workbooks.list();
    drawerBody.innerHTML = `
      <button type="button" class="wo-btn wo-btn-primary" id="shNewWb" style="width:100%;height:32px;">${iconSvg(Plus, 13)}<span>New Workbook</span></button>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
        ${wbs.map((w) => `
          <div class="sh-file-item ${w.id === wb.id ? 'is-cur' : ''}" data-open-wb="${w.id}">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:600;color:var(--ink-bright);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(w.title || 'Untitled Workbook')}</div>
              <div class="mono" style="font-size:10px;color:var(--ink-muted);">${w.sheets.length} sheet${w.sheets.length === 1 ? '' : 's'} · ${formatRelTime(w.updatedAt)}</div>
            </div>
            ${wbs.length > 1 && w.id !== wb.id ? `<button type="button" class="wo-icon-btn" data-del-wb="${w.id}" title="Delete" style="width:24px;height:24px;">${iconSvg(X, 11)}</button>` : ''}
          </div>
        `).join('')}
      </div>
    `;
    drawerBody.querySelector('#shNewWb')?.addEventListener('click', () => loadTemplate(SHEET_TEMPLATES[0]));
    drawerBody.querySelectorAll<HTMLElement>('[data-open-wb]').forEach((el) => {
      el.addEventListener('click', async (ev) => {
        if ((ev.target as HTMLElement).closest('[data-del-wb]')) return;
        const picked = wbs.find((x) => x.id === el.dataset.openWb);
        if (!picked) return;
        await db.workbooks.save(wb);
        wb = picked;
        selRow = 0; selCol = 0; anchorRow = 0; anchorCol = 0;
        if (shell.titleInput) shell.titleInput.value = wb.title;
        renderTabs();
        renderGrid();
        renderFilesDrawer();
      });
    });
    drawerBody.querySelectorAll<HTMLButtonElement>('[data-del-wb]').forEach((b) => {
      b.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        await db.workbooks.delete(b.dataset.delWb!);
        renderFilesDrawer();
      });
    });
  }

  function renderPivotDrawer() {
    drawerTitle.textContent = 'Pivot Summary';
    const s = getSheet();
    const colOpts = Array.from({ length: Math.min(12, s.cols) }, (_, c) => `<option value="${c}">${colLetter(c)}${s.cells[`${colLetter(c)}1`] ? ` (${escapeHtml(s.cells[`${colLetter(c)}1`].slice(0, 12))})` : ''}</option>`).join('');
    drawerBody.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <label style="font-size:10.5px;color:var(--ink-muted);">Group By<select class="wo-select" id="pvGrp" style="width:100%;margin-top:3px;">${colOpts}</select></label>
        <label style="font-size:10.5px;color:var(--ink-muted);">Value Col<select class="wo-select" id="pvVal" style="width:100%;margin-top:3px;">${colOpts}</select></label>
      </div>
      <label style="font-size:10.5px;color:var(--ink-muted);">Aggregate<select class="wo-select" id="pvOp" style="width:100%;margin-top:3px;">
        <option value="sum">SUM</option>
        <option value="count">COUNT</option>
        <option value="avg">AVERAGE</option>
      </select></label>
      <div id="pvPreview" style="border:1px solid var(--border);border-radius:10px;background:var(--bg-surface);max-height:240px;overflow:auto;"></div>
      <button type="button" class="wo-btn wo-btn-primary" id="pvMake">Create Pivot Sheet</button>
    `;
    const valSel = drawerBody.querySelector<HTMLSelectElement>('#pvVal')!;
    if (s.cols > 1) valSel.value = '1';
    const computePivot = () => {
      const gCol = Number((drawerBody.querySelector('#pvGrp') as HTMLSelectElement).value);
      const vCol = Number(valSel.value);
      const op = (drawerBody.querySelector('#pvOp') as HTMLSelectElement).value;
      const groups = new Map<string, number[]>();
      for (let r = 1; r < s.rows; r++) {
        const key = (s.cells[`${colLetter(gCol)}${r + 1}`] ?? '').trim();
        if (!key) continue;
        const rawV = s.cells[`${colLetter(vCol)}${r + 1}`] ?? '';
        const evalV = rawV.startsWith('=') ? evaluateSheetFormula(rawV, getRaw) : rawV;
        const n = typeof evalV === 'number' ? evalV : Number(String(evalV).replace(/[$€£₹¥,]/g, ''));
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(Number.isNaN(n) ? 0 : n);
      }
      const rows = Array.from(groups.entries()).map(([k, vals]) => {
        const sum = vals.reduce((a, b) => a + b, 0);
        const metric = op === 'count' ? vals.length : op === 'avg' ? sum / Math.max(1, vals.length) : sum;
        return { key: k, val: Math.round(metric * 100) / 100 };
      });
      drawerBody.querySelector('#pvPreview')!.innerHTML = rows.length
        ? `<table style="width:100%;border-collapse:collapse;font-size:11.5px;">${rows.map((r) => `<tr><td style="padding:5px 8px;border-bottom:1px solid var(--border);">${escapeHtml(r.key)}</td><td class="mono" style="padding:5px 8px;border-bottom:1px solid var(--border);text-align:right;color:var(--ink-bright);">${r.val}</td></tr>`).join('')}</table>`
        : `<div style="padding:12px;font-size:11.5px;color:var(--ink-muted);">No grouped rows found in rows 2+.</div>`;
      return { gCol, vCol, op, rows };
    };
    computePivot();
    drawerBody.querySelector('#pvGrp')?.addEventListener('change', computePivot);
    valSel.addEventListener('change', computePivot);
    drawerBody.querySelector('#pvOp')?.addEventListener('change', computePivot);
    drawerBody.querySelector('#pvMake')?.addEventListener('click', () => {
      const { gCol, vCol, op, rows } = computePivot();
      if (!rows.length) { toast('Nothing to pivot', 'err'); return; }
      const pv = makeEmptySheet(`Pivot (${s.name.slice(0, 14)})`);
      const sRef = s.name.includes(' ') ? `'${s.name}'` : s.name;
      const gRng = `${sRef}!${colLetter(gCol)}2:${colLetter(gCol)}${s.rows}`;
      const vRng = `${sRef}!${colLetter(vCol)}2:${colLetter(vCol)}${s.rows}`;
      pv.cells.A1 = s.cells[`${colLetter(gCol)}1`] || 'Group';
      pv.cells.B1 = `${op.toUpperCase()} (${s.cells[`${colLetter(vCol)}1`] || colLetter(vCol)})`;
      pv.styles.A1 = { bold: true };
      pv.styles.B1 = { bold: true, align: 'right' };
      rows.forEach((r, i) => {
        const rn = i + 2;
        pv.cells[`A${rn}`] = r.key;
        const fn = op === 'count' ? `=COUNTIF(${gRng},A${rn})` : op === 'avg' ? `=AVERAGEIF(${gRng},A${rn},${vRng})` : `=SUMIF(${gRng},A${rn},${vRng})`;
        pv.cells[`B${rn}`] = fn;
      });
      const totR = rows.length + 2;
      pv.cells[`A${totR}`] = 'Total';
      pv.cells[`B${totR}`] = `=SUM(B2:B${totR - 1})`;
      pv.styles[`A${totR}`] = { bold: true };
      pv.styles[`B${totR}`] = { bold: true };
      wb.sheets.push(pv);
      wb.activeSheetId = pv.id;
      renderTabs();
      renderGrid();
      scheduleSave();
      toast('Created Pivot sheet', 'ok');
    });
  }

  function toggleDrawer(kind: 'files' | 'chart' | 'pivot' | 'calc' | 'rules') {
    drawerTab = drawerTab === kind ? null : kind;
    drawer.classList.toggle('hidden', !drawerTab);
    ribbon.querySelector('#shFilesBtn')?.classList.toggle('is-active', drawerTab === 'files');
    ribbon.querySelector('#shChartBtn')?.classList.toggle('is-active', drawerTab === 'chart');
    ribbon.querySelector('#shPivotBtn')?.classList.toggle('is-active', drawerTab === 'pivot');
    ribbon.querySelector('#shCalcBtn')?.classList.toggle('is-active', drawerTab === 'calc');
    ribbon.querySelector('#shRulesBtn')?.classList.toggle('is-active', drawerTab === 'rules');
    if (drawerTab === 'files') void renderFilesDrawer();
    if (drawerTab === 'chart') renderChartDrawer();
    if (drawerTab === 'pivot') renderPivotDrawer();
    if (drawerTab === 'calc') renderCalcDrawer();
    if (drawerTab === 'rules') renderRulesDrawer();
  }

  function loadTemplate(t: (typeof SHEET_TEMPLATES)[number]) {
    const s = makeEmptySheet(t.title);
    s.cells = { ...t.cells };
    s.styles = { ...(t.styles || {}) };
    wb = { id: uid('wb'), title: t.title, activeSheetId: s.id, sheets: [s], createdAt: Date.now(), updatedAt: Date.now() };
    selRow = 0; selCol = 0; anchorRow = 0; anchorCol = 0;
    if (shell.titleInput) shell.titleInput.value = wb.title;
    renderTabs();
    renderGrid();
    scheduleSave();
    toast(`Loaded ${t.label}`, 'ok');
  }

  ribbon.querySelector('#shFilesBtn')?.addEventListener('click', () => toggleDrawer('files'));
  ribbon.querySelector('#shFindBtn')?.addEventListener('click', toggleFind);
  ribbon.querySelector('#shPivotBtn')?.addEventListener('click', () => toggleDrawer('pivot'));
  ribbon.querySelector('#shUndo')?.addEventListener('click', doUndo);
  ribbon.querySelector('#shRedo')?.addEventListener('click', doRedo);
  ribbon.querySelector('#shBold')?.addEventListener('click', () => mutateStyle({ bold: !getSheet().styles[curAddr()]?.bold }));
  ribbon.querySelector('#shItalic')?.addEventListener('click', () => mutateStyle({ italic: !getSheet().styles[curAddr()]?.italic }));
  ribbon.querySelector('#shUnder')?.addEventListener('click', () => mutateStyle({ underline: !getSheet().styles[curAddr()]?.underline }));
  ribbon.querySelector('#shStrike')?.addEventListener('click', () => mutateStyle({ strike: !getSheet().styles[curAddr()]?.strike }));
  ribbon.querySelector('#shBorder')?.addEventListener('click', () => mutateStyle({ border: !getSheet().styles[curAddr()]?.border }));
  ribbon.querySelector('#shWrapBtn')?.addEventListener('click', () => mutateStyle({ wrap: !getSheet().styles[curAddr()]?.wrap }));
  ribbon.querySelector('#shTextColor')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openPopoverMenu(e.currentTarget as HTMLElement, [
      { label: 'White (Default)', onClick: () => mutateStyle({ color: undefined }) },
      { label: 'Silver', onClick: () => mutateStyle({ color: '#d4d4d8' }) },
      { label: 'Rose', onClick: () => mutateStyle({ color: '#fb7185' }) },
      { label: 'Emerald', onClick: () => mutateStyle({ color: '#34d399' }) },
      { label: 'Sky', onClick: () => mutateStyle({ color: '#38bdf8' }) },
      { label: 'Graphite', onClick: () => mutateStyle({ color: '#a1a1aa' }) },
    ]);
  });
  ribbon.querySelector('#shFillColor')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openPopoverMenu(e.currentTarget as HTMLElement, [
      { label: 'Clear Fill', onClick: () => mutateStyle({ bg: undefined }) },
      { label: 'Graphite Tint', onClick: () => mutateStyle({ bg: 'rgba(255,255,255,0.08)' }) },
      { label: 'Obsidian Card', onClick: () => mutateStyle({ bg: '#141418' }) },
      { label: 'Rose Tint', onClick: () => mutateStyle({ bg: 'rgba(244,63,94,0.16)' }) },
      { label: 'Emerald Tint', onClick: () => mutateStyle({ bg: 'rgba(52,211,153,0.16)' }) },
      { label: 'Sky Tint', onClick: () => mutateStyle({ bg: 'rgba(56,189,248,0.15)' }) },
    ]);
  });
  ribbon.querySelectorAll<HTMLButtonElement>('[data-align]').forEach((b) =>
    b.addEventListener('click', () => mutateStyle({ align: b.dataset.align as 'left' | 'center' | 'right' }))
  );
  ribbon.querySelector('#shFmtCurr')?.addEventListener('click', () => mutateStyle({ format: 'currency', currency: '$' }));
  ribbon.querySelector('#shFmtEur')?.addEventListener('click', () => mutateStyle({ format: 'currency', currency: '€' }));
  ribbon.querySelector('#shFmtInr')?.addEventListener('click', () => mutateStyle({ format: 'currency', currency: '₹' }));
  ribbon.querySelector('#shFmtPct')?.addEventListener('click', () => mutateStyle({ format: 'percent', decimals: 1 }));
  ribbon.querySelector('#shFmtNum')?.addEventListener('click', () => mutateStyle({ format: 'number', decimals: 2 }));
  ribbon.querySelector('#shDecLess')?.addEventListener('click', () => {
    const cur = getSheet().styles[curAddr()]?.decimals ?? 2;
    mutateStyle({ format: getSheet().styles[curAddr()]?.format || 'number', decimals: Math.max(0, cur - 1) });
  });
  ribbon.querySelector('#shDecMore')?.addEventListener('click', () => {
    const cur = getSheet().styles[curAddr()]?.decimals ?? 2;
    mutateStyle({ format: getSheet().styles[curAddr()]?.format || 'number', decimals: Math.min(6, cur + 1) });
  });
  ribbon.querySelector('#shAutoSum')?.addEventListener('click', () => {
    const col = colLetter(selCol);
    const end = Math.max(1, selRow);
    pushUndo();
    getSheet().cells[curAddr()] = `=SUM(${col}1:${col}${end})`;
    renderGrid();
    scheduleSave();
  });
  ribbon.querySelector('#shSortAsc')?.addEventListener('click', () => sortActiveCol(true));
  ribbon.querySelector('#shSortDesc')?.addEventListener('click', () => sortActiveCol(false));
  ribbon.querySelector('#shFreeze')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const s = getSheet();
    openPopoverMenu(e.currentTarget as HTMLElement, [
      { label: `${s.freezeRow ? '✓ ' : ''}Freeze Top Row`, onClick: () => { s.freezeRow = !s.freezeRow; renderGrid(); scheduleSave(); } },
      { label: `${s.freezeCol ? '✓ ' : ''}Freeze First Column`, onClick: () => { s.freezeCol = !s.freezeCol; renderGrid(); scheduleSave(); } },
    ]);
  });
  ribbon.querySelector('#shGridOps')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openPopoverMenu(e.currentTarget as HTMLElement, [
      { heading: 'Rows & Columns' },
      { label: 'Insert Row Above', onClick: () => insertRowAt(selRow) },
      { label: 'Insert Column Left', onClick: () => insertColAt(selCol) },
      { label: 'Fill Down Selection (Ctrl+D)', onClick: () => {
        pushUndo();
        const s = getSheet();
        const { r0, r1, c0, c1 } = getRangeBounds();
        for (let c = c0; c <= c1; c++) {
          const seed = s.cells[`${colLetter(c)}${r0 + 1}`] ?? '';
          for (let r = r0 + 1; r <= r1; r++) { if (seed) s.cells[`${colLetter(c)}${r + 1}`] = shiftFormula(seed, r - r0, 0); }
        }
        renderGrid();
        scheduleSave();
      }},
      { label: 'Merge Selected Range', onClick: () => {
        const { r0, r1, c0, c1 } = getRangeBounds();
        if (r0 === r1 && c0 === c1) { toast('Select 2+ cells to merge', 'info'); return; }
        pushUndo();
        const s = getSheet();
        s.merges = s.merges || [];
        const ref = `${colLetter(c0)}${r0 + 1}:${colLetter(c1)}${r1 + 1}`;
        if (!s.merges.includes(ref)) s.merges.push(ref);
        renderGrid();
        scheduleSave();
      }},
      { label: 'Unmerge Selection', onClick: () => {
        pushUndo();
        const s = getSheet();
        s.merges = (s.merges || []).filter((m) => {
          const b = parseMergeRange(m);
          return !(b && selRow >= b.r0 && selRow <= b.r1 && selCol >= b.c0 && selCol <= b.c1);
        });
        renderGrid();
        scheduleSave();
      }},
      { label: 'Set Cell Dropdown List…', onClick: () => {
        openSheetsModal('Set Cell Dropdown List', 'Comma-separated options (e.g. Todo, In Progress, Done)', 'Todo, In Progress, Done', 'Apply Dropdown', (raw) => {
          const opts = raw.split(',').map((x) => x.trim()).filter(Boolean);
          if (!opts.length) return;
          pushUndo();
          const s = getSheet();
          s.validations = s.validations || {};
          forEachSelectedAddr((addr) => { s.validations![addr] = opts; });
          renderGrid();
          scheduleSave();
        });
      }},
      { label: 'Clear Dropdown Validation', onClick: () => {
        pushUndo();
        const s = getSheet();
        if (s.validations) forEachSelectedAddr((addr) => { delete s.validations![addr]; });
        renderGrid();
        scheduleSave();
      }},
      { label: 'Set Row Height…', onClick: () => {
        const s = getSheet();
        const curH = s.rowHeights?.[selRow] || 28;
        openSheetsModal(`Row ${selRow + 1} Height (px)`, 'Height in pixels (22–260)', String(curH), 'Apply Height', (val) => {
          const h = Math.max(22, Math.min(260, Math.round(Number(val) || 28)));
          pushUndo();
          const { r0, r1 } = getRangeBounds();
          s.rowHeights = { ...(s.rowHeights || {}) };
          for (let r = r0; r <= r1; r++) s.rowHeights[r] = h;
          renderGrid();
          scheduleSave();
        });
      }},
      { label: 'Define Named Range…', onClick: () => {
        const { r0, r1, c0, c1 } = getRangeBounds();
        const ref = r0 === r1 && c0 === c1 ? curAddr() : `${colLetter(c0)}${r0 + 1}:${colLetter(c1)}${r1 + 1}`;
        openSheetsModal(`Name Range (${ref})`, 'e.g. REVENUE or TAX_RATE', '', 'Save Name', (name) => {
          const clean = name.trim().replace(/[^A-Za-z0-9_]/g, '_').toUpperCase();
          if (!clean || /^\d/.test(clean)) { toast('Invalid range name', 'err'); return; }
          wb.namedRanges = { ...(wb.namedRanges || {}), [clean]: ref };
          renderGrid();
          scheduleSave();
          toast(`Named ${clean} → ${ref}`, 'ok');
        });
      }},
      { label: 'Remove Duplicate Rows', onClick: dedupeRows },
      { divider: true },
      { label: 'Delete Active Row', danger: true, onClick: () => deleteRowAt(selRow) },
      { label: 'Delete Active Column', danger: true, onClick: () => deleteColAt(selCol) },
    ]);
  });

  addrEl.title = 'Click to manage Named Ranges or jump to range';
  addrEl.addEventListener('click', (e) => {
    e.stopPropagation();
    const { r0, r1, c0, c1 } = getRangeBounds();
    const ref = r0 === r1 && c0 === c1 ? curAddr() : `${colLetter(c0)}${r0 + 1}:${colLetter(c1)}${r1 + 1}`;
    const entries = Object.entries(wb.namedRanges || {});
    openPopoverMenu(addrEl, [
      { heading: 'Named Ranges' },
      {
        label: `Name Selection (${ref})…`,
        onClick: () => openSheetsModal(`Name Range (${ref})`, 'e.g. TAX_RATE or SALES_Q1', '', 'Save Name', (name) => {
          const clean = name.trim().replace(/[^A-Za-z0-9_]/g, '_').toUpperCase();
          if (!clean || /^\d/.test(clean)) { toast('Invalid range name', 'err'); return; }
          wb.namedRanges = { ...(wb.namedRanges || {}), [clean]: ref };
          renderGrid();
          scheduleSave();
          toast(`Named ${clean} → ${ref}`, 'ok');
        }),
      },
      ...(entries.length
        ? [
            { divider: true } as const,
            ...entries.map(([k, v]) => ({
              label: `${k} (${v})`,
              onClick: () => {
                const targetRef = v.includes('!') ? v.split('!')[1] : v;
                const b = parseMergeRange(targetRef);
                if (b) {
                  anchorRow = b.r0; anchorCol = b.c0; selRow = b.r1; selCol = b.c1;
                  paintSelectionHighlights();
                } else {
                  const m = targetRef.match(/^([A-Z]+)(\d+)$/);
                  if (m) {
                    const c = m[1].split('').reduce((acc, ch) => acc * 26 + (ch.charCodeAt(0) - 64), 0) - 1;
                    const r = Number(m[2]) - 1;
                    anchorRow = selRow = r; anchorCol = selCol = c;
                    paintSelectionHighlights();
                  }
                }
              },
            })),
          ]
        : []),
    ]);
  });
  ribbon.querySelector('#shFilter')?.addEventListener('input', (e) => {
    filterText = (e.target as HTMLInputElement).value;
    renderGrid();
  });
  ribbon.querySelector('#shTemplates')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openPopoverMenu(
      e.currentTarget as HTMLElement,
      SHEET_TEMPLATES.map((t) => ({ label: t.label, icon: Table2, onClick: () => loadTemplate(t) }))
    );
  });
  ribbon.querySelector('#shRulesBtn')?.addEventListener('click', () => toggleDrawer('rules'));
  ribbon.querySelector('#shChartBtn')?.addEventListener('click', () => toggleDrawer('chart'));
  ribbon.querySelector('#shCalcBtn')?.addEventListener('click', () => toggleDrawer('calc'));
  ws.querySelector('#shDrawerClose')?.addEventListener('click', () => {
    if (drawerTab) toggleDrawer(drawerTab);
  });

  fileInp.addEventListener('change', async () => {
    const f = fileInp.files?.[0];
    if (!f) return;
    try {
      if (f.name.toLowerCase().endsWith('.xlsx')) {
        const sheets = await importXlsx(f);
        wb.sheets = sheets;
        wb.activeSheetId = sheets[0].id;
      } else {
        const rows = parseDelimited(await f.text(), f.name.toLowerCase().endsWith('.tsv') ? '\t' : undefined);
        const s = makeEmptySheet(f.name.replace(/\.[^.]+$/, ''), Math.max(50, rows.length + 10), Math.max(20, (rows[0]?.length || 0) + 4));
        rows.forEach((row, r) => row.forEach((v, c) => { if (v) s.cells[`${colLetter(c)}${r + 1}`] = v; }));
        wb.sheets = [s];
        wb.activeSheetId = s.id;
      }
      renderTabs();
      renderGrid();
      scheduleSave();
      toast(`Imported ${f.name}`, 'ok');
    } catch (err: any) {
      toast(err?.message || 'Import failed', 'err');
    } finally {
      fileInp.value = '';
    }
  });

  registerWebMcpTools([
    {
      name: 'weboffice_sheet_eval',
      description: 'Evaluate a spreadsheet formula (=SUM, =IF, =VLOOKUP, =PMT, etc.) against an A1 cell map.',
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: 'object',
        required: ['formula'],
        properties: { formula: { type: 'string' }, cells: { type: 'object' } },
      },
      execute: (args: Record<string, unknown>) => {
        const map = (args.cells || {}) as Record<string, string>;
        const value = evaluateSheetFormula(String(args.formula || ''), (a) => String(map[a] ?? ''));
        return { formula: args.formula, value };
      },
    },
    {
      name: 'weboffice_parse_csv',
      description: 'Parse delimited CSV/TSV text into a structured 2D matrix.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', required: ['csv'], properties: { csv: { type: 'string' } } },
      execute: (args: Record<string, unknown>) => {
        const rows = parseDelimited(String(args.csv || ''));
        return { rowCount: rows.length, rows };
      },
    },
  ]);

  // Mobile keyboard-aware formula bar
  const kbBar = document.createElement('div');
  kbBar.className = 'wo-kb-bar';
  kbBar.innerHTML = `
    <button type="button" class="wo-kb-btn" data-kf="=">=</button>
    <button type="button" class="wo-kb-btn" data-kf="+">+</button>
    <button type="button" class="wo-kb-btn" data-kf="-">-</button>
    <button type="button" class="wo-kb-btn" data-kf="*">*</button>
    <button type="button" class="wo-kb-btn" data-kf="/">/</button>
    <button type="button" class="wo-kb-btn" data-kf="(">(</button>
    <button type="button" class="wo-kb-btn" data-kf=")">)</button>
    <button type="button" class="wo-kb-btn" data-kf=":">:</button>
    <button type="button" class="wo-kb-btn" data-kf="=SUM(">SUM</button>
    <button type="button" class="wo-kb-btn" data-kf="=AVERAGE(">AVG</button>
    <button type="button" class="wo-kb-btn" data-kf="=IF(">IF</button>
    <button type="button" class="wo-kb-btn" id="shKbDone" style="font-size:11px;color:var(--ink-secondary);">Done</button>
  `;
  document.body.appendChild(kbBar);
  let fxFocused = false;
  const updateShKb = () => {
    const vv = window.visualViewport;
    const kbHeight = vv ? Math.max(0, window.innerHeight - (vv.offsetTop + vv.height)) : 0;
    const show = fxFocused && (kbHeight > 80 || window.innerWidth <= 860);
    kbBar.classList.toggle('is-visible', show);
    if (show) kbBar.style.bottom = `${Math.max(8, kbHeight + 8)}px`;
  };
  fxInput.addEventListener('focus', () => { fxFocused = true; updateShKb(); });
  fxInput.addEventListener('blur', () => setTimeout(() => { if (!kbBar.contains(document.activeElement)) { fxFocused = false; updateShKb(); } }, 120));
  window.visualViewport?.addEventListener('resize', updateShKb);
  kbBar.addEventListener('mousedown', (e) => e.preventDefault());
  kbBar.querySelectorAll<HTMLButtonElement>('[data-kf]').forEach((b) => {
    b.addEventListener('click', () => {
      const ins = b.dataset.kf!;
      fxInput.value = fxInput.value.startsWith('=') && ins.startsWith('=') ? fxInput.value + ins.slice(1) : fxInput.value + ins;
      fxInput.focus();
    });
  });
  kbBar.querySelector('#shKbDone')?.addEventListener('click', () => {
    pushUndo();
    if (fxInput.value === '') delete getSheet().cells[curAddr()];
    else getSheet().cells[curAddr()] = fxInput.value;
    fxInput.blur();
    fxFocused = false;
    updateShKb();
    renderGrid();
    scheduleSave();
  });

  renderTabs();
  renderGrid();
}

init();
