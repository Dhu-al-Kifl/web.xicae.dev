import { colLetter } from './storage';

const MAX_RANGE_CELLS = 10000;

export function colToIdx(colStr: string): number {
  let n = 0;
  const s = colStr.toUpperCase();
  for (let i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64);
  return n - 1;
}

export function parseAddr(addr: string): { col: number; row: number } | null {
  const m = addr.trim().replace(/\$/g, '').match(/^([A-Za-z]+)([0-9]+)$/);
  if (!m) return null;
  const row = parseInt(m[2], 10) - 1;
  if (row < 0) return null;
  return { col: colToIdx(m[1]), row };
}

export function expandRange(rangeStr: string): string[] {
  const trimmed = rangeStr.trim();
  const bang = trimmed.indexOf('!');
  const sheetPrefix = bang > 0 ? trimmed.slice(0, bang + 1) : '';
  const clean = (bang > 0 ? trimmed.slice(bang + 1) : trimmed).replace(/\$/g, '').toUpperCase();
  const parts = clean.split(':').map((s) => s.trim());
  if (parts.length !== 2) return [`${sheetPrefix}${clean}`];
  const a = parseAddr(parts[0]);
  const b = parseAddr(parts[1]);
  if (!a || !b) return [];
  const sc = Math.min(a.col, b.col);
  const ec = Math.max(a.col, b.col);
  const sr = Math.min(a.row, b.row);
  const er = Math.max(a.row, b.row);
  if ((ec - sc + 1) * (er - sr + 1) > MAX_RANGE_CELLS) return [];
  const out: string[] = [];
  for (let r = sr; r <= er; r++) {
    for (let c = sc; c <= ec; c++) out.push(`${sheetPrefix}${colLetter(c)}${r + 1}`);
  }
  return out;
}

function boundingBox(rangeStr: string): { sc: number; ec: number; sr: number; er: number } | null {
  const parts = rangeStr.trim().replace(/\$/g, '').toUpperCase().split(':');
  if (parts.length !== 2) return null;
  const a = parseAddr(parts[0]);
  const b = parseAddr(parts[1]);
  if (!a || !b) return null;
  return {
    sc: Math.min(a.col, b.col),
    ec: Math.max(a.col, b.col),
    sr: Math.min(a.row, b.row),
    er: Math.max(a.row, b.row),
  };
}

export function splitFormulaArgs(str: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let inQ = false;
  let cur = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '"') {
      if (inQ && str[i + 1] === '"') {
        cur += '""';
        i++;
      } else {
        inQ = !inQ;
        cur += ch;
      }
    } else if (!inQ && ch === '(') {
      depth++;
      cur += ch;
    } else if (!inQ && ch === ')') {
      depth--;
      cur += ch;
    } else if (!inQ && ch === ',' && depth === 0) {
      args.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim() !== '' || args.length > 0) args.push(cur.trim());
  return args;
}

export type CellValue = string | number | boolean;

function isErrStr(v: unknown): boolean {
  return typeof v === 'string' && /^#(DIV\/0!|N\/A|VALUE!|REF!|NUM!|NAME\?|CYCLE!)$/.test(v);
}

function toNum(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const s = String(v ?? '').replace(/[$€£₹¥,\s]/g, '').trim();
  if (s === '') return NaN;
  if (s.endsWith('%')) {
    const p = Number(s.slice(0, -1));
    return Number.isNaN(p) ? NaN : p / 100;
  }
  return Number(s);
}

function matchCriteria(cellVal: CellValue, criteria: CellValue): boolean {
  const cStr = String(criteria ?? '').trim();
  const vStr = String(cellVal ?? '').trim();
  const opM = cStr.match(/^(>=|<=|<>|!=|>|<|=)(.*)$/);
  if (opM) {
    const op = opM[1];
    const target = opM[2].trim();
    const vn = toNum(cellVal);
    const tn = toNum(target);
    const useNum = !Number.isNaN(vn) && !Number.isNaN(tn);
    if (op === '>=') return useNum ? vn >= tn : vStr.toLowerCase() >= target.toLowerCase();
    if (op === '<=') return useNum ? vn <= tn : vStr.toLowerCase() <= target.toLowerCase();
    if (op === '>') return useNum ? vn > tn : vStr.toLowerCase() > target.toLowerCase();
    if (op === '<') return useNum ? vn < tn : vStr.toLowerCase() < target.toLowerCase();
    if (op === '<>' || op === '!=') return useNum ? vn !== tn : vStr.toLowerCase() !== target.toLowerCase();
    return useNum ? vn === tn : vStr.toLowerCase() === target.toLowerCase();
  }
  if (cStr.includes('*') || cStr.includes('?')) {
    const rx = new RegExp(
      '^' + cStr.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$',
      'i'
    );
    return rx.test(vStr);
  }
  const vn = toNum(cellVal);
  const cn = toNum(criteria);
  if (!Number.isNaN(vn) && !Number.isNaN(cn) && cStr !== '' && vStr !== '') return vn === cn;
  return vStr.toLowerCase() === cStr.toLowerCase();
}

