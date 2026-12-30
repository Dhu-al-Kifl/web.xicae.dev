export interface JwtDecodeResult {
  validFormat: boolean;
  header: Record<string, unknown> | null;
  payload: Record<string, unknown> | null;
  hasSignature: boolean;
  issuedAtIso: string | null;
  expiresAtIso: string | null;
  isExpired: boolean | null;
  error?: string;
}

function decodeBase64UrlJson(segment: string): Record<string, unknown> {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (segment.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function decodeJwtToken(token: string): JwtDecodeResult {
  const clean = (token || '').trim().replace(/^Bearer\s+/i, '');
  const parts = clean.split('.');
  if (parts.length < 2 || parts.length > 3) {
    return {
      validFormat: false,
      header: null,
      payload: null,
      hasSignature: false,
      issuedAtIso: null,
      expiresAtIso: null,
      isExpired: null,
      error: 'JWT must contain 2 or 3 dot-separated segments.',
    };
  }
  try {
    const header = decodeBase64UrlJson(parts[0]);
    const payload = decodeBase64UrlJson(parts[1]);
    const iat = typeof payload.iat === 'number' ? new Date(payload.iat * 1000).toISOString() : null;
    const expMs = typeof payload.exp === 'number' ? payload.exp * 1000 : null;
    return {
      validFormat: true,
      header,
      payload,
      hasSignature: Boolean(parts[2] && parts[2].length > 0),
      issuedAtIso: iat,
      expiresAtIso: expMs !== null ? new Date(expMs).toISOString() : null,
      isExpired: expMs !== null ? Date.now() > expMs : null,
    };
  } catch (err: any) {
    return {
      validFormat: false,
      header: null,
      payload: null,
      hasSignature: false,
      issuedAtIso: null,
      expiresAtIso: null,
      isExpired: null,
      error: err?.message || 'Failed to decode base64url JSON segment.',
    };
  }
}

function parseCronField(field: string, min: number, max: number): Set<number> | null {
  const set = new Set<number>();
  for (const part of field.split(',')) {
    const [rangePart, stepStr] = part.split('/');
    const step = stepStr ? Math.max(1, parseInt(stepStr, 10)) : 1;
    if (Number.isNaN(step)) return null;

    let start = min;
    let end = max;
    if (rangePart !== '*') {
      if (rangePart.includes('-')) {
        const [a, b] = rangePart.split('-').map((n) => parseInt(n, 10));
        if (Number.isNaN(a) || Number.isNaN(b) || a < min || b > max || a > b) return null;
        start = a;
        end = b;
      } else {
        const val = parseInt(rangePart, 10);
        if (Number.isNaN(val) || val < min || val > max) return null;
        start = val;
        end = stepStr ? max : val;
      }
    }
    for (let v = start; v <= end; v += step) set.add(v);
  }
  return set.size > 0 ? set : null;
}

export function inspectCronExpression(expression: string, count = 5) {
  const parts = (expression || '').trim().split(/\s+/);
  if (parts.length !== 5) {
    return { valid: false, error: 'Cron expression must have 5 space-separated fields (min hour dom month dow).' };
  }
  const mins = parseCronField(parts[0], 0, 59);
  const hours = parseCronField(parts[1], 0, 23);
  const doms = parseCronField(parts[2], 1, 31);
  const months = parseCronField(parts[3], 1, 12);
  const dows = parseCronField(parts[4], 0, 6);
  if (!mins || !hours || !doms || !months || !dows) {
    return { valid: false, error: 'Invalid cron field range or step syntax.' };
  }

  const nextRunsUtc: string[] = [];
  const limit = Math.min(10, Math.max(1, count));
  const cursor = new Date();
  cursor.setUTCSeconds(0, 0);
  cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);

  for (let i = 0; i < 60 * 24 * 60 && nextRunsUtc.length < limit; i++) {
    if (
      mins.has(cursor.getUTCMinutes()) &&
      hours.has(cursor.getUTCHours()) &&
      doms.has(cursor.getUTCDate()) &&
      months.has(cursor.getUTCMonth() + 1) &&
      dows.has(cursor.getUTCDay())
    ) {
      nextRunsUtc.push(cursor.toISOString());
    }
    cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);
  }

  return {
    valid: true,
    expression: parts.join(' '),
    fields: { minute: parts[0], hour: parts[1], dayOfMonth: parts[2], month: parts[3], dayOfWeek: parts[4] },
    nextRunsUtc,
  };
}

export function inspectTimestamp(input?: string | number) {
  let ms = Date.now();
  if (input !== undefined && String(input).trim() !== '') {
    const raw = String(input).trim();
    if (/^-?\d+(\.\d+)?$/.test(raw)) {
      const n = Number(raw);
      ms = Math.abs(n) < 1e11 ? n * 1000 : n;
    } else {
      const parsed = Date.parse(raw);
      if (Number.isNaN(parsed)) {
        return { valid: false, error: `Unrecognized timestamp or date string: '${raw}'` };
      }
      ms = parsed;
    }
  }
  const d = new Date(ms);
  return {
    valid: true,
    unixSeconds: Math.floor(ms / 1000),
    unixMilliseconds: Math.trunc(ms),
    iso8601: d.toISOString(),
    utcString: d.toUTCString(),
  };
}
