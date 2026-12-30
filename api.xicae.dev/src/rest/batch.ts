import type { Hono } from 'hono';
import type { X402Env } from '../middleware/x402-gate';

export interface BatchStep {
  route: string;
  method?: 'GET' | 'POST';
  body?: unknown;
}

export async function executeBatchPipeline(app: Hono<X402Env>, rawSteps: BatchStep[], originUrl: string) {
  const steps = Array.isArray(rawSteps) ? rawSteps.slice(0, 10) : [];
  if (steps.length === 0) {
    return { error: 'Provide a non-empty steps array (max 10 steps).', results: [] };
  }

  const origin = new URL(originUrl).origin;
  const results = [];

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const route = typeof step?.route === 'string' ? step.route.trim() : '';
    if (!route.startsWith('/v1/') || route.startsWith('/v1/batch')) {
      results.push({ index: i, route, status: 400, error: 'Route must start with /v1/ and cannot call /v1/batch.' });
      continue;
    }

    const method = (step.method || (step.body ? 'POST' : 'GET')).toUpperCase();
    const start = Date.now();
    try {
      const req = new Request(`${origin}${route}`, {
        method,
        headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
        body: method === 'POST' ? JSON.stringify(step.body ?? {}) : undefined,
      });
      const res = await app.fetch(req);
      const text = await res.text();
      let data: unknown = text;
      try {
        data = JSON.parse(text);
      } catch {}
      results.push({ index: i, route, method, status: res.status, durationMs: Date.now() - start, data });
    } catch (err: any) {
      results.push({ index: i, route, method, status: 500, durationMs: Date.now() - start, error: err?.message || 'Execution error' });
    }
  }

  return { count: results.length, results };
}
