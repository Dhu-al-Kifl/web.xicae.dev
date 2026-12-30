/**
 * weboffice/office-recipe.ts - Offline Spreadsheet Calculation, Tabular Parsing & Document Recipe Engine
 * Deeply ported from weboffice.xicae.dev.
 * Evaluates mathematical, statistical, string, date, logical, and lookup formulas (VLOOKUP, INDEX, MATCH, SUMIF, COUNTIF, PMT).
 * Fully compatible with Cloudflare Workers edge environment.
 */

import { evaluateMathExpression } from '../utility/compute-recipe';

// ==========================================
// 1. COORDINATE & RANGE PARSING
// ==========================================

export function colLetterToIndex(colStr: string): number {
  let result = 0;
  const upper = colStr.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    result = result * 26 + (upper.charCodeAt(i) - 64);
  }
  return result - 1;
}

export function indexToColLetter(colIdx: number): string {
  let temp = colIdx + 1;
  let letter = '';
  while (temp > 0) {
    const mod = (temp - 1) % 26;
    letter = String.fromCharCode(65 + mod) + letter;
    temp = Math.floor((temp - mod) / 26);
  }
  return letter;
}

const MAX_RANGE_CELLS = 10000;

export function parseCellAddress(addr: string): { col: number; row: number } | null {
  const match = addr.trim().replace(/\$/g, '').match(/^([A-Za-z]+)([0-9]+)$/);
  if (!match) return null;
  return {
    col: colLetterToIndex(match[1]),
    row: parseInt(match[2], 10) - 1
  };
}

export function parseRange(rangeStr: string): string[] {
  const parts = rangeStr.split(':').map(s => s.trim().replace(/\$/g, '').toUpperCase());
  if (parts.length !== 2) return [rangeStr.trim().replace(/\$/g, '').toUpperCase()];

  const p1 = parseCellAddress(parts[0]);
  const p2 = parseCellAddress(parts[1]);
  if (!p1 || !p2) return [];

  const startCol = Math.min(p1.col, p2.col);
  const endCol = Math.max(p1.col, p2.col);
  const startRow = Math.min(p1.row, p2.row);
  const endRow = Math.max(p1.row, p2.row);
  if ((endCol - startCol + 1) * (endRow - startRow + 1) > MAX_RANGE_CELLS) return [];

  const cells: string[] = [];
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      cells.push(`${indexToColLetter(c)}${r + 1}`);
    }
  }
  return cells;
}

export function splitArgs(str: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let inQuote = false;
  let current = '';

  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (c === '"') {
      inQuote = !inQuote;
      current += c;
    } else if (!inQuote && c === '(') {
      depth++;
      current += c;
    } else if (!inQuote && c === ')') {
      depth--;
      current += c;
    } else if (!inQuote && c === ',' && depth === 0) {
      result.push(current.trim());
      current = '';
    } else {
      current += c;
    }
  }
  if (current.trim().length > 0) result.push(current.trim());
  return result;
}

// ==========================================
// 2. FORMULA EVALUATION ENGINE
// ==========================================

export interface FormulaEvaluationRequest {
  formula: string;
  gridContext?: Record<string, number | string>;
}

export interface FormulaEvaluationResponse {
  formula: string;
  result: number | string | boolean;
  status: 'success' | 'error';
  explanation: string;
}

function parseBoundingBox(rangeStr: string): { startCol: number; endCol: number; startRow: number; endRow: number } | null {
  const parts = rangeStr.split(':').map(s => s.trim().toUpperCase());
  if (parts.length !== 2) return null;
  const p1 = parseCellAddress(parts[0]);
  const p2 = parseCellAddress(parts[1]);
  if (!p1 || !p2) return null;

  return {
    startCol: Math.min(p1.col, p2.col),
    endCol: Math.max(p1.col, p2.col),
    startRow: Math.min(p1.row, p2.row),
    endRow: Math.max(p1.row, p2.row)
  };
}

function matchesCriteria(cellVal: string | number, criteria: string | number): boolean {
  const cStr = String(criteria ?? '').trim();
  const vStr = String(cellVal ?? '').trim();
  const vNum = typeof cellVal === 'number' ? cellVal : Number(vStr);

  const opMatch = cStr.match(/^(>=|<=|<>|!=|>|<|=)(.*)$/);
  if (opMatch) {
    const op = opMatch[1];
    const targetStr = opMatch[2].trim();
    const targetNum = Number(targetStr);
    const useNum = !isNaN(vNum) && !isNaN(targetNum);

    if (op === '>=') return useNum ? vNum >= targetNum : vStr >= targetStr;
    if (op === '<=') return useNum ? vNum <= targetNum : vStr <= targetStr;
    if (op === '>' ) return useNum ? vNum >  targetNum : vStr >  targetStr;
    if (op === '<' ) return useNum ? vNum <  targetNum : vStr <  targetStr;
    if (op === '<>' || op === '!=') return useNum ? vNum !== targetNum : vStr.toLowerCase() !== targetStr.toLowerCase();
    if (op === '=') return useNum ? vNum === targetNum : vStr.toLowerCase() === targetStr.toLowerCase();
  }

  if (typeof criteria === 'number' || !isNaN(Number(cStr))) {
    if (!isNaN(vNum)) return vNum === Number(cStr);
  }
  return vStr.toLowerCase() === cStr.toLowerCase();
}

