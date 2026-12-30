/**
 * utility/compute-recipe.ts - Deterministic Mathematical, Unit, Data & Text Engine
 * Safe mathematical evaluator, multi-category unit conversions, table transformations,
 * unified diff generator, regex analysis, and cryptographic utilities.
 * Pure Web Standards / Cloudflare Workers V8 compatible.
 */

// ==========================================
// 1. SAFE MATHEMATICAL EVALUATION ENGINE
// ==========================================

export interface MathExpressionRequest {
  expression: string;
  variables?: Record<string, number>;
  precision?: number;
}

export interface MathExpressionResponse {
  expression: string;
  result: number;
  steps?: string[];
  type: 'scalar' | 'statistical';
  precision: number;
  success: boolean;
  error?: string;
}

export function evaluateMathExpression(req: MathExpressionRequest): MathExpressionResponse {
  const precision = req.precision !== undefined ? req.precision : 6;
  const raw = (req.expression || '').trim();
  const vars = req.variables || {};

  try {
    // 1. Check for statistical functions: mean([1, 2, 3]), median([1, 2, 3]), stddev([1, 2, 3]), sum([1, 2, 3])
    const statsMatch = raw.match(/^(mean|median|mode|stddev|variance|sum|min|max|range)\s*\(\s*\[([^\]]+)\]\s*\)$/i);
    if (statsMatch) {
      const fn = statsMatch[1].toLowerCase();
      const numbers = statsMatch[2].split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
      if (numbers.length === 0) {
        throw new Error('Empty numeric array for statistical function');
      }

      let res = 0;
      if (fn === 'sum') res = numbers.reduce((a, b) => a + b, 0);
      else if (fn === 'mean') res = numbers.reduce((a, b) => a + b, 0) / numbers.length;
      else if (fn === 'min') res = Math.min(...numbers);
      else if (fn === 'max') res = Math.max(...numbers);
      else if (fn === 'range') res = Math.max(...numbers) - Math.min(...numbers);
      else if (fn === 'median') {
        const sorted = [...numbers].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        res = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      } else if (fn === 'variance' || fn === 'stddev') {
        const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
        const v = numbers.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / numbers.length;
        res = fn === 'variance' ? v : Math.sqrt(v);
      }

      return {
        expression: raw,
        result: Number(res.toFixed(precision)),
        type: 'statistical',
        precision,
        success: true
      };
    }

    // 2. Safe Mathematical Expression Parser
    // Tokenize and evaluate expressions like: "sin(45 deg) * 12 + sqrt(144) ^ 2"
    let expr = raw;

    // Replace variables
    for (const [k, v] of Object.entries(vars)) {
      const re = new RegExp(`\\b${k}\\b`, 'g');
      expr = expr.replace(re, `(${v})`);
    }

    // Replace constants
    expr = expr.replace(/\bpi\b/gi, Math.PI.toString());
    expr = expr.replace(/\be\b/gi, Math.E.toString());

    // Replace deg trigonometry: sin(45 deg) -> sin(45 * pi / 180)
    expr = expr.replace(/(\d+(?:\.\d+)?)\s*deg/gi, '($1 * 3.141592653589793 / 180)');

    // Tokenizer & Shunting-Yard Evaluator
    const tokens = tokenizeMath(expr);
    const result = evaluateTokens(tokens);

    return {
      expression: raw,
      result: Number(result.toFixed(precision)),
      type: 'scalar',
      precision,
      success: true
    };
  } catch (err: any) {
    return {
      expression: raw,
      result: 0,
      type: 'scalar',
      precision,
      success: false,
      error: err.message || 'Math evaluation error'
    };
  }
}

function tokenizeMath(str: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < str.length) {
    const ch = str[i];
    if (/\s/.test(ch)) { i++; continue; }

    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < str.length && /[0-9.]/.test(str[i])) {
        num += str[i++];
      }
      tokens.push(num);
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < str.length && /[a-zA-Z0-9_]/.test(str[i])) {
        id += str[i++];
      }
      tokens.push(id.toLowerCase());
      continue;
    }

    if ('+-*/%^(),'.includes(ch)) {
      tokens.push(ch);
      i++;
      continue;
    }

    throw new Error(`Unexpected character in math expression: '${ch}'`);
  }
  return tokens;
}