export const FORMULA_CATALOG: Array<{ name: string; sig: string; desc: string }> = [
  { name: 'SUM', sig: 'SUM(a1:a10)', desc: 'Sum numeric values' },
  { name: 'AVERAGE', sig: 'AVERAGE(a1:a10)', desc: 'Arithmetic mean' },
  { name: 'MIN', sig: 'MIN(a1:a10)', desc: 'Smallest number' },
  { name: 'MAX', sig: 'MAX(a1:a10)', desc: 'Largest number' },
  { name: 'COUNT', sig: 'COUNT(a1:a10)', desc: 'Count numeric cells' },
  { name: 'COUNTA', sig: 'COUNTA(a1:a10)', desc: 'Count non-empty cells' },
  { name: 'COUNTBLANK', sig: 'COUNTBLANK(a1:a10)', desc: 'Count empty cells' },
  { name: 'MEDIAN', sig: 'MEDIAN(a1:a10)', desc: 'Middle value' },
  { name: 'STDEV', sig: 'STDEV(a1:a10)', desc: 'Sample standard deviation' },
  { name: 'VAR', sig: 'VAR(a1:a10)', desc: 'Sample variance' },
  { name: 'PRODUCT', sig: 'PRODUCT(a1:a10)', desc: 'Multiply values' },
  { name: 'ROUND', sig: 'ROUND(val, dec)', desc: 'Round to decimals' },
  { name: 'ROUNDUP', sig: 'ROUNDUP(val, dec)', desc: 'Round away from zero' },
  { name: 'ROUNDDOWN', sig: 'ROUNDDOWN(val, dec)', desc: 'Round toward zero' },
  { name: 'ABS', sig: 'ABS(val)', desc: 'Absolute value' },
  { name: 'SQRT', sig: 'SQRT(val)', desc: 'Square root' },
  { name: 'POWER', sig: 'POWER(base, exp)', desc: 'Exponentiation' },
  { name: 'MOD', sig: 'MOD(n, d)', desc: 'Remainder' },
  { name: 'IF', sig: 'IF(cond, yes, no)', desc: 'Conditional branch' },
  { name: 'IFS', sig: 'IFS(c1, v1, c2, v2)', desc: 'Multi-branch condition' },
  { name: 'IFERROR', sig: 'IFERROR(expr, fallback)', desc: 'Catch formula errors' },
  { name: 'AND', sig: 'AND(c1, c2)', desc: 'Logical AND' },
  { name: 'OR', sig: 'OR(c1, c2)', desc: 'Logical OR' },
  { name: 'NOT', sig: 'NOT(c)', desc: 'Logical NOT' },
  { name: 'SUMIF', sig: 'SUMIF(range, crit, [sum])', desc: 'Conditional sum' },
  { name: 'COUNTIF', sig: 'COUNTIF(range, crit)', desc: 'Conditional count' },
  { name: 'AVERAGEIF', sig: 'AVERAGEIF(range, crit, [avg])', desc: 'Conditional average' },
  { name: 'VLOOKUP', sig: 'VLOOKUP(key, table, col, [exact])', desc: 'Vertical lookup' },
  { name: 'HLOOKUP', sig: 'HLOOKUP(key, table, row, [exact])', desc: 'Horizontal lookup' },
  { name: 'XLOOKUP', sig: 'XLOOKUP(key, lookup, ret, [miss])', desc: 'Modern lookup' },
  { name: 'INDEX', sig: 'INDEX(range, row, [col])', desc: 'Value at offset' },
  { name: 'MATCH', sig: 'MATCH(key, range, [0])', desc: '1-based index position' },
  { name: 'PMT', sig: 'PMT(rate, nper, pv)', desc: 'Periodic loan payment' },
  { name: 'FV', sig: 'FV(rate, nper, pmt, [pv])', desc: 'Future value' },
  { name: 'PV', sig: 'PV(rate, nper, pmt, [fv])', desc: 'Present value' },
  { name: 'NPV', sig: 'NPV(rate, v1:v5)', desc: 'Net present value' },
  { name: 'CONCAT', sig: 'CONCAT(a, b, ...)', desc: 'Join text' },
  { name: 'TEXTJOIN', sig: 'TEXTJOIN(delim, ignoreEmpty, range)', desc: 'Join with delimiter' },
  { name: 'UPPER', sig: 'UPPER(text)', desc: 'Uppercase text' },
  { name: 'LOWER', sig: 'LOWER(text)', desc: 'Lowercase text' },
  { name: 'PROPER', sig: 'PROPER(text)', desc: 'Title-case text' },
  { name: 'TRIM', sig: 'TRIM(text)', desc: 'Normalize whitespace' },
  { name: 'LEN', sig: 'LEN(text)', desc: 'String length' },
  { name: 'LEFT', sig: 'LEFT(text, n)', desc: 'Leading characters' },
  { name: 'RIGHT', sig: 'RIGHT(text, n)', desc: 'Trailing characters' },
  { name: 'MID', sig: 'MID(text, start, n)', desc: 'Substring (1-based)' },
  { name: 'SUBSTITUTE', sig: 'SUBSTITUTE(text, old, new)', desc: 'Replace text' },
  { name: 'TODAY', sig: 'TODAY()', desc: 'Current date ISO' },
  { name: 'NOW', sig: 'NOW()', desc: 'Current date/time' },
  { name: 'YEAR', sig: 'YEAR(date)', desc: 'Extract year' },
  { name: 'MONTH', sig: 'MONTH(date)', desc: 'Extract month' },
  { name: 'DAY', sig: 'DAY(date)', desc: 'Extract day' },
  { name: 'DATEDIF', sig: 'DATEDIF(d1, d2, "D"|"M"|"Y")', desc: 'Date difference' },
  { name: 'SPARKLINE', sig: 'SPARKLINE(range, ["line"|"bar"])', desc: 'Inline cell mini-chart' },
];

