/**
 * Ruby Fallback Evaluator.
 * Client-side execution of Ruby syntax (variables, %w, interpolation, loops, functions, I/O).
 * Strictly < 180 lines rule.
 */
import type { VirtualFile } from '../../state/vfs';

function formatRubyVal(val: any): string {
  if (val === null || val === undefined) return '';
  if (Array.isArray(val)) return JSON.stringify(val);
  if (typeof val === 'object') {
    return '{' + Object.entries(val).map(([k, v]) => `"${k}"=>${v}`).join(', ') + '}';
  }
  return String(val);
}

export function evalRubyExpr(expr: string, scope: Record<string, any>): any {
  expr = (expr || '').trim();
  if (!expr) return '';

  // String interpolation: "Hello #{name}"
  if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
    const inner = expr.slice(1, -1);
    return inner.replace(/#\{([^}]+)\}/g, (_, v) => {
      const cleanV = v.trim().replace(/@([a-zA-Z_]\w*)/g, '_this.$1');
      return formatRubyVal(evalRubyExpr(cleanV, scope));
    });
  }

  // Ruby %w[word1 word2 ...]
  if (expr.startsWith('%w[') && expr.endsWith(']')) {
    return expr.slice(3, -1).trim().split(/\s+/).filter(Boolean);
  }

  let jsExpr = expr;
  // Ruby .map, .select, .reject
  jsExpr = jsExpr.replace(/\.map\s*\{\s*\|([a-zA-Z_]\w*)\|\s*([^}]+)\}/g, '.map(($1) => ($2))');
  jsExpr = jsExpr.replace(/\.(?:select|filter)\s*\{\s*\|([a-zA-Z_]\w*)\|\s*([^}]+)\}/g, '.filter(($1) => ($2))');
  jsExpr = jsExpr.replace(/\.reject\s*\{\s*\|([a-zA-Z_]\w*)\|\s*([^}]+)\}/g, '.filter(($1) => !($2))');
  jsExpr = jsExpr.replace(/([a-zA-Z_]\w*)\.even\?/g, '($1 % 2 === 0)');
  jsExpr = jsExpr.replace(/([a-zA-Z_]\w*)\.odd\?/g, '($1 % 2 !== 0)');
  if (jsExpr.includes('.to_h')) {
    jsExpr = jsExpr.replace(/(.+?)\.to_h\b/g, 'Object.fromEntries($1)');
  }

  try {
    const keys = Object.keys(scope);
    const vals = keys.map((k) => scope[k]);
    const fn = new Function(...keys, `return (${jsExpr})`);
    return fn(...vals);
  } catch {
    return scope[expr] !== undefined ? scope[expr] : expr;
  }
}