function evaluateTokens(tokens: string[]): number {
  // Precedence and associativity
  const prec: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3 };
  const rightAssoc = { '^': true };
  const fn1: Record<string, (x: number) => number> = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    asin: Math.asin, acos: Math.acos, atan: Math.atan,
    sqrt: Math.sqrt, cbrt: Math.cbrt,
    log: Math.log10, ln: Math.log, log2: Math.log2,
    exp: Math.exp, abs: Math.abs, ceil: Math.ceil, floor: Math.floor, round: Math.round
  };

  const output: (number | string)[] = [];
  const ops: string[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];

    if (!isNaN(Number(t))) {
      output.push(Number(t));
    } else if (fn1[t]) {
      ops.push(t);
    } else if (t === ',') {
      while (ops.length && ops[ops.length - 1] !== '(') {
        output.push(ops.pop()!);
      }
    } else if (prec[t]) {
      // Unary minus handling
      if (t === '-' && (i === 0 || tokens[i - 1] === '(' || prec[tokens[i - 1]])) {
        output.push(0);
      }
      while (ops.length) {
        const top = ops[ops.length - 1];
        if (prec[top] && ((!rightAssoc[t as keyof typeof rightAssoc] && prec[top] >= prec[t]) || (rightAssoc[t as keyof typeof rightAssoc] && prec[top] > prec[t]))) {
          output.push(ops.pop()!);
        } else {
          break;
        }
      }
      ops.push(t);
    } else if (t === '(') {
      ops.push(t);
    } else if (t === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') {
        output.push(ops.pop()!);
      }
      if (!ops.length) throw new Error('Mismatched parentheses');
      ops.pop(); // discard '('
      if (ops.length && fn1[ops[ops.length - 1]]) {
        output.push(ops.pop()!);
      }
    }
  }

  while (ops.length) {
    const op = ops.pop()!;
    if (op === '(' || op === ')') throw new Error('Mismatched parentheses');
    output.push(op);
  }

  // Evaluate Reverse Polish Notation (RPN) stack
  const stack: number[] = [];
  for (const item of output) {
    if (typeof item === 'number') {
      stack.push(item);
    } else if (fn1[item]) {
      if (stack.length < 1) throw new Error(`Insufficient arguments for function ${item}`);
      const a = stack.pop()!;
      stack.push(fn1[item](a));
    } else if (prec[item]) {
      if (stack.length < 2) throw new Error(`Insufficient operands for operator ${item}`);
      const b = stack.pop()!;
      const a = stack.pop()!;
      switch (item) {
        case '+': stack.push(a + b); break;
        case '-': stack.push(a - b); break;
        case '*': stack.push(a * b); break;
        case '/':
          if (b === 0) throw new Error('Division by zero');
          stack.push(a / b);
          break;
        case '%': stack.push(a % b); break;
        case '^': stack.push(Math.pow(a, b)); break;
      }
    }
  }

  if (stack.length !== 1) throw new Error('Invalid expression');
  return stack[0];
}

// ==========================================
// 2. MULTI-CATEGORY UNIT CONVERTER
// ==========================================

export interface UnitConvertRequest {
  value: number;
  fromUnit: string;
  toUnit: string;
  category?: 'storage' | 'time' | 'length' | 'mass' | 'temperature' | 'css';
  rootBasePx?: number;            // For CSS rem/em conversions (default: 16)
}

export interface UnitConvertResponse {
  originalValue: number;
  fromUnit: string;
  convertedValue: number;
  toUnit: string;
  category: string;
  formatted: string;
}