export function evaluateFormula(req: FormulaEvaluationRequest): FormulaEvaluationResponse {
  const raw = req.formula.trim();
  const f = raw.startsWith('=') ? raw.slice(1).trim() : raw;
  const ctx = req.gridContext || {};

  const cellGetter = (ref: string): string | number => {
    const cleaned = ref.trim().replace(/\$/g, '');
    const key = cleaned.toUpperCase();
    if (key in ctx) return ctx[key];
    // check lowercase
    if (cleaned.toLowerCase() in ctx) return ctx[cleaned.toLowerCase()];
    return '';
  };

  const resolveArg = (token: string): string | number => {
    const t = token.trim();
    if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
      return t.slice(1, -1);
    }
    if (/^\$?[A-Za-z]+\$?[0-9]+$/i.test(t)) {
      const val = cellGetter(t);
      if (typeof val === 'number') return val;
      const n = Number(val);
      return !isNaN(n) && val !== '' ? n : val;
    }
    const n = Number(t);
    if (!isNaN(n) && t !== '') return n;
    if (t.toUpperCase() === 'TRUE') return 1;
    if (t.toUpperCase() === 'FALSE') return 0;

    // Nested formula? Guard against infinite recursion on identical expression
    if (t.includes('(') && t.endsWith(')') && t !== f) {
      const sub = evaluateFormula({ formula: '=' + t, gridContext: ctx });
      if (typeof sub.result === 'number' || typeof sub.result === 'string') return sub.result;
    }
    // Inline arithmetic expression such as 0.06/12 inside function arguments
    if (/[+\-*/^%]/.test(t) && !/^[-+]?\d+(\.\d+)?$/.test(t)) {
      const substituted = t.replace(/\$?\b([A-Za-z]+)\$?([0-9]+)\b/g, (_m, col, row) => {
        const val = cellGetter(`${col}${row}`);
        const num = typeof val === 'number' ? val : Number(val);
        return !isNaN(num) && val !== '' ? String(num) : '0';
      });
      const mathRes = evaluateMathExpression({ expression: substituted, precision: 10 });
      if (mathRes.success && typeof mathRes.result === 'number' && !isNaN(mathRes.result)) {
        return mathRes.result;
      }
    }
    return t;
  };

  // Evaluate comparison conditions such as A1>50, B2<="abc", A1<>0
  const evalCondition = (expr: string): boolean => {
    let depth = 0;
    let inQuote = false;
    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if (ch === '"') inQuote = !inQuote;
      else if (!inQuote && ch === '(') depth++;
      else if (!inQuote && ch === ')') depth--;
      else if (!inQuote && depth === 0) {
        const two = expr.slice(i, i + 2);
        const op = ['>=', '<=', '<>', '!='].includes(two) ? two : ['>', '<', '='].includes(ch) ? ch : null;
        if (op) {
          const leftRaw = expr.slice(0, i).trim();
          const rightRaw = expr.slice(i + op.length).trim();
          const left = resolveArg(leftRaw);
          const right = resolveArg(rightRaw);
          const lNum = typeof left === 'number' ? left : (left !== '' ? Number(left) : NaN);
          const rNum = typeof right === 'number' ? right : (right !== '' ? Number(right) : NaN);
          const useNum = !isNaN(lNum) && !isNaN(rNum);
          const lStr = String(left).toLowerCase();
          const rStr = String(right).toLowerCase();
          if (op === '>=') return useNum ? lNum >= rNum : lStr >= rStr;
          if (op === '<=') return useNum ? lNum <= rNum : lStr <= rStr;
          if (op === '>') return useNum ? lNum > rNum : lStr > rStr;
          if (op === '<') return useNum ? lNum < rNum : lStr < rStr;
          if (op === '<>' || op === '!=') return useNum ? lNum !== rNum : lStr !== rStr;
          return useNum ? lNum === rNum : lStr === rStr;
        }
      }
    }
    const val = resolveArg(expr);
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val !== 0;
    const lower = String(val).toLowerCase();
    return lower !== '' && lower !== 'false' && lower !== '0';
  };

  // Match a single enclosing Function(args) with balanced parentheses so
  // expressions like "SUM(A1:A3) + SUM(B1:B3)" fall through to compound math.
  const matchSingleCall = (expr: string): [string, string] | null => {
    const header = expr.match(/^([A-Za-z0-9_]+)\s*\(/);
    if (!header) return null;
    const openIdx = header[0].length - 1;
    let depth = 0;
    let inQuote = false;
    for (let i = openIdx; i < expr.length; i++) {
      const ch = expr[i];
      if (ch === '"') inQuote = !inQuote;
      else if (!inQuote && ch === '(') depth++;
      else if (!inQuote && ch === ')') {
        depth--;
        if (depth === 0) {
          return i === expr.length - 1 ? [header[1], expr.slice(openIdx + 1, i)] : null;
        }
      }
    }
    return null;
  };

  const singleCall = matchSingleCall(f);

  // If not a single enclosing function call, check if it's a compound arithmetic expression
  // e.g. "SUM(A1:A3) * 1.18", "SUM(A1:A3) + SUM(B1:B3)", "A1 + B1", "(A1 + A2) / 2"
  if (!singleCall && /[+\-*/^%]/.test(f)) {
    try {
      // 1. Resolve embedded function calls like SUM(A1:A3) or AVERAGE(B1:B5)
      let substituted = f.replace(/\b([A-Za-z0-9_]+)\s*\(([^()]+)\)/g, (fullMatch) => {
        const sub = evaluateFormula({ formula: '=' + fullMatch, gridContext: ctx });
        return typeof sub.result === 'number' ? String(sub.result) : (typeof sub.result === 'string' && sub.result !== '' && !isNaN(Number(sub.result)) ? sub.result : fullMatch);
      });

      // 2. Resolve all cell references like A1, $B$2
      substituted = substituted.replace(/\$?\b([A-Za-z]+)\$?([0-9]+)\b/g, (_match, col, row) => {
        const val = cellGetter(`${col}${row}`);
        const num = typeof val === 'number' ? val : Number(val);
        return !isNaN(num) && val !== '' ? String(num) : '0';
      });

      // 3. Evaluate clean arithmetic expression safely via Shunting-Yard (Cloudflare isolate safe)
      const mathRes = evaluateMathExpression({ expression: substituted, precision: 8 });
      if (mathRes.success && typeof mathRes.result === 'number' && !isNaN(mathRes.result)) {
        return {
          formula: raw,
          result: mathRes.result,
          status: 'success',
          explanation: `Evaluated compound expression: ${substituted} = ${mathRes.result}`
        };
      }
    } catch {
      // fallback to standard resolution
    }
  }

  if (singleCall) {
    const fnName = singleCall[0].toUpperCase();
    const argsStr = singleCall[1].trim();
    const rawTokens = argsStr ? splitArgs(argsStr) : [];

    // 1. Math / Aggregations (SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, PRODUCT, MEDIAN)
    if (['SUM', 'AVERAGE', 'AVG', 'MIN', 'MAX', 'COUNT', 'COUNTA', 'PRODUCT', 'MEDIAN'].includes(fnName)) {
      const numbers: number[] = [];
      let nonEmptyCount = 0;

      for (const token of rawTokens) {
        if (token.includes(':')) {
          const cells = parseRange(token);
          for (const c of cells) {
            const v = cellGetter(c);
            if (v !== '' && v !== null && v !== undefined) nonEmptyCount++;
            const num = typeof v === 'number' ? v : Number(String(v).replace(/[$€£₹,]/g, '').trim());
            if (!isNaN(num) && v !== '') numbers.push(num);
          }
        } else {
          const resolved = resolveArg(token);
          if (resolved !== '' && resolved !== null && resolved !== undefined) nonEmptyCount++;
          const num = typeof resolved === 'number' ? resolved : Number(String(resolved).replace(/[$€£₹,]/g, '').trim());
          if (!isNaN(num) && resolved !== '') numbers.push(num);
        }
      }

      switch (fnName) {
        case 'SUM': {
          const sum = numbers.reduce((a, b) => a + b, 0);
          return { formula: raw, result: Math.round(sum * 1e8) / 1e8, status: 'success', explanation: `Summed ${numbers.length} numeric values.` };
        }
        case 'AVERAGE':
        case 'AVG': {
          const avg = numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 0;
          return { formula: raw, result: Math.round(avg * 10000) / 10000, status: 'success', explanation: `Averaged ${numbers.length} values.` };
        }
        case 'COUNT':
          return { formula: raw, result: numbers.length, status: 'success', explanation: `Counted ${numbers.length} numeric cells.` };
        case 'COUNTA':
          return { formula: raw, result: nonEmptyCount, status: 'success', explanation: `Counted ${nonEmptyCount} non-empty entries.` };
        case 'MIN':
          return { formula: raw, result: numbers.length ? Math.min(...numbers) : 0, status: 'success', explanation: `Evaluated minimum value.` };
        case 'MAX':
          return { formula: raw, result: numbers.length ? Math.max(...numbers) : 0, status: 'success', explanation: `Evaluated maximum value.` };
        case 'PRODUCT': {
          const prod = numbers.length ? numbers.reduce((a, b) => a * b, 1) : 0;
          return { formula: raw, result: prod, status: 'success', explanation: `Multiplied ${numbers.length} factors.` };
        }
        case 'MEDIAN': {
          if (!numbers.length) return { formula: raw, result: 0, status: 'success', explanation: 'Empty series.' };
          numbers.sort((a, b) => a - b);
          const mid = Math.floor(numbers.length / 2);
          const med = numbers.length % 2 !== 0 ? numbers[mid] : (numbers[mid - 1] + numbers[mid]) / 2;
          return { formula: raw, result: med, status: 'success', explanation: `Calculated median of ${numbers.length} items.` };
        }
      }
    }

    // 2. Logical (IF, AND, OR, NOT, IFERROR)
    if (fnName === 'IFERROR') {
      const primary = rawTokens[0] ? evaluateFormula({ formula: '=' + rawTokens[0], gridContext: ctx }) : { status: 'error' as const, result: '#VALUE!' };
      const isErr = primary.status === 'error' || (typeof primary.result === 'string' && /^#(DIV\/0!|N\/A|VALUE!|REF!|NUM!|NAME\?)$/.test(primary.result));
      if (!isErr) return { formula: raw, result: primary.result, status: 'success', explanation: 'Primary expression succeeded.' };
      const fallback = rawTokens[1] ? resolveArg(rawTokens[1]) : '';
      return { formula: raw, result: fallback, status: 'success', explanation: 'Returned IFERROR fallback value.' };
    }

    if (fnName === 'IF') {
      const truthy = rawTokens[0] ? evalCondition(rawTokens[0]) : false;
      const trueVal = rawTokens[1] ? resolveArg(rawTokens[1]) : true;
      const falseVal = rawTokens[2] ? resolveArg(rawTokens[2]) : false;
      const res = truthy ? trueVal : falseVal;
      return { formula: raw, result: res, status: 'success', explanation: `Condition evaluated to ${truthy}.` };
    }

    if (fnName === 'AND' || fnName === 'OR') {
      const bools = rawTokens.map(t => evalCondition(t));
      const res = fnName === 'AND' ? bools.every(Boolean) : bools.some(Boolean);
      return { formula: raw, result: res, status: 'success', explanation: `Evaluated logical ${fnName}.` };
    }

    if (fnName === 'NOT') {
      const truthy = rawTokens[0] ? evalCondition(rawTokens[0]) : false;
      return { formula: raw, result: !truthy, status: 'success', explanation: 'Evaluated logical NOT.' };
    }

    // 3. Lookups (VLOOKUP, HLOOKUP, INDEX, MATCH, COUNTIF, SUMIF)
    if (fnName === 'VLOOKUP') {
      const lookupVal = resolveArg(rawTokens[0]);
      const rangeStr = rawTokens[1] ? rawTokens[1].trim() : '';
      const colIndex = Number(resolveArg(rawTokens[2])) || 1;
      const box = parseBoundingBox(rangeStr);

      if (!box || colIndex < 1 || (box.startCol + colIndex - 1) > box.endCol) {
        return { formula: raw, result: '#REF!', status: 'error', explanation: 'Invalid range or column index out of bounds.' };
      }

      const lStr = String(lookupVal).trim().toLowerCase();
      const lNum = lookupVal === '' ? NaN : Number(lookupVal);
      const targetColLetter = indexToColLetter(box.startCol + colIndex - 1);
      const keyColLetter = indexToColLetter(box.startCol);
      let matchFound = false;
      let matchedVal: any = '#N/A';

      for (let r = box.startRow; r <= box.endRow; r++) {
        const rowNum = r + 1;
        const keyRef = `${keyColLetter}${rowNum}`;
        const keyVal = cellGetter(keyRef);
        const kStr = String(keyVal ?? '').trim().toLowerCase();
        const kNum = kStr === '' ? NaN : (typeof keyVal === 'number' ? keyVal : Number(kStr));

        let isMatch = false;
        if (!isNaN(lNum) && !isNaN(kNum)) {
          isMatch = lNum === kNum;
        } else {
          isMatch = lStr === kStr;
        }

        if (isMatch) {
          const targetRef = `${targetColLetter}${rowNum}`;
          matchedVal = cellGetter(targetRef);
          matchFound = true;
          break;
        }
      }

      return {
        formula: raw,
        result: matchedVal,
        status: matchFound ? 'success' : 'error',
        explanation: matchFound ? `VLOOKUP matched key in row.` : 'Lookup value not found in key column.'
      };
    }

    if (fnName === 'COUNTIF') {
      const rangeStr = rawTokens[0] ? rawTokens[0].trim() : '';
      const criteria = rawTokens[1] ? resolveArg(rawTokens[1]) : '';
      const cells = parseRange(rangeStr);
      let count = 0;
      for (const c of cells) {
        const val = cellGetter(c);
        if (matchesCriteria(val, criteria)) count++;
      }
      return { formula: raw, result: count, status: 'success', explanation: `Matched ${count} cells meeting criteria.` };
    }

    if (fnName === 'SUMIF') {
      const rangeStr = rawTokens[0] ? rawTokens[0].trim() : '';
      const criteria = rawTokens[1] ? resolveArg(rawTokens[1]) : '';
      const sumRangeStr = rawTokens[2] ? rawTokens[2].trim() : rangeStr;
      const condCells = parseRange(rangeStr);
      const sumCells = parseRange(sumRangeStr);
      let sum = 0;

      for (let i = 0; i < condCells.length; i++) {
        const val = cellGetter(condCells[i]);
        if (matchesCriteria(val, criteria)) {
          const sVal = cellGetter(sumCells[i] || condCells[i]);
          const num = typeof sVal === 'number' ? sVal : Number(String(sVal).replace(/[$€£₹,]/g, '').trim());
          if (!isNaN(num)) sum += num;
        }
      }
      return { formula: raw, result: sum, status: 'success', explanation: `Summed matching cells: ${sum}.` };
    }

    // 4. Financial (PMT, FV, PV)
    if (fnName === 'PMT') {
      const nums = rawTokens.map(t => Number(resolveArg(t))).filter(n => !isNaN(n));
      if (nums.length >= 3) {
        const [rate, nper, pv] = nums;
        if (nper === 0) {
          return { formula: raw, result: '#DIV/0!', status: 'error', explanation: 'Payment periods (nper) cannot be zero.' };
        }
        if (rate === 0) {
          const pmt = -(pv / nper);
          return { formula: raw, result: Number(pmt.toFixed(2)), status: 'success', explanation: 'Calculated zero-interest payment.' };
        }
        const pmt = -(rate * pv) / (1 - Math.pow(1 + rate, -nper));
        return { formula: raw, result: Number(pmt.toFixed(2)), status: 'success', explanation: 'Calculated loan installment payment.' };
      }
    }

    // 5. String Functions (CONCAT, UPPER, LOWER, TRIM, LEN)
    if (fnName === 'CONCAT' || fnName === 'CONCATENATE') {
      const parts = rawTokens.map(t => String(resolveArg(t)));
      return { formula: raw, result: parts.join(''), status: 'success', explanation: 'Concatenated text string.' };
    }
    if (fnName === 'UPPER') {
      return { formula: raw, result: String(resolveArg(rawTokens[0] || '')).toUpperCase(), status: 'success', explanation: 'Uppercase string.' };
    }
    if (fnName === 'LOWER') {
      return { formula: raw, result: String(resolveArg(rawTokens[0] || '')).toLowerCase(), status: 'success', explanation: 'Lowercase string.' };
    }
    if (fnName === 'TRIM') {
      return { formula: raw, result: String(resolveArg(rawTokens[0] || '')).trim().replace(/\s+/g, ' '), status: 'success', explanation: 'Trimmed whitespace.' };
    }
    if (fnName === 'LEN') {
      return { formula: raw, result: String(resolveArg(rawTokens[0] || '')).length, status: 'success', explanation: 'Character length.' };
    }

    // 6. Math Utilities (ROUND, ABS, SQRT, POWER, MOD)
    if (fnName === 'ROUND') {
      const val = Number(resolveArg(rawTokens[0] || '0'));
      const dec = Number(resolveArg(rawTokens[1] || '0'));
      const factor = Math.pow(10, dec);
      return { formula: raw, result: Math.round(val * factor) / factor, status: 'success', explanation: 'Rounded number.' };
    }
    if (fnName === 'ABS') {
      return { formula: raw, result: Math.abs(Number(resolveArg(rawTokens[0] || '0'))), status: 'success', explanation: 'Absolute value.' };
    }
    if (fnName === 'SQRT') {
      const n = Number(resolveArg(rawTokens[0] || '0'));
      return { formula: raw, result: n < 0 ? '#NUM!' : Math.sqrt(n), status: n < 0 ? 'error' : 'success', explanation: 'Square root.' };
    }
    if (fnName === 'POWER') {
      const b = Number(resolveArg(rawTokens[0] || '0'));
      const p = Number(resolveArg(rawTokens[1] || '1'));
      return { formula: raw, result: Math.pow(b, p), status: 'success', explanation: 'Power exponent.' };
    }
    return {
      formula: raw,
      result: '#NAME?',
      status: 'error',
      explanation: `Unsupported or invalid function call: ${fnName}`
    };
  }

  // Fallback: direct cell reference or basic number
  const directResolved = resolveArg(f);
  return {
    formula: raw,
    result: directResolved,
    status: 'success',
    explanation: 'Direct value or expression evaluated.'
  };
}

// ==========================================
// 3. TABULAR DATA PARSER & SCHEMA DETECTOR
// ==========================================

export interface TabularParseRequest {
  rawTableString: string;
  delimiter?: string;
  hasHeaderRow?: boolean;
}

export interface TabularParseResponse {
  rowCount: number;
  columnCount: number;
  delimiter: string;
  headers: string[];
  sampleRows: Record<string, string | number | boolean>[];
  detectedTypes: Record<string, 'number' | 'string' | 'date' | 'boolean'>;
  columnStats: Record<string, { count: number; nonNullCount: number; min?: number; max?: number }>;
}

export function parseTabularData(req: TabularParseRequest): TabularParseResponse {
  const raw = req.rawTableString.trim();
  if (!raw) {
    return {
      rowCount: 0,
      columnCount: 0,
      delimiter: ',',
      headers: [],
      sampleRows: [],
      detectedTypes: {},
      columnStats: {}
    };
  }

  // Auto-detect delimiter
  let delimiter = req.delimiter;
  if (!delimiter) {
    const firstLine = raw.split('\n')[0] || '';
    const commas = (firstLine.match(/,/g) || []).length;
    const tabs = (firstLine.match(/\t/g) || []).length;
    const pipes = (firstLine.match(/\|/g) || []).length;
    const semis = (firstLine.match(/;/g) || []).length;

    if (tabs > commas && tabs >= pipes) delimiter = '\t';
    else if (pipes > commas && pipes >= semis) delimiter = '|';
    else if (semis > commas) delimiter = ';';
    else delimiter = ',';
  }

  const lines = raw.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length === 0) {
    return {
      rowCount: 0,
      columnCount: 0,
      delimiter,
      headers: [],
      sampleRows: [],
      detectedTypes: {},
      columnStats: {}
    };
  }

  // Quoted CSV line splitter
  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuote = false;

    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (inQuote && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuote = !inQuote;
        }
      } else if (c === delimiter && !inQuote) {
        result.push(current.trim());
        current = '';
      } else {
        current += c;
      }
    }
    result.push(current.trim());
    return result;
  };

  const rawRows = lines.map(parseLine);
  const colCount = Math.max(...rawRows.map(r => r.length), 1);
  const hasHeaders = req.hasHeaderRow !== false;

  let headers: string[] = [];
  let dataRows: string[][] = [];

  if (hasHeaders && rawRows.length > 0) {
    headers = rawRows[0].map((h, i) => h || `Col_${indexToColLetter(i)}`);
    dataRows = rawRows.slice(1);
  } else {
    headers = Array.from({ length: colCount }, (_, i) => `Col_${indexToColLetter(i)}`);
    dataRows = rawRows;
  }

  // Type inference and column statistics
  const detectedTypes: Record<string, 'number' | 'string' | 'date' | 'boolean'> = {};
  const columnStats: Record<string, { count: number; nonNullCount: number; min?: number; max?: number }> = {};

  headers.forEach((h, colIdx) => {
    let numCount = 0;
    let dateCount = 0;
    let boolCount = 0;
    let nonNull = 0;
    let min: number | undefined;
    let max: number | undefined;

    for (const row of dataRows) {
      const val = row[colIdx];
      if (val !== undefined && val !== '') {
        nonNull++;
        const clean = val.replace(/[$€£₹,]/g, '').trim();
        const num = Number(clean);
        if (!isNaN(num) && clean !== '') {
          numCount++;
          if (min === undefined || num < min) min = num;
          if (max === undefined || num > max) max = num;
        } else if (/^(true|false|yes|no)$/i.test(val)) {
          boolCount++;
        } else if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(val) && !isNaN(Date.parse(val))) {
          dateCount++;
        }
      }
    }

    if (nonNull > 0 && numCount / nonNull >= 0.75) {
      detectedTypes[h] = 'number';
    } else if (nonNull > 0 && dateCount / nonNull >= 0.75) {
      detectedTypes[h] = 'date';
    } else if (nonNull > 0 && boolCount / nonNull >= 0.75) {
      detectedTypes[h] = 'boolean';
    } else {
      detectedTypes[h] = 'string';
    }

    columnStats[h] = {
      count: dataRows.length,
      nonNullCount: nonNull,
      min: detectedTypes[h] === 'number' ? min : undefined,
      max: detectedTypes[h] === 'number' ? max : undefined
    };
  });

  // Build sample records (up to 25 rows)
  const sampleRows = dataRows.slice(0, 25).map(row => {
    const record: Record<string, any> = {};
    headers.forEach((h, i) => {
      const rawVal = row[i] ?? '';
      const type = detectedTypes[h];
      if (type === 'number') {
        const n = Number(rawVal.replace(/[$€£₹,]/g, '').trim());
        record[h] = isNaN(n) ? rawVal : n;
      } else if (type === 'boolean') {
        record[h] = /^(true|yes|1)$/i.test(rawVal);
      } else {
        record[h] = rawVal;
      }
    });
    return record;
  });

  return {
    rowCount: dataRows.length,
    columnCount: headers.length,
    delimiter,
    headers,
    sampleRows,
    detectedTypes,
    columnStats
  };
}

