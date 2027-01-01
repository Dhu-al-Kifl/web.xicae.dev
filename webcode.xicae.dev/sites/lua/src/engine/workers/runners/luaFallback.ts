/**
 * Lua Fallback Evaluator.
 * Client-side execution of Lua syntax (print, variables, functions, tables, ipairs, loops, string concat).
 * Strictly < 220 lines rule.
 */
import type { VirtualFile } from '../../state/vfs';

export function evalLuaExpr(expr: string, scope: Record<string, any>): any {
  expr = (expr || '').trim();
  if (!expr) return '';

  // Handle Lua string concatenation '..'
  if (expr.includes('..')) {
    const parts = expr.split(/\s*\.\.\s*/);
    return parts.map((p) => String(evalLuaExpr(p, scope))).join('');
  }

  // Handle string literals
  if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
    return expr.slice(1, -1);
  }

  // Handle table literal: { 1, 2, 3 } or { a = 1, b = 2 }
  if (expr.startsWith('{') && expr.endsWith('}')) {
    const inner = expr.slice(1, -1).trim();
    if (!inner) return [];
    if (inner.includes('=')) {
      const obj: Record<string, any> = {};
      const pairs = inner.split(',');
      for (const p of pairs) {
        const [k, v] = p.split('=').map((s) => s.trim());
        if (k && v) obj[k] = evalLuaExpr(v, scope);
      }
      return obj;
    } else {
      return inner.split(',').map((s) => evalLuaExpr(s.trim(), scope));
    }
  }

  try {
    const keys = Object.keys(scope);
    const vals = keys.map((k) => scope[k]);
    const jsExpr = expr.replace(/\bnot\b/g, '!').replace(/\band\b/g, '&&').replace(/\bor\b/g, '||');
    const fn = new Function(...keys, `return (${jsExpr})`);
    return fn(...vals);
  } catch {
    return scope[expr] !== undefined ? scope[expr] : expr;
  }
}

export function runLuaFallback(code: string, files?: Pick<VirtualFile,'name'|'content'>[]): string {
  let stdout = '';
  const scope: Record<string, any> = {
    math: {
      abs: Math.abs,
      floor: Math.floor,
      ceil: Math.ceil,
      sqrt: Math.sqrt,
      max: Math.max,
      min: Math.min,
      pi: Math.PI
    },
    table: {
      insert: (t: any[], val: any) => t.push(val),
      concat: (t: any[], sep = '') => t.join(sep)
    },
    string: {
      upper: (s: string) => String(s).toUpperCase(),
      lower: (s: string) => String(s).toLowerCase(),
      len: (s: string) => String(s).length
    }
  };

  const lines = code.split('\n');
  let inFn = false;
  let curFnName = '';
  let curFnArgs: string[] = [];
  const curFnBody: string[] = [];

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li].trim();
    if (!line || line.startsWith('--')) continue;

    // Function definition: function name(args) ... end
    if (line.startsWith('function ')) {
      inFn = true;
      const sig = line.slice(9).trim();
      const m = sig.match(/^([a-zA-Z_]\w*)(?:\(([^)]*)\))?/);
      if (m) {
        curFnName = m[1];
        curFnArgs = m[2] ? m[2].split(',').map((s) => s.trim()) : [];
      }
      curFnBody.length = 0;
      continue;
    }

    if (inFn) {
      if (line === 'end') {
        inFn = false;
        const fnName = curFnName;
        const argNames = [...curFnArgs];
        const bodyLines = [...curFnBody];
        scope[fnName] = (...args: any[]) => {
          const localScope: Record<string, unknown> = { ...scope };
          for (let ai = 0; ai < argNames.length; ai++) {
            localScope[argNames[ai]] = args[ai];
          }
          let retVal: any = null;
          for (const bLine of bodyLines) {
            const b = bLine.trim();
            if (b.startsWith('return ')) {
              retVal = evalLuaExpr(b.slice(7), localScope);
            } else if (b.startsWith('print(') && b.endsWith(')')) {
              stdout += evalLuaExpr(b.slice(6, -1), localScope) + '\n';
            }
          }
          return retVal;
        };
      } else {
        curFnBody.push(line);
      }
      continue;
    }

    // For loop: for i = start, end do ... end
    const forMatch = line.match(/^for\s+([a-zA-Z_]\w*)\s*=\s*(\d+)\s*,\s*(\d+)\s*do\s*(.*)$/);
    if (forMatch) {
      const varName = forMatch[1];
      const start = parseInt(forMatch[2], 10);
      const end = parseInt(forMatch[3], 10);
      let bodyLines: string[] = [];
      const trailing = forMatch[4].trim();
      if (trailing.endsWith('end')) {
        bodyLines = [trailing.slice(0, -3).trim()];
      } else if (trailing) {
        bodyLines = [trailing];
      } else {
        while (++li < lines.length) {
          const nextL = lines[li].trim();
          if (nextL === 'end') break;
          if (nextL) bodyLines.push(nextL);
        }
      }
      for (let i = start; i <= end; i++) {
        const lScope = { ...scope, [varName]: i };
        for (const bl of bodyLines) {
          const b = bl.trim();
          if (b.startsWith('print(') && b.endsWith(')')) {
            stdout += evalLuaExpr(b.slice(6, -1), lScope) + '\n';
          } else {
            evalLuaExpr(b, lScope);
          }
        }
      }
      continue;
    }

    // For in ipairs loop: for k, v in ipairs(t) do ... end
    const forInMatch = line.match(/^for\s+([a-zA-Z_]\w*)\s*,\s*([a-zA-Z_]\w*)\s+in\s+ipairs\(([^)]+)\)\s*do\s*(.*)$/);
    if (forInMatch) {
      const kVar = forInMatch[1];
      const vVar = forInMatch[2];
      const t = evalLuaExpr(forInMatch[3], scope);
      let bodyLines: string[] = [];
      const trailing = forInMatch[4].trim();
      if (trailing.endsWith('end')) {
        bodyLines = [trailing.slice(0, -3).trim()];
      } else if (trailing) {
        bodyLines = [trailing];
      } else {
        while (++li < lines.length) {
          const nextL = lines[li].trim();
          if (nextL === 'end') break;
          if (nextL) bodyLines.push(nextL);
        }
      }
      if (Array.isArray(t)) {
        for (let idx = 0; idx < t.length; idx++) {
          const lScope = { ...scope, [kVar]: idx + 1, [vVar]: t[idx] };
          for (const bl of bodyLines) {
            const b = bl.trim();
            if (b.startsWith('print(') && b.endsWith(')')) {
              stdout += evalLuaExpr(b.slice(6, -1), lScope) + '\n';
            } else {
              evalLuaExpr(b, lScope);
            }
          }
        }
      }
      continue;
    }

    // Variable assignment: [local] var = expr
    const assignMatch = line.match(/^(?:local\s+)?([a-zA-Z_]\w*)\s*=\s*(.+)$/);
    if (assignMatch && !line.startsWith('print(')) {
      scope[assignMatch[1]] = evalLuaExpr(assignMatch[2], scope);
      continue;
    }

    // print(...)
    const printMatch = line.match(/^print\s*\((.*)\)$/);
    if (printMatch) {
      const argsExpr = printMatch[1].trim();
      if (!argsExpr) {
        stdout += '\n';
      } else {
        const parts = argsExpr.split(',').map((s) => s.trim());
        const printed = parts.map((p) => {
          const val = evalLuaExpr(p, scope);
          return typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val);
        }).join('\t');
        stdout += printed + '\n';
      }
      continue;
    }

    evalLuaExpr(line, scope);
  }

  return stdout;
}