type Token =
  | { t: 'num'; v: number }
  | { t: 'str'; v: string }
  | { t: 'bool'; v: boolean }
  | { t: 'ref'; v: string }
  | { t: 'range'; v: string }
  | { t: 'fn'; v: string }
  | { t: 'op'; v: string }
  | { t: 'lp' }
  | { t: 'rp' }
  | { t: 'comma' };

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"') {
      let s = '';
      i++;
      while (i < src.length) {
        if (src[i] === '"' && src[i + 1] === '"') {
          s += '"';
          i += 2;
        } else if (src[i] === '"') {
          i++;
          break;
        } else s += src[i++];
      }
      out.push({ t: 'str', v: s });
      continue;
    }
    if (ch === '(') {
      out.push({ t: 'lp' });
      i++;
      continue;
    }
    if (ch === ')') {
      out.push({ t: 'rp' });
      i++;
      continue;
    }
    if (ch === ',') {
      out.push({ t: 'comma' });
      i++;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (['>=', '<=', '<>', '!='].includes(two)) {
      out.push({ t: 'op', v: two });
      i += 2;
      continue;
    }
    if ('+-*/^%&=<>'.includes(ch)) {
      out.push({ t: 'op', v: ch });
      i++;
      continue;
    }
    // Number
    if (/[0-9.]/.test(ch)) {
      let s = '';
      while (i < src.length && /[0-9.]/.test(src[i])) s += src[i++];
      if (src[i] === '%') {
        out.push({ t: 'num', v: parseFloat(s) / 100 });
        i++;
      } else {
        out.push({ t: 'num', v: parseFloat(s) });
      }
      continue;
    }
    // Quoted cross-sheet ref e.g. 'Sheet 2'!A1 or 'Sheet 2'!A1:B5
    if (ch === "'") {
      let sh = '';
      i++;
      while (i < src.length && src[i] !== "'") sh += src[i++];
      if (src[i] === "'") i++;
      if (src[i] === '!') {
        i++;
        let ref = '';
        while (i < src.length && /[A-Za-z0-9_$:]/.test(src[i])) ref += src[i++];
        const full = `${sh}!${ref.replace(/\$/g, '').toUpperCase()}`;
        out.push(ref.includes(':') ? { t: 'range', v: full } : { t: 'ref', v: full });
        continue;
      }
      out.push({ t: 'str', v: sh });
      continue;
    }
    // Range, Cell ref (incl. Sheet!A1), Function, or Boolean
    if (/[A-Za-z_$]/.test(ch)) {
      let s = '';
      while (i < src.length && /[A-Za-z0-9_.$:!]/.test(src[i])) s += src[i++];
      if (src[i] === '(') {
        out.push({ t: 'fn', v: s.toUpperCase() });
      } else if (s.includes(':')) {
        out.push({ t: 'range', v: s.replace(/\$/g, '').toUpperCase() });
      } else if (s.toUpperCase() === 'TRUE') {
        out.push({ t: 'bool', v: true });
      } else if (s.toUpperCase() === 'FALSE') {
        out.push({ t: 'bool', v: false });
      } else if (s.includes('!') || /^\$?[A-Za-z]+\$?[0-9]+$/.test(s)) {
        out.push({ t: 'ref', v: s.replace(/\$/g, '').toUpperCase() });
      } else {
        out.push({ t: 'str', v: s });
      }
      continue;
    }
    i++;
  }
  return out;
}