export function convertUnits(req: UnitConvertRequest): UnitConvertResponse {
  const from = req.fromUnit.toLowerCase().trim();
  const to = req.toUnit.toLowerCase().trim();
  const val = req.value;

  // Temperature
  if (['c', 'celsius', 'f', 'fahrenheit', 'k', 'kelvin'].includes(from)) {
    let kelvin = 0;
    if (from === 'c' || from === 'celsius') kelvin = val + 273.15;
    else if (from === 'f' || from === 'fahrenheit') kelvin = (val - 32) * (5 / 9) + 273.15;
    else kelvin = val;

    let target = 0;
    if (to === 'c' || to === 'celsius') target = kelvin - 273.15;
    else if (to === 'f' || to === 'fahrenheit') target = (kelvin - 273.15) * (9 / 5) + 32;
    else target = kelvin;

    return {
      originalValue: val,
      fromUnit: req.fromUnit,
      convertedValue: Number(target.toFixed(4)),
      toUnit: req.toUnit,
      category: 'temperature',
      formatted: `${target.toFixed(2)} ${req.toUnit}`
    };
  }

  // CSS Web Units
  const basePx = req.rootBasePx || 16;
  const cssFactors: Record<string, number> = {
    px: 1,
    rem: basePx,
    em: basePx,
    pt: 1.333333,
    in: 96,
    cm: 37.795275,
    mm: 3.779528
  };
  if (cssFactors[from] && cssFactors[to]) {
    const inPx = val * cssFactors[from];
    const out = inPx / cssFactors[to];
    return {
      originalValue: val,
      fromUnit: req.fromUnit,
      convertedValue: Number(out.toFixed(4)),
      toUnit: req.toUnit,
      category: 'css',
      formatted: `${out.toFixed(4)} ${req.toUnit}`
    };
  }

  // Digital Storage (Bytes)
  const storageFactors: Record<string, number> = {
    b: 1, byte: 1, bytes: 1,
    kb: 1e3, mb: 1e6, gb: 1e9, tb: 1e12, pb: 1e15,
    kib: 1024, mib: 1024 ** 2, gib: 1024 ** 3, tib: 1024 ** 4, pib: 1024 ** 5
  };
  if (storageFactors[from] && storageFactors[to]) {
    const bytes = val * storageFactors[from];
    const out = bytes / storageFactors[to];
    return {
      originalValue: val,
      fromUnit: req.fromUnit,
      convertedValue: Number(out.toFixed(6)),
      toUnit: req.toUnit,
      category: 'storage',
      formatted: `${out.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${req.toUnit}`
    };
  }

  // Time / Duration (Seconds)
  const timeFactors: Record<string, number> = {
    ns: 1e-9, us: 1e-6, ms: 1e-3, s: 1, sec: 1, second: 1, seconds: 1,
    min: 60, minute: 60, minutes: 60,
    h: 3600, hr: 3600, hour: 3600, hours: 3600,
    day: 86400, days: 86400, week: 604800, weeks: 604800,
    yr: 31536000, year: 31536000, years: 31536000
  };
  if (timeFactors[from] && timeFactors[to]) {
    const secs = val * timeFactors[from];
    const out = secs / timeFactors[to];
    return {
      originalValue: val,
      fromUnit: req.fromUnit,
      convertedValue: Number(out.toFixed(6)),
      toUnit: req.toUnit,
      category: 'time',
      formatted: `${out.toFixed(4)} ${req.toUnit}`
    };
  }

  // Length / Distance (Meters)
  const lengthFactors: Record<string, number> = {
    mm: 0.001, cm: 0.01, m: 1, meter: 1, meters: 1, km: 1000, kilometer: 1000,
    inch: 0.0254, in: 0.0254, foot: 0.3048, ft: 0.3048, feet: 0.3048,
    yard: 0.9144, yd: 0.9144, mile: 1609.344, mi: 1609.344
  };
  if (lengthFactors[from] && lengthFactors[to]) {
    const meters = val * lengthFactors[from];
    const out = meters / lengthFactors[to];
    return {
      originalValue: val,
      fromUnit: req.fromUnit,
      convertedValue: Number(out.toFixed(6)),
      toUnit: req.toUnit,
      category: 'length',
      formatted: `${out.toFixed(4)} ${req.toUnit}`
    };
  }

  // Mass / Weight (Kilograms)
  const massFactors: Record<string, number> = {
    mg: 1e-6, g: 0.001, gram: 0.001, kg: 1, kilogram: 1, ton: 1000,
    oz: 0.0283495, ounce: 0.0283495, lb: 0.453592, pound: 0.453592
  };
  if (massFactors[from] && massFactors[to]) {
    const kg = val * massFactors[from];
    const out = kg / massFactors[to];
    return {
      originalValue: val,
      fromUnit: req.fromUnit,
      convertedValue: Number(out.toFixed(6)),
      toUnit: req.toUnit,
      category: 'mass',
      formatted: `${out.toFixed(4)} ${req.toUnit}`
    };
  }

  throw new Error(`Incompatible or unsupported unit conversion: '${from}' to '${to}'`);
}

// ==========================================
// 3. TABLE FORMAT CONVERTER
// ==========================================

export interface TableConvertRequest {
  data: string;                   // Markdown table, CSV, TSV, or JSON string
  sourceFormat?: 'auto' | 'markdown' | 'csv' | 'tsv' | 'json';
  targetFormat: 'markdown' | 'csv' | 'tsv' | 'json' | 'html';
}