export function runRubyFallback(code: string, files?: Pick<VirtualFile,'name'|'content'>[]): string {
  let stdout = '';
  const scope: Record<string, any> = {};

  for (const f of files || []) {
    const fn = f.name.replace(/^(\.\/|\/)/, '');
    scope[fn] = f.content;
  }

  const lines = code.split('\n');
  let inDef = false;
  let curFnName = '';
  let curFnArgs: string[] = [];
  const curFnBody: string[] = [];

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li].trim();
    if (!line || line.startsWith('#')) continue;

    if (line.startsWith('class ')) {
      const clsName = line.slice(6).trim().split(/\s+/)[0];
      const classLines: string[] = [];
      let depth = 1;
      while (++li < lines.length) {
        const curL = lines[li].trim();
        if (curL.startsWith('class ') || curL.startsWith('def ')) depth++;
        if (curL === 'end') {
          depth--;
          if (depth === 0) break;
        }
        classLines.push(curL);
      }
      const methods: Record<string, { args: string[]; body: string[] }> = {};
      let mName = '', mArgs: string[] = [], mBody: string[] = [];
      for (const cl of classLines) {
        if (cl.startsWith('def ')) {
          const m = cl.slice(4).trim().match(/^([a-zA-Z_]\w*)(?:\(([^)]*)\))?/);
          if (m) { mName = m[1]; mArgs = m[2] ? m[2].split(',').map((s) => s.trim()) : []; mBody = []; }
        } else if (cl === 'end') {
          if (mName) { methods[mName] = { args: [...mArgs], body: [...mBody] }; mName = ''; }
        } else if (mName) {
          mBody.push(cl);
        }
      }
      class DynamicClass {
        static new(...args: any[]) {
          const inst = new DynamicClass();
          if (methods['initialize']) inst._invoke('initialize', args);
          return inst;
        }
        _invoke(name: string, args: any[]) {
          const m = methods[name];
          if (!m) return null;
          const localScope: Record<string, unknown> = { ...scope, _this: this };
          for (let i = 0; i < m.args.length; i++) localScope[m.args[i]] = args[i];
          let ret: any = null;
          for (const bLine of m.body) {
            let bl = bLine.replace(/@([a-zA-Z_]\w*)/g, '_this.$1');
            if (bl.startsWith('puts ')) stdout += evalRubyExpr(bl.slice(5), localScope) + '\n';
            else if (bl.startsWith('print ')) stdout += evalRubyExpr(bl.slice(6), localScope);
            else {
              const assign = bl.match(/^_this\.([a-zA-Z_]\w*)\s*=\s*(.+)$/);
              if (assign) (this as any)[assign[1]] = evalRubyExpr(assign[2], localScope);
              else ret = evalRubyExpr(bl, localScope);
            }
          }
          return ret;
        }
      }
      for (const mKey of Object.keys(methods)) {
        if (mKey !== 'initialize') {
          (DynamicClass.prototype as any)[mKey] = function (...args: any[]) { return this._invoke(mKey, args); };
        }
      }
      scope[clsName] = DynamicClass;
      continue;
    }

    if (line.startsWith('def ')) {
      inDef = true;
      const sig = line.slice(4).trim();
      const m = sig.match(/^([a-zA-Z_]\w*)(?:\(([^)]*)\))?/);
      if (m) {
        curFnName = m[1];
        curFnArgs = m[2] ? m[2].split(',').map((s) => s.trim()) : [];
      }
      curFnBody.length = 0;
      continue;
    }

    if (inDef) {
      if (line === 'end') {
        inDef = false;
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
            if (b.startsWith('puts ')) {
              stdout += evalRubyExpr(b.slice(5), localScope) + '\n';
            } else if (b.startsWith('print ')) {
              stdout += evalRubyExpr(b.slice(6), localScope);
            } else {
              retVal = evalRubyExpr(b, localScope);
            }
          }
          return retVal;
        };
      } else {
        curFnBody.push(line);
      }
      continue;
    }

    // Loop: expr.each do |item| ... end
    const eachMatch = line.match(/^(.+?)\.each\s*(?:do\s*(?:\|([a-zA-Z_]\w*)\|)?)?(.*)$/);
    if (eachMatch) {
      const arr = evalRubyExpr(eachMatch[1], scope);
      const iterVar = eachMatch[2];
      let bodyLines: string[] = [];
      const trailing = eachMatch[3].trim();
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
      if (Array.isArray(arr)) {
        for (const item of arr) {
          const lScope = { ...scope };
          if (iterVar) lScope[iterVar] = item;
          for (const bl of bodyLines) {
            if (bl.startsWith('puts ')) stdout += evalRubyExpr(bl.slice(5), lScope) + '\n';
            else if (bl.startsWith('print ')) stdout += evalRubyExpr(bl.slice(6), lScope);
            else evalRubyExpr(bl, lScope);
          }
        }
      }
      continue;
    }

    // Loop: N.times do |i| ... end
    const timesMatch = line.match(/^(\d+)\.times\s*(?:do\s*(?:\|([a-zA-Z_]\w*)\|)?)?(.*)$/);
    if (timesMatch) {
      const count = parseInt(timesMatch[1], 10);
      const iterVar = timesMatch[2];
      let bodyLines: string[] = [];
      const trailing = timesMatch[3].trim();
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
      for (let ti = 0; ti < count; ti++) {
        const lScope = { ...scope };
        if (iterVar) lScope[iterVar] = ti;
        for (const bl of bodyLines) {
          if (bl.startsWith('puts ')) {
            stdout += evalRubyExpr(bl.slice(5), lScope) + '\n';
          } else if (bl.startsWith('print ')) {
            stdout += evalRubyExpr(bl.slice(6), lScope);
          } else {
            evalRubyExpr(bl, lScope);
          }
        }
      }
      continue;
    }

    // Variable assignment: var = expr
    const assignMatch = line.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
    if (assignMatch && !line.startsWith('puts ') && !line.startsWith('print ') && !line.startsWith('p ')) {
      scope[assignMatch[1]] = evalRubyExpr(assignMatch[2], scope);
      continue;
    }

    if (line.startsWith('puts ')) {
      stdout += evalRubyExpr(line.slice(5), scope) + '\n';
    } else if (line.startsWith('print ')) {
      stdout += evalRubyExpr(line.slice(6), scope);
    } else if (line.startsWith('p ')) {
      stdout += JSON.stringify(evalRubyExpr(line.slice(2), scope)) + '\n';
    } else {
      const methodCall = line.match(/^([a-zA-Z_]\w*)\.([a-zA-Z_]\w*)(?:\(([^)]*)\))?$/);
      if (methodCall && scope[methodCall[1]] && typeof scope[methodCall[1]][methodCall[2]] === 'function') {
        const mArgs = methodCall[3] ? methodCall[3].split(',').map((s) => evalRubyExpr(s, scope)) : [];
        scope[methodCall[1]][methodCall[2]](...mArgs);
      } else {
        evalRubyExpr(line, scope);
      }
    }
  }

  return stdout;
}