export function evaluateSheetFormula(
  rawFormula: string,
  getRawCell: (addr: string) => string,
  visited: Set<string> = new Set(),
  namedRanges?: Record<string, string>
): CellValue {
  const raw = String(rawFormula ?? '').trim();
  if (!raw.startsWith('=')) return raw;
  const body = raw.slice(1).trim();
  if (!body) return '';

  const readCell = (addr: string): CellValue => {
    const key = addr.replace(/\$/g, '').toUpperCase();
    if (visited.has(key)) return '#CYCLE!';
    const cellRaw = getRawCell(key);
    if (cellRaw === '' || cellRaw === undefined || cellRaw === null) return '';
    if (typeof cellRaw === 'string' && cellRaw.startsWith('=')) {
      const next = new Set(visited);
      next.add(key);
      return evaluateSheetFormula(cellRaw, getRawCell, next, namedRanges);
    }
    const n = toNum(cellRaw);
    return !Number.isNaN(n) && String(cellRaw).trim() !== '' && !/^[0-9]{4}-[0-9]{2}-[0-9]{2}/.test(cellRaw)
      ? n
      : cellRaw;
  };

  let resolvedBody = body;
  if (namedRanges && Object.keys(namedRanges).length) {
    const upperMap = new Map<string, string>();
    for (const [k, v] of Object.entries(namedRanges)) {
      if (k && v) upperMap.set(k.trim().toUpperCase(), v.trim());
    }
    if (upperMap.size) {
      let out = '';
      let i = 0;
      let inQ: string | null = null;
      while (i < resolvedBody.length) {
        const ch = resolvedBody[i];
        if (inQ) {
          out += ch;
          if (ch === inQ) inQ = null;
          i++;
          continue;
        }
        if (ch === '"' || ch === "'") {
          inQ = ch;
          out += ch;
          i++;
          continue;
        }
        if (/[A-Za-z_]/.test(ch)) {
          let sym = '';
          while (i < resolvedBody.length && /[A-Za-z0-9_.$:]/.test(resolvedBody[i])) sym += resolvedBody[i++];
          const mapped = resolvedBody[i] !== '(' ? upperMap.get(sym.toUpperCase()) : undefined;
          out += mapped ?? sym;
          continue;
        }
        out += ch;
        i++;
      }
      resolvedBody = out;
    }
  }

  const tokens = tokenize(resolvedBody);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const collectArgsRaw = (): string[] => {
    // Parse balanced paren args directly for lazy evaluation (IF, IFERROR, ranges)
    return [];
  };
  void collectArgsRaw;

  const evalRangeValues = (rangeToken: string): CellValue[] => {
    const addrs = expandRange(rangeToken);
    return addrs.map(readCell);
  };

  const evalNumbers = (vals: CellValue[]): number[] => {
    const nums: number[] = [];
    for (const v of vals) {
      if (v === '' || typeof v === 'boolean') continue;
      const n = toNum(v);
      if (!Number.isNaN(n)) nums.push(n);
    }
    return nums;
  };

  const parseComparison = (): CellValue => {
    let left = parseConcat();
    while (peek()?.t === 'op' && ['=', '<>', '!=', '>', '<', '>=', '<='].includes((peek() as any).v)) {
      const op = (consume() as { t: 'op'; v: string }).v;
      const right = parseConcat();
      if (isErrStr(left)) return left;
      if (isErrStr(right)) return right;
      const ln = toNum(left);
      const rn = toNum(right);
      const useNum = !Number.isNaN(ln) && !Number.isNaN(rn) && left !== '' && right !== '';
      const ls = String(left).toLowerCase();
      const rs = String(right).toLowerCase();
      if (op === '=') left = useNum ? ln === rn : ls === rs;
      else if (op === '<>' || op === '!=') left = useNum ? ln !== rn : ls !== rs;
      else if (op === '>') left = useNum ? ln > rn : ls > rs;
      else if (op === '<') left = useNum ? ln < rn : ls < rs;
      else if (op === '>=') left = useNum ? ln >= rn : ls >= rs;
      else left = useNum ? ln <= rn : ls <= rs;
    }
    return left;
  };

  const parseConcat = (): CellValue => {
    let left = parseAdd();
    while (peek()?.t === 'op' && (peek() as any).v === '&') {
      consume();
      const right = parseAdd();
      if (isErrStr(left)) return left;
      if (isErrStr(right)) return right;
      left = String(left) + String(right);
    }
    return left;
  };

  const parseAdd = (): CellValue => {
    let left = parseMul();
    while (peek()?.t === 'op' && ((peek() as any).v === '+' || (peek() as any).v === '-')) {
      const op = (consume() as { t: 'op'; v: string }).v;
      const right = parseMul();
      if (isErrStr(left)) return left;
      if (isErrStr(right)) return right;
      const ln = left === '' ? 0 : toNum(left);
      const rn = right === '' ? 0 : toNum(right);
      if (Number.isNaN(ln) || Number.isNaN(rn)) return '#VALUE!';
      left = op === '+' ? ln + rn : ln - rn;
    }
    return left;
  };

  const parseMul = (): CellValue => {
    let left = parsePow();
    while (peek()?.t === 'op' && ['*', '/', '%'].includes((peek() as any).v)) {
      const op = (consume() as { t: 'op'; v: string }).v;
      const right = parsePow();
      if (isErrStr(left)) return left;
      if (isErrStr(right)) return right;
      const ln = left === '' ? 0 : toNum(left);
      const rn = right === '' ? 0 : toNum(right);
      if (Number.isNaN(ln) || Number.isNaN(rn)) return '#VALUE!';
      if (op === '*') left = ln * rn;
      else if (op === '/') left = rn === 0 ? '#DIV/0!' : ln / rn;
      else left = rn === 0 ? '#DIV/0!' : ln % rn;
    }
    return left;
  };

  const parsePow = (): CellValue => {
    let left = parseUnary();
    if (peek()?.t === 'op' && (peek() as any).v === '^') {
      consume();
      const right = parsePow();
      if (isErrStr(left)) return left;
      if (isErrStr(right)) return right;
      const ln = toNum(left);
      const rn = toNum(right);
      if (Number.isNaN(ln) || Number.isNaN(rn)) return '#VALUE!';
      left = Math.pow(ln, rn);
    }
    return left;
  };

  const parseUnary = (): CellValue => {
    if (peek()?.t === 'op' && (peek() as any).v === '-') {
      consume();
      const v = parseUnary();
      if (isErrStr(v)) return v;
      const n = toNum(v);
      return Number.isNaN(n) ? '#VALUE!' : -n;
    }
    if (peek()?.t === 'op' && (peek() as any).v === '+') {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): CellValue => {
    const tok = consume();
    if (!tok) return '';
    if (tok.t === 'num') return tok.v;
    if (tok.t === 'str') return tok.v;
    if (tok.t === 'bool') return tok.v;
    if (tok.t === 'ref') return readCell(tok.v);
    if (tok.t === 'range') {
      const vals = evalRangeValues(tok.v);
      return vals[0] ?? '';
    }
    if (tok.t === 'lp') {
      const v = parseComparison();
      if (peek()?.t === 'rp') consume();
      return v;
    }
    if (tok.t === 'fn') {
      if (peek()?.t === 'lp') consume();
      // Collect raw argument slices (keeping ranges intact)
      const argRanges: Array<{ range?: string; val?: CellValue }> = [];
      while (peek() && peek()?.t !== 'rp') {
        const cur = peek()!;
        if (cur.t === 'range' && (tokens[pos + 1]?.t === 'comma' || tokens[pos + 1]?.t === 'rp')) {
          consume();
          argRanges.push({ range: cur.v });
        } else {
          argRanges.push({ val: parseComparison() });
        }
        if (peek()?.t === 'comma') consume();
      }
      if (peek()?.t === 'rp') consume();

      const expandAll = (list: typeof argRanges): CellValue[] =>
        list.flatMap((a) => (a.range ? evalRangeValues(a.range) : [a.val ?? '']));

      return callFn(tok.v, argRanges, expandAll, evalNumbers, evalRangeValues, readCell);
    }
    return '';
  };

  try {
    const res = parseComparison();
    if (typeof res === 'number') {
      if (!Number.isFinite(res)) return '#NUM!';
      return Math.round(res * 1e10) / 1e10;
    }
    return res;
  } catch {
    return '#VALUE!';
  }
}

function callFn(
  fn: string,
  args: Array<{ range?: string; val?: CellValue }>,
  expandAll: (a: Array<{ range?: string; val?: CellValue }>) => CellValue[],
  evalNumbers: (vals: CellValue[]) => number[],
  evalRangeValues: (range: string) => CellValue[],
  readCell: (addr: string) => CellValue
): CellValue {
  const truthy = (v: CellValue | undefined) => {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    const s = String(v ?? '').toLowerCase();
    return s !== '' && s !== 'false' && s !== '0';
  };
  const valAt = (i: number): CellValue => args[i]?.val ?? (args[i]?.range ? evalRangeValues(args[i].range!)[0] ?? '' : '');

  switch (fn) {
    case 'SUM': {
      const nums = evalNumbers(expandAll(args));
      return nums.reduce((a, b) => a + b, 0);
    }
    case 'AVERAGE':
    case 'AVG': {
      const nums = evalNumbers(expandAll(args));
      return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : '#DIV/0!';
    }
    case 'MIN': {
      const nums = evalNumbers(expandAll(args));
      return nums.length ? Math.min(...nums) : 0;
    }
    case 'MAX': {
      const nums = evalNumbers(expandAll(args));
      return nums.length ? Math.max(...nums) : 0;
    }
    case 'COUNT':
      return evalNumbers(expandAll(args)).length;
    case 'COUNTA':
      return expandAll(args).filter((v) => v !== '' && v !== null && v !== undefined).length;
    case 'COUNTBLANK':
      return expandAll(args).filter((v) => v === '' || v === null || v === undefined).length;
    case 'PRODUCT': {
      const nums = evalNumbers(expandAll(args));
      return nums.length ? nums.reduce((a, b) => a * b, 1) : 0;
    }
    case 'MEDIAN': {
      const nums = evalNumbers(expandAll(args)).sort((a, b) => a - b);
      if (!nums.length) return '#NUM!';
      const m = Math.floor(nums.length / 2);
      return nums.length % 2 ? nums[m] : (nums[m - 1] + nums[m]) / 2;
    }
    case 'VAR':
    case 'STDEV': {
      const nums = evalNumbers(expandAll(args));
      if (nums.length < 2) return '#DIV/0!';
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
      const variance = nums.reduce((a, b) => a + (b - mean) ** 2, 0) / (nums.length - 1);
      return fn === 'VAR' ? variance : Math.sqrt(variance);
    }
    case 'ROUND': {
      const n = toNum(valAt(0));
      const d = Number.isNaN(toNum(valAt(1))) ? 0 : toNum(valAt(1));
      const f = 10 ** d;
      return Number.isNaN(n) ? '#VALUE!' : Math.round(n * f) / f;
    }
    case 'ROUNDUP': {
      const n = toNum(valAt(0));
      const d = Number.isNaN(toNum(valAt(1))) ? 0 : toNum(valAt(1));
      const f = 10 ** d;
      return Number.isNaN(n) ? '#VALUE!' : (n >= 0 ? Math.ceil(n * f) : Math.floor(n * f)) / f;
    }
    case 'ROUNDDOWN': {
      const n = toNum(valAt(0));
      const d = Number.isNaN(toNum(valAt(1))) ? 0 : toNum(valAt(1));
      const f = 10 ** d;
      return Number.isNaN(n) ? '#VALUE!' : Math.trunc(n * f) / f;
    }
    case 'ABS':
      return Math.abs(toNum(valAt(0)) || 0);
    case 'SQRT': {
      const n = toNum(valAt(0));
      return Number.isNaN(n) || n < 0 ? '#NUM!' : Math.sqrt(n);
    }
    case 'POWER':
      return Math.pow(toNum(valAt(0)) || 0, toNum(valAt(1)) || 0);
    case 'MOD': {
      const a = toNum(valAt(0));
      const b = toNum(valAt(1));
      return b === 0 ? '#DIV/0!' : a % b;
    }
    case 'INT':
    case 'FLOOR':
      return Math.floor(toNum(valAt(0)) || 0);
    case 'CEIL':
    case 'CEILING':
      return Math.ceil(toNum(valAt(0)) || 0);
    case 'PI':
      return Math.PI;
    case 'SIN':
      return Math.sin(toNum(valAt(0)) || 0);
    case 'COS':
      return Math.cos(toNum(valAt(0)) || 0);
    case 'TAN':
      return Math.tan(toNum(valAt(0)) || 0);
    case 'LN': {
      const n = toNum(valAt(0));
      return n <= 0 ? '#NUM!' : Math.log(n);
    }
    case 'LOG': {
      const n = toNum(valAt(0));
      const base = Number.isNaN(toNum(valAt(1))) ? 10 : toNum(valAt(1));
      return n <= 0 || base <= 0 || base === 1 ? '#NUM!' : Math.log(n) / Math.log(base);
    }
    case 'EXP':
      return Math.exp(toNum(valAt(0)) || 0);
    case 'IF':
      return truthy(valAt(0)) ? valAt(1) : (args.length > 2 ? valAt(2) : false);
    case 'IFS': {
      for (let i = 0; i + 1 < args.length; i += 2) {
        if (truthy(valAt(i))) return valAt(i + 1);
      }
      return '#N/A';
    }
    case 'IFERROR': {
      const primary = valAt(0);
      return isErrStr(primary) ? valAt(1) : primary;
    }
    case 'AND':
      return expandAll(args).every(truthy);
    case 'OR':
      return expandAll(args).some(truthy);
    case 'NOT':
      return !truthy(valAt(0));
    case 'COUNTIF': {
      const vals = args[0]?.range ? evalRangeValues(args[0].range) : [valAt(0)];
      const crit = valAt(1);
      return vals.filter((v) => matchCriteria(v, crit)).length;
    }
    case 'SUMIF':
    case 'AVERAGEIF': {
      const condVals = args[0]?.range ? evalRangeValues(args[0].range) : [valAt(0)];
      const crit = valAt(1);
      const sumVals = args[2]?.range ? evalRangeValues(args[2].range) : condVals;
      let total = 0;
      let count = 0;
      for (let i = 0; i < condVals.length; i++) {
        if (matchCriteria(condVals[i], crit)) {
          const n = toNum(sumVals[i]);
          if (!Number.isNaN(n)) {
            total += n;
            count++;
          }
        }
      }
      return fn === 'SUMIF' ? total : (count ? total / count : '#DIV/0!');
    }
    case 'VLOOKUP': {
      const key = valAt(0);
      const box = args[1]?.range ? boundingBox(args[1].range) : null;
      const colOffset = Math.floor(toNum(valAt(2)));
      if (!box || Number.isNaN(colOffset) || colOffset < 1 || box.sc + colOffset - 1 > box.ec) return '#REF!';
      const keyCol = colLetter(box.sc);
      const retCol = colLetter(box.sc + colOffset - 1);
      for (let r = box.sr; r <= box.er; r++) {
        const kv = readCell(`${keyCol}${r + 1}`);
        if (kv !== '' && matchCriteria(kv, key)) return readCell(`${retCol}${r + 1}`);
      }
      return '#N/A';
    }
    case 'HLOOKUP': {
      const key = valAt(0);
      const box = args[1]?.range ? boundingBox(args[1].range) : null;
      const rowOffset = Math.floor(toNum(valAt(2)));
      if (!box || Number.isNaN(rowOffset) || rowOffset < 1 || box.sr + rowOffset - 1 > box.er) return '#REF!';
      for (let c = box.sc; c <= box.ec; c++) {
        const col = colLetter(c);
        const kv = readCell(`${col}${box.sr + 1}`);
        if (kv !== '' && matchCriteria(kv, key)) return readCell(`${col}${box.sr + rowOffset}`);
      }
      return '#N/A';
    }
    case 'XLOOKUP': {
      const key = valAt(0);
      const lookup = args[1]?.range ? evalRangeValues(args[1].range) : [];
      const ret = args[2]?.range ? evalRangeValues(args[2].range) : [];
      const miss = args.length > 3 ? valAt(3) : '#N/A';
      const idx = lookup.findIndex((v) => v !== '' && matchCriteria(v, key));
      return idx >= 0 ? (ret[idx] ?? '') : miss;
    }
    case 'INDEX': {
      const box = args[0]?.range ? boundingBox(args[0].range) : null;
      if (!box) return '#REF!';
      const rOff = Math.floor(toNum(valAt(1))) - 1;
      const cOff = args.length > 2 ? Math.floor(toNum(valAt(2))) - 1 : 0;
      if (box.sr + rOff > box.er || box.sc + cOff > box.ec || rOff < 0 || cOff < 0) return '#REF!';
      return readCell(`${colLetter(box.sc + cOff)}${box.sr + rOff + 1}`);
    }
    case 'MATCH': {
      const key = valAt(0);
      const arr = args[1]?.range ? evalRangeValues(args[1].range) : [];
      const idx = arr.findIndex((v) => v !== '' && matchCriteria(v, key));
      return idx >= 0 ? idx + 1 : '#N/A';
    }
    case 'PMT': {
      const rate = toNum(valAt(0));
      const nper = toNum(valAt(1));
      const pv = toNum(valAt(2));
      const fv = args.length > 3 ? toNum(valAt(3)) || 0 : 0;
      if (nper === 0 || Number.isNaN(rate) || Number.isNaN(nper) || Number.isNaN(pv)) return '#DIV/0!';
      if (rate === 0) return Number((-(pv + fv) / nper).toFixed(2));
      return Number((-(rate * (pv * Math.pow(1 + rate, nper) + fv)) / (Math.pow(1 + rate, nper) - 1)).toFixed(2));
    }
    case 'FV': {
      const rate = toNum(valAt(0)) || 0;
      const nper = toNum(valAt(1)) || 0;
      const pmt = toNum(valAt(2)) || 0;
      const pv = args.length > 3 ? toNum(valAt(3)) || 0 : 0;
      if (rate === 0) return -(pv + pmt * nper);
      return Number((-(pv * Math.pow(1 + rate, nper) + (pmt * (Math.pow(1 + rate, nper) - 1)) / rate)).toFixed(2));
    }
    case 'PV': {
      const rate = toNum(valAt(0)) || 0;
      const nper = toNum(valAt(1)) || 0;
      const pmt = toNum(valAt(2)) || 0;
      const fv = args.length > 3 ? toNum(valAt(3)) || 0 : 0;
      if (rate === 0) return -(fv + pmt * nper);
      return Number((-(fv + pmt * ((Math.pow(1 + rate, nper) - 1) / rate)) / Math.pow(1 + rate, nper)).toFixed(2));
    }
    case 'NPV': {
      const rate = toNum(valAt(0));
      if (Number.isNaN(rate)) return '#VALUE!';
      const flows = evalNumbers(expandAll(args.slice(1)));
      return flows.reduce((acc, cf, idx) => acc + cf / Math.pow(1 + rate, idx + 1), 0);
    }
    case 'CONCAT':
    case 'CONCATENATE':
      return expandAll(args).map((v) => String(v ?? '')).join('');
    case 'TEXTJOIN': {
      const delim = String(valAt(0));
      const skip = truthy(valAt(1));
      const vals = expandAll(args.slice(2)).map((v) => String(v ?? ''));
      return (skip ? vals.filter((s) => s !== '') : vals).join(delim);
    }
    case 'UPPER':
      return String(valAt(0)).toUpperCase();
    case 'LOWER':
      return String(valAt(0)).toLowerCase();
    case 'PROPER':
      return String(valAt(0)).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    case 'TRIM':
      return String(valAt(0)).trim().replace(/\s+/g, ' ');
    case 'LEN':
      return String(valAt(0)).length;
    case 'LEFT':
      return String(valAt(0)).slice(0, Math.max(0, Math.floor(toNum(valAt(1)) || 1)));
    case 'RIGHT': {
      const s = String(valAt(0));
      const n = Math.max(0, Math.floor(toNum(valAt(1)) || 1));
      return n === 0 ? '' : s.slice(-n);
    }
    case 'MID': {
      const s = String(valAt(0));
      const start = Math.max(0, Math.floor(toNum(valAt(1)) || 1) - 1);
      const n = Math.max(0, Math.floor(toNum(valAt(2)) || 0));
      return s.slice(start, start + n);
    }
    case 'SUBSTITUTE':
      return String(valAt(0)).split(String(valAt(1))).join(String(valAt(2)));
    case 'TODAY':
      return new Date().toISOString().slice(0, 10);
    case 'NOW':
      return new Date().toISOString().slice(0, 16).replace('T', ' ');
    case 'YEAR': {
      const d = new Date(String(valAt(0)));
      return Number.isNaN(d.getTime()) ? '#VALUE!' : d.getFullYear();
    }
    case 'MONTH': {
      const d = new Date(String(valAt(0)));
      return Number.isNaN(d.getTime()) ? '#VALUE!' : d.getMonth() + 1;
    }
    case 'DAY': {
      const d = new Date(String(valAt(0)));
      return Number.isNaN(d.getTime()) ? '#VALUE!' : d.getDate();
    }
    case 'DATEDIF': {
      const d1 = new Date(String(valAt(0)));
      const d2 = new Date(String(valAt(1)));
      const unit = String(valAt(2) || 'D').toUpperCase();
      if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return '#VALUE!';
      const days = Math.round((d2.getTime() - d1.getTime()) / 86400000);
      if (unit === 'Y') return Math.floor(days / 365.25);
      if (unit === 'M') return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
      return days;
    }
    case 'SPARKLINE': {
      const nums = args[0]?.range ? evalNumbers(evalRangeValues(args[0].range)) : evalNumbers(expandAll([args[0]].filter(Boolean) as any));
      if (!nums.length) return '';
      const rawKind = String(valAt(1) || 'line').toLowerCase();
      const kind = rawKind === 'bar' || rawKind === 'column' ? 'bar' : 'line';
      return `__SPARKLINE__:${kind}:${nums.slice(0, 64).join(',')}`;
    }
    default:
      return '#NAME?';
  }
}

/** RFC 4180 CSV/TSV parser supporting quoted fields and escaped quotes. */
export function parseDelimited(text: string, forcedDelim?: string): string[][] {
  const input = text.replace(/^\uFEFF/, '');
  if (!input.trim()) return [];
  const firstLine = input.split(/\r?\n/, 1)[0] || '';
  const delim =
    forcedDelim ||
    ((firstLine.match(/\t/g) || []).length > (firstLine.match(/,/g) || []).length ? '\t' : ',');

  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQ = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '"') {
      if (inQ && input[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQ = !inQ;
      }
    } else if (!inQ && ch === delim) {
      row.push(cur);
      cur = '';
    } else if (!inQ && (ch === '\n' || ch === '\r')) {
      if (ch === '\r' && input[i + 1] === '\n') i++;
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur !== '' || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

export const TAX_PROFILES: Array<{ code: string; name: string; symbol: string; type: string; rate: number; reduced?: number }> = [
  { code: 'IN', name: 'India', symbol: '₹', type: 'GST', rate: 18, reduced: 5 },
  { code: 'US', name: 'United States', symbol: '$', type: 'Sales Tax', rate: 7.25 },
  { code: 'GB', name: 'United Kingdom', symbol: '£', type: 'VAT', rate: 20, reduced: 5 },
  { code: 'DE', name: 'Germany', symbol: '€', type: 'MwSt', rate: 19, reduced: 7 },
  { code: 'FR', name: 'France', symbol: '€', type: 'TVA', rate: 20, reduced: 5.5 },
  { code: 'AE', name: 'UAE', symbol: 'AED ', type: 'VAT', rate: 5 },
  { code: 'SA', name: 'Saudi Arabia', symbol: 'SAR ', type: 'VAT', rate: 15 },
  { code: 'SG', name: 'Singapore', symbol: '$', type: 'GST', rate: 9 },
  { code: 'CA', name: 'Canada', symbol: '$', type: 'GST', rate: 5 },
  { code: 'AU', name: 'Australia', symbol: '$', type: 'GST', rate: 10 },
  { code: 'JP', name: 'Japan', symbol: '¥', type: 'Tax', rate: 10, reduced: 8 },
  { code: 'NL', name: 'Netherlands', symbol: '€', type: 'VAT', rate: 21, reduced: 9 },
  { code: 'CH', name: 'Switzerland', symbol: 'CHF ', type: 'VAT', rate: 8.1, reduced: 2.6 },
  { code: 'ES', name: 'Spain', symbol: '€', type: 'IVA', rate: 21, reduced: 10 },
  { code: 'IT', name: 'Italy', symbol: '€', type: 'IVA', rate: 22, reduced: 10 },
  { code: 'SE', name: 'Sweden', symbol: 'kr', type: 'VAT', rate: 25, reduced: 12 },
  { code: 'NO', name: 'Norway', symbol: 'kr', type: 'VAT', rate: 25, reduced: 15 },
  { code: 'BR', name: 'Brazil', symbol: 'R$', type: 'IVA', rate: 17 },
  { code: 'MX', name: 'Mexico', symbol: '$', type: 'IVA', rate: 16 },
  { code: 'ZA', name: 'South Africa', symbol: 'R', type: 'VAT', rate: 15 },
  { code: 'NZ', name: 'New Zealand', symbol: '$', type: 'GST', rate: 15 },
  { code: 'IE', name: 'Ireland', symbol: '€', type: 'VAT', rate: 23, reduced: 13.5 },
  { code: 'KR', name: 'South Korea', symbol: '₩', type: 'VAT', rate: 10 },
  { code: 'TR', name: 'Turkey', symbol: '₺', type: 'VAT', rate: 20, reduced: 10 },
  { code: 'ID', name: 'Indonesia', symbol: 'Rp ', type: 'VAT', rate: 11 },
];