export interface TableConvertResponse {
  result: string;
  sourceFormat: string;
  targetFormat: string;
  rowCount: number;
  columnCount: number;
  headers: string[];
}

export function convertTableFormat(req: TableConvertRequest): TableConvertResponse {
  const raw = (req.data || '').trim();
  let headers: string[] = [];
  let rows: string[][] = [];
  let src = req.sourceFormat || 'auto';

  // Auto-detect format
  if (src === 'auto') {
    if (raw.startsWith('[') || raw.startsWith('{')) src = 'json';
    else if (raw.includes('|') && raw.includes('\n')) src = 'markdown';
    else if (raw.includes('\t')) src = 'tsv';
    else src = 'csv';
  }

  // Parse input
  if (src === 'json') {
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    if (arr.length > 0 && typeof arr[0] === 'object') {
      headers = Object.keys(arr[0]);
      rows = arr.map(obj => headers.map(h => String(obj[h] !== undefined ? obj[h] : '')));
    }
  } else if (src === 'markdown') {
    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const dataLines = lines.filter(l => !l.replace(/[|\s-:]/g, '').length === false);
    if (lines.length > 0) {
      headers = lines[0].split('|').map(s => s.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      // Skip delimiter row (line 1 if line 1 has dashes)
      const contentLines = lines.slice(lines[1] && lines[1].includes('---') ? 2 : 1);
      rows = contentLines.map(l => l.split('|').map(s => s.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1));
    }
  } else {
    // CSV / TSV
    const delim = src === 'tsv' ? '\t' : ',';
    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length > 0) {
      headers = lines[0].split(delim).map(s => s.replace(/^["']|["']$/g, '').trim());
      rows = lines.slice(1).map(l => l.split(delim).map(s => s.replace(/^["']|["']$/g, '').trim()));
    }
  }

  // Generate target format
  let outStr = '';
  const tgt = req.targetFormat;

  if (tgt === 'json') {
    const objArr = rows.map(r => {
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => { obj[h] = r[i] !== undefined ? r[i] : ''; });
      return obj;
    });
    outStr = JSON.stringify(objArr, null, 2);
  } else if (tgt === 'csv' || tgt === 'tsv') {
    const d = tgt === 'tsv' ? '\t' : ',';
    const escapeCell = (c: string) => c.includes(d) || c.includes('\n') || c.includes('"') ? `"${c.replace(/"/g, '""')}"` : c;
    const hLine = headers.map(escapeCell).join(d);
    const rLines = rows.map(r => r.map(escapeCell).join(d));
    outStr = [hLine, ...rLines].join('\n');
  } else if (tgt === 'markdown') {
    const colWidths = headers.map((h, i) => Math.max(h.length, ...rows.map(r => (r[i] || '').length), 3));
    const pad = (s: string, w: number) => s + ' '.repeat(Math.max(0, w - s.length));

    const hLine = '| ' + headers.map((h, i) => pad(h, colWidths[i])).join(' | ') + ' |';
    const sepLine = '| ' + colWidths.map(w => '-'.repeat(w)).join(' | ') + ' |';
    const rLines = rows.map(r => '| ' + headers.map((_, i) => pad(r[i] || '', colWidths[i])).join(' | ') + ' |');
    outStr = [hLine, sepLine, ...rLines].join('\n');
  } else if (tgt === 'html') {
    let html = '<table>\n  <thead>\n    <tr>\n';
    headers.forEach(h => { html += `      <th>${h}</th>\n`; });
    html += '    </tr>\n  </thead>\n  <tbody>\n';
    rows.forEach(r => {
      html += '    <tr>\n';
      headers.forEach((_, i) => { html += `      <td>${r[i] || ''}</td>\n`; });
      html += '    </tr>\n';
    });
    html += '  </tbody>\n</table>';
    outStr = html;
  }

  return {
    result: outStr,
    sourceFormat: src,
    targetFormat: tgt,
    rowCount: rows.length,
    columnCount: headers.length,
    headers
  };
}

// ==========================================
// 4. UNIFIED DIFF GENERATOR
// ==========================================

export interface DiffRequest {
  originalText: string;
  modifiedText: string;
  fileName?: string;
}

export interface DiffResponse {
  unifiedDiff: string;
  additions: number;
  deletions: number;
  changesCount: number;
  identical: boolean;
}

export function generateUnifiedDiff(req: DiffRequest): DiffResponse {
  const orig = req.originalText || '';
  const mod = req.modifiedText || '';
  const file = req.fileName || 'file.txt';

  if (orig === mod) {
    return {
      unifiedDiff: `--- a/${file}\n+++ b/${file}\n(No changes)`,
      additions: 0,
      deletions: 0,
      changesCount: 0,
      identical: true
    };
  }

  const origLines = orig.split(/\r?\n/);
  const modLines = mod.split(/\r?\n/);

  // Compute simple Myers-style line diff
  let diffLines: string[] = [`--- a/${file}`, `+++ b/${file}`];
  let additions = 0;
  let deletions = 0;

  let i = 0, j = 0;
  while (i < origLines.length || j < modLines.length) {
    if (i < origLines.length && j < modLines.length && origLines[i] === modLines[j]) {
      diffLines.push(` ${origLines[i]}`);
      i++; j++;
    } else {
      if (i < origLines.length && (j >= modLines.length || !modLines.slice(j).includes(origLines[i]))) {
        diffLines.push(`-${origLines[i]}`);
        deletions++;
        i++;
      } else if (j < modLines.length) {
        diffLines.push(`+${modLines[j]}`);
        additions++;
        j++;
      }
    }
  }

  return {
    unifiedDiff: diffLines.join('\n'),
    additions,
    deletions,
    changesCount: additions + deletions,
    identical: false
  };
}

// ==========================================
// 5. REGEX TESTER & MATCHER
// ==========================================

export interface RegexRequest {
  pattern: string;
  flags?: string;
  text: string;
}

export interface RegexResponse {
  valid: boolean;
  matchCount: number;
  matches: { match: string; index: number; groups?: string[] }[];
  error?: string;
}

export function testRegex(req: RegexRequest): RegexResponse {
  try {
    const flags = req.flags || 'g';
    const re = new RegExp(req.pattern, flags.includes('g') ? flags : flags + 'g');
    const matches: { match: string; index: number; groups?: string[] }[] = [];

    let m: RegExpExecArray | null;
    let count = 0;
    while ((m = re.exec(req.text)) !== null && count < 100) {
      matches.push({
        match: m[0],
        index: m.index,
        groups: m.length > 1 ? m.slice(1) : undefined
      });
      count++;
      if (m.index === re.lastIndex) re.lastIndex++; // Prevent infinite loop on zero-width match
    }

    return {
      valid: true,
      matchCount: matches.length,
      matches
    };
  } catch (err: any) {
    return {
      valid: false,
      matchCount: 0,
      matches: [],
      error: err.message
    };
  }
}

// ==========================================
// 6. CRYPTO, HASH & UUID UTILITIES
// ==========================================

export interface CryptoHashRequest {
  action: 'sha256' | 'sha512' | 'sha1' | 'uuid' | 'base64_encode' | 'base64_decode' | 'url_encode' | 'url_decode';
  text?: string;
}

export interface CryptoHashResponse {
  action: string;
  result: string;
  success: boolean;
  error?: string;
}

export async function processCrypto(req: CryptoHashRequest): Promise<CryptoHashResponse> {
  const act = req.action;
  const txt = req.text || '';

  try {
    if (act === 'uuid') {
      const uuid = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });
      return { action: act, result: uuid, success: true };
    }

    if (act === 'base64_encode') {
      const b64 = btoa(unescape(encodeURIComponent(txt)));
      return { action: act, result: b64, success: true };
    }

    if (act === 'base64_decode') {
      const str = decodeURIComponent(escape(atob(txt)));
      return { action: act, result: str, success: true };
    }

    if (act === 'url_encode') {
      return { action: act, result: encodeURIComponent(txt), success: true };
    }

    if (act === 'url_decode') {
      return { action: act, result: decodeURIComponent(txt), success: true };
    }

    // Hash algorithms using Web Crypto SubtleCrypto
    const algoMap: Record<string, string> = { sha256: 'SHA-256', sha512: 'SHA-512', sha1: 'SHA-1' };
    if (algoMap[act]) {
      const msgBuffer = new TextEncoder().encode(txt);
      const hashBuffer = await crypto.subtle.digest(algoMap[act], msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      return { action: act, result: hashHex, success: true };
    }

    throw new Error(`Unsupported crypto action: ${act}`);
  } catch (err: any) {
    return { action: act, result: '', success: false, error: err.message };
  }
}