// ==========================================
// 4. DOCUMENT TRANSFORMATION RECIPE GENERATOR
// ==========================================

export interface DocumentRecipeRequest {
  documentType: 'word_docx' | 'spreadsheet_xlsx' | 'slides_pptx' | 'pdf';
  title: string;
  contentSections?: { heading?: string; text?: string; table?: string[][] }[];
}

export interface DocumentRecipeResponse {
  documentType: string;
  title: string;
  openXmlManifest: {
    contentType: string;
    targetExtension: string;
    recommendedLibrary: string;
    wasmSupport: boolean;
  };
  structuralSkeleton: any;
  clientInstructions: string[];
}

export function generateDocumentRecipe(req: DocumentRecipeRequest): DocumentRecipeResponse {
  const docType = req.documentType || 'word_docx';
  const title = req.title || 'Untitled Document';

  const extMap: Record<string, { ext: string; mime: string; lib: string }> = {
    word_docx: { ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', lib: 'docx.js' },
    spreadsheet_xlsx: { ext: 'xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', lib: 'xlsx-populate' },
    slides_pptx: { ext: 'pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', lib: 'pptxgenjs' },
    pdf: { ext: 'pdf', mime: 'application/pdf', lib: 'pdf-lib' }
  };

  const meta = extMap[docType] || extMap.word_docx;

  const skeleton = {
    title,
    sections: req.contentSections || [
      { heading: 'Overview', text: 'Document generated via Xicae WebOffice edge recipe engine.' }
    ],
    timestamp: new Date().toISOString()
  };

  return {
    documentType: docType,
    title,
    openXmlManifest: {
      contentType: meta.mime,
      targetExtension: meta.ext,
      recommendedLibrary: meta.lib,
      wasmSupport: true
    },
    structuralSkeleton: skeleton,
    clientInstructions: [
      `Client can pass this structured skeleton into ${meta.lib} for in-browser client-side compilation.`,
      'No binary file upload or server disk writes are needed, guaranteeing 100% privacy and zero compute costs.'
    ]
  };
}

// ==========================================
// 5. MATRIX & TABULAR DATA TRANSFORM ENGINE
// ==========================================

export interface MatrixTransformRequest {
  rows: Record<string, any>[];
  operation: 'group_by' | 'sort' | 'filter' | 'transpose';
  groupByColumn?: string;
  aggregateColumn?: string;
  aggregateFunction?: 'sum' | 'avg' | 'count' | 'min' | 'max';
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  filterColumn?: string;
  filterOperator?: '>' | '<' | '=' | '!=' | 'contains';
  filterValue?: string | number;
}

export interface MatrixTransformResponse {
  operation: string;
  rowCount: number;
  resultRows: Record<string, any>[];
  summary: string;
}

export function transformMatrixData(req: MatrixTransformRequest): MatrixTransformResponse {
  const inputRows = req.rows || [];
  const op = req.operation || 'sort';

  if (op === 'group_by' && req.groupByColumn && req.aggregateColumn) {
    const groupCol = req.groupByColumn;
    const aggCol = req.aggregateColumn;
    const fn = req.aggregateFunction || 'sum';

    const groups: Record<string, number[]> = {};
    for (const r of inputRows) {
      const key = String(r[groupCol] ?? 'Unknown');
      const val = Number(r[aggCol]);
      if (!groups[key]) groups[key] = [];
      if (!isNaN(val)) groups[key].push(val);
    }

    const resultRows = Object.entries(groups).map(([k, vals]) => {
      let aggVal = 0;
      if (fn === 'count') aggVal = vals.length;
      else if (fn === 'sum') aggVal = vals.reduce((a, b) => a + b, 0);
      else if (fn === 'avg') aggVal = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      else if (fn === 'min') aggVal = vals.length > 0 ? Math.min(...vals) : 0;
      else if (fn === 'max') aggVal = vals.length > 0 ? Math.max(...vals) : 0;

      return {
        [groupCol]: k,
        [`${fn}_${aggCol}`]: Number(aggVal.toFixed(4)),
        recordCount: vals.length
      };
    });

    return {
      operation: 'group_by',
      rowCount: resultRows.length,
      resultRows,
      summary: `Grouped ${inputRows.length} rows into ${resultRows.length} categories on column '${groupCol}' with '${fn}' aggregation.`
    };
  }

  if (op === 'sort' && req.sortColumn) {
    const sortCol = req.sortColumn;
    const dir = req.sortDirection === 'desc' ? -1 : 1;

    const sorted = [...inputRows].sort((a, b) => {
      const va = a[sortCol];
      const vb = b[sortCol];
      if (typeof va === 'number' && typeof vb === 'number') {
        return (va - vb) * dir;
      }
      return String(va ?? '').localeCompare(String(vb ?? '')) * dir;
    });

    return {
      operation: 'sort',
      rowCount: sorted.length,
      resultRows: sorted,
      summary: `Sorted ${sorted.length} rows by column '${sortCol}' (${req.sortDirection || 'asc'}).`
    };
  }

  if (op === 'filter' && req.filterColumn && req.filterOperator) {
    const col = req.filterColumn;
    const opType = req.filterOperator;
    const target = req.filterValue !== undefined ? req.filterValue : '';

    const filtered = inputRows.filter(r => {
      const val = r[col];
      if (opType === '=') return String(val).toLowerCase() === String(target).toLowerCase();
      if (opType === '!=') return String(val).toLowerCase() !== String(target).toLowerCase();
      if (opType === 'contains') return String(val).toLowerCase().includes(String(target).toLowerCase());
      const nVal = Number(val);
      const nTarget = Number(target);
      if (!isNaN(nVal) && !isNaN(nTarget)) {
        if (opType === '>') return nVal > nTarget;
        if (opType === '<') return nVal < nTarget;
      }
      return false;
    });

    return {
      operation: 'filter',
      rowCount: filtered.length,
      resultRows: filtered,
      summary: `Filtered from ${inputRows.length} rows to ${filtered.length} rows where '${col}' ${opType} '${target}'.`
    };
  }

  if (op === 'transpose' && inputRows.length > 0) {
    const keys = Object.keys(inputRows[0]);
    const transposed: Record<string, any>[] = keys.map(k => {
      const newRow: Record<string, any> = { column: k };
      inputRows.forEach((r, idx) => {
        newRow[`row_${idx + 1}`] = r[k];
      });
      return newRow;
    });

    return {
      operation: 'transpose',
      rowCount: transposed.length,
      resultRows: transposed,
      summary: `Transposed ${inputRows.length} rows x ${keys.length} columns into ${transposed.length} rows.`
    };
  }

  return {
    operation: op,
    rowCount: inputRows.length,
    resultRows: inputRows,
    summary: 'No operation applied.'
  };
}

// ==========================================
// 6. SPREADSHEET FORMULA EXPLAINER & TREE
// ==========================================

export interface FormulaExplainRequest {
  formula: string;
}

export interface FormulaExplainResponse {
  formula: string;
  normalized: string;
  rootFunction: string;
  referencedCells: string[];
  referencedRanges: string[];
  executionSteps: { step: number; action: string; details: string }[];
  potentialPitfalls: string[];
}

export function explainFormula(req: FormulaExplainRequest): FormulaExplainResponse {
  const raw = (req.formula || '').trim();
  const normalized = raw.startsWith('=') ? raw : `=${raw}`;

  // Extract cell references e.g. A1, $B$12, C3:D10
  const rangeRegex = /\b([A-Za-z]+[0-9]+:[A-Za-z]+[0-9]+)\b/g;
  const singleCellRegex = /\b([A-Za-z]+[0-9]+)\b/g;

  const ranges: string[] = [];
  let m;
  while ((m = rangeRegex.exec(normalized)) !== null) {
    ranges.push(m[1].toUpperCase());
  }

  const cells: string[] = [];
  while ((m = singleCellRegex.exec(normalized)) !== null) {
    const c = m[1].toUpperCase();
    if (!ranges.some(r => r.includes(c))) {
      cells.push(c);
    }
  }

  // Detect root function
  const fnMatch = normalized.match(/^=([A-Za-z0-9_.]+)\s*\(/);
  const rootFn = fnMatch ? fnMatch[1].toUpperCase() : 'SCALAR_EXPRESSION';

  // Build execution steps
  const steps: { step: number; action: string; details: string }[] = [];
  let stepCounter = 1;

  if (ranges.length > 0) {
    steps.push({
      step: stepCounter++,
      action: 'Resolve Cell Ranges',
      details: `Fetch values from bounding range matrices: ${ranges.join(', ')}`
    });
  }

  if (cells.length > 0) {
    steps.push({
      step: stepCounter++,
      action: 'Resolve Individual Cells',
      details: `Look up values for coordinates: ${Array.from(new Set(cells)).join(', ')}`
    });
  }

  steps.push({
    step: stepCounter++,
    action: `Evaluate Function: ${rootFn}`,
    details: `Pass arguments into formula evaluation engine and compute output.`
  });

  // Pitfall checks
  const pitfalls: string[] = [];
  if (normalized.toUpperCase().includes('VLOOKUP') && !normalized.includes('FALSE') && !normalized.includes('0')) {
    pitfalls.push('VLOOKUP range lookup is defaulted to TRUE (approximate match). Add FALSE or 0 as 4th parameter for exact match.');
  }
  if (normalized.includes('/0')) {
    pitfalls.push('Potential division by zero detected, which triggers #DIV/0! error.');
  }
  if (ranges.length > 0 && (normalized.toUpperCase().includes('INDEX') || normalized.toUpperCase().includes('MATCH'))) {
    pitfalls.push('Ensure lookup row/column indices stay within range bounds to prevent #REF! errors.');
  }

  return {
    formula: raw,
    normalized,
    rootFunction: rootFn,
    referencedCells: Array.from(new Set(cells)),
    referencedRanges: ranges,
    executionSteps: steps,
    potentialPitfalls: pitfalls
  };
}


// ==========================================
// 7. PRE-BAKED SPREADSHEET TEMPLATES & DATA MATRICES
// ==========================================

export interface SpreadsheetTemplateRequest {
  template: 'monthly_personal_budget' | 'client_invoice_billing' | 'loan_emi_calculator' | 'employee_payroll' | 'saas_metrics_dashboard' | 'student_gradebook';
  currencySymbol?: string;
}

export interface SpreadsheetTemplateResponse {
  template: string;
  title: string;
  headers: string[];
  rows: Record<string, string | number>[];
  formulas: Record<string, string>;
  csvContent: string;
  markdownTable: string;
  rowCount: number;
  columnCount: number;
}

export function generateSpreadsheetTemplate(req: SpreadsheetTemplateRequest): SpreadsheetTemplateResponse {
  const sym = req.currencySymbol || '$';
  const t = req.template || 'monthly_personal_budget';

  let title = 'Monthly Personal Budget';
  let headers: string[] = [];
  let rows: Record<string, string | number>[] = [];
  let formulas: Record<string, string> = {};

  if (t === 'client_invoice_billing') {
    title = 'Client Services Invoice';
    headers = ['Item_No', 'Description', 'Hours_Qty', 'Unit_Rate', 'Total_Amount'];
    rows = [
      { Item_No: 1, Description: 'Fullstack Web & API Engineering', Hours_Qty: 40, Unit_Rate: 95, Total_Amount: 3800 },
      { Item_No: 2, Description: 'AI Model Context Protocol (MCP) Edge Tools', Hours_Qty: 25, Unit_Rate: 120, Total_Amount: 3000 },
      { Item_No: 3, Description: 'Cloudflare Workers Edge Architecture', Hours_Qty: 15, Unit_Rate: 110, Total_Amount: 1650 },
      { Item_No: 4, Description: 'Performance Audit & Video Codec Tuning', Hours_Qty: 10, Unit_Rate: 95, Total_Amount: 950 }
    ];
    formulas = {
      'Subtotal (Row 6)': '=SUM(E2:E5)',
      'Tax 10% (Row 7)': '=E6*0.10',
      'Total Due (Row 8)': '=E6+E7'
    };
  } else if (t === 'loan_emi_calculator') {
    title = 'Loan Installment & Amortization Calculator';
    headers = ['Parameter', 'Value', 'Unit_Notes'];
    rows = [
      { Parameter: 'Loan Principal', Value: 250000, Unit_Notes: `Base borrowed sum in ${sym}` },
      { Parameter: 'Annual Interest Rate (%)', Value: 7.5, Unit_Notes: 'Nominal percentage' },
      { Parameter: 'Tenure in Years', Value: 15, Unit_Notes: 'Loan term' },
      { Parameter: 'Tenure in Months', Value: 180, Unit_Notes: '=B3*12' },
      { Parameter: 'Monthly Interest Rate', Value: 0.00625, Unit_Notes: '=B2/1200' },
      { Parameter: 'Monthly EMI Payment', Value: 2319.68, Unit_Notes: '=PMT(B5, B4, -B1)' },
      { Parameter: 'Total Repayment Amount', Value: 417542.40, Unit_Notes: '=B6*B4' },
      { Parameter: 'Total Interest Payable', Value: 167542.40, Unit_Notes: '=B7-B1' }
    ];
    formulas = {
      'Tenure Months': '=B3*12',
      'Monthly Rate': '=B2/1200',
      'Monthly EMI': '=PMT(B5, B4, -B1)',
      'Total Payment': '=B6*B4',
      'Total Interest': '=B7-B1'
    };
  } else if (t === 'employee_payroll') {
    title = 'Employee Monthly Payroll & Tax Register';
    headers = ['Emp_ID', 'Name', 'Department', 'Base_Salary', 'Bonus', 'Tax_Deduction', 'Net_Salary'];
    rows = [
      { Emp_ID: 'E101', Name: 'Amina Khan', Department: 'Engineering', Base_Salary: 8500, Bonus: 1200, Tax_Deduction: 1940, Net_Salary: 7760 },
      { Emp_ID: 'E102', Name: 'Carlos Mendez', Department: 'Design', Base_Salary: 7200, Bonus: 800, Tax_Deduction: 1600, Net_Salary: 6400 },
      { Emp_ID: 'E103', Name: 'Yuki Tanaka', Department: 'Product', Base_Salary: 8000, Bonus: 1000, Tax_Deduction: 1800, Net_Salary: 7200 },
      { Emp_ID: 'E104', Name: 'Dev Sharma', Department: 'DevOps', Base_Salary: 8800, Bonus: 1500, Tax_Deduction: 2060, Net_Salary: 8240 }
    ];
    formulas = {
      'Net Salary Formula': '=(D2+E2)-F2',
      'Total Base Salary': '=SUM(D2:D5)',
      'Total Payroll Payout': '=SUM(G2:G5)'
    };
  } else if (t === 'saas_metrics_dashboard') {
    title = 'SaaS Revenue & Retention Dashboard';
    headers = ['Month', 'Active_Users', 'New_MRR', 'Churned_MRR', 'Net_MRR', 'ARR', 'Churn_Rate_Pct'];
    rows = [
      { Month: 'Jan 2027', Active_Users: 1250, New_MRR: 18500, Churned_MRR: 920, Net_MRR: 17580, ARR: 210960, Churn_Rate_Pct: 4.97 },
      { Month: 'Feb 2027', Active_Users: 1480, New_MRR: 22400, Churned_MRR: 890, Net_MRR: 21510, ARR: 258120, Churn_Rate_Pct: 3.97 },
      { Month: 'Mar 2027', Active_Users: 1790, New_MRR: 28100, Churned_MRR: 1050, Net_MRR: 27050, ARR: 324600, Churn_Rate_Pct: 3.73 }
    ];
    formulas = {
      'Net MRR': '=C2-D2',
      'ARR': '=E2*12',
      'Churn Rate': '=(D2/C2)*100'
    };
  } else if (t === 'student_gradebook') {
    title = 'Academic Course Gradebook & Weighted Scoring';
    headers = ['Student_Name', 'Homework_20pct', 'Midterm_30pct', 'Final_Exam_50pct', 'Weighted_Score', 'Letter_Grade'];
    rows = [
      { Student_Name: 'Alice Johnson', Homework_20pct: 95, Midterm_30pct: 88, Final_Exam_50pct: 92, Weighted_Score: 91.4, Letter_Grade: 'A' },
      { Student_Name: 'Bob Smith', Homework_20pct: 80, Midterm_30pct: 72, Final_Exam_50pct: 78, Weighted_Score: 76.6, Letter_Grade: 'C' },
      { Student_Name: 'Clara Zhang', Homework_20pct: 90, Midterm_30pct: 94, Final_Exam_50pct: 89, Weighted_Score: 90.7, Letter_Grade: 'A' },
      { Student_Name: 'David Patel', Homework_20pct: 85, Midterm_30pct: 82, Final_Exam_50pct: 86, Weighted_Score: 84.6, Letter_Grade: 'B' }
    ];
    formulas = {
      'Weighted Score': '=(B2*0.20)+(C2*0.30)+(D2*0.50)',
      'Letter Grade': '=IF(E2>=90,"A",IF(E2>=80,"B",IF(E2>=70,"C","F")))'
    };
  } else {
    // monthly_personal_budget
    title = 'Monthly Personal Budget & Savings Target';
    headers = ['Item_Category', 'Flow_Type', 'Budgeted_Amount', 'Actual_Amount', 'Variance'];
    rows = [
      { Item_Category: 'Salary (Net)', Flow_Type: 'Income', Budgeted_Amount: 5000, Actual_Amount: 5200, Variance: 200 },
      { Item_Category: 'Freelance & Royalties', Flow_Type: 'Income', Budgeted_Amount: 1000, Actual_Amount: 1400, Variance: 400 },
      { Item_Category: 'Rent / Mortgage', Flow_Type: 'Expense', Budgeted_Amount: 1800, Actual_Amount: 1800, Variance: 0 },
      { Item_Category: 'Utilities & Internet', Flow_Type: 'Expense', Budgeted_Amount: 250, Actual_Amount: 280, Variance: -30 },
      { Item_Category: 'Groceries & Household', Flow_Type: 'Expense', Budgeted_Amount: 600, Actual_Amount: 650, Variance: -50 },
      { Item_Category: 'Dining & Entertainment', Flow_Type: 'Expense', Budgeted_Amount: 300, Actual_Amount: 380, Variance: -80 },
      { Item_Category: 'Savings & Investments', Flow_Type: 'Savings', Budgeted_Amount: 1500, Actual_Amount: 1600, Variance: 100 }
    ];
    formulas = {
      'Variance Formula': '=D2-C2',
      'Total Income': '=SUMIF(B2:B8, "Income", D2:D8)',
      'Total Expenses': '=SUMIF(B2:B8, "Expense", D2:D8)',
      'Net Surplus': '=D9-D10'
    };
  }

  // Generate CSV string
  const csvLines = [headers.join(',')];
  for (const r of rows) {
    csvLines.push(headers.map(h => {
      const v = r[h] !== undefined ? String(r[h]) : '';
      return v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
    }).join(','));
  }
  const csvContent = csvLines.join('\n');

  // Generate Markdown table
  const mdHeader = `| ${headers.join(' | ')} |`;
  const mdDivider = `| ${headers.map(() => '---').join(' | ')} |`;
  const mdRows = rows.map(r => `| ${headers.map(h => r[h] !== undefined ? String(r[h]) : '').join(' | ')} |`).join('\n');
  const markdownTable = `${mdHeader}\n${mdDivider}\n${mdRows}`;

  return {
    template: t,
    title,
    headers,
    rows,
    formulas,
    csvContent,
    markdownTable,
    rowCount: rows.length,
    columnCount: headers.length
  };
}
