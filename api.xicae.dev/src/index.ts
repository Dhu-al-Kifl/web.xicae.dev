import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { openApiSpec } from './docs/openapi-spec';
import { serverCardSpec, mcpManifestSpec } from './docs/server-card';
import { llmsTxtContent } from './docs/llms-txt';
import { getLandingHtml } from './docs/landing-html';
import { getDocsHtml } from './docs/docs-html';
import { TOOLS_MIN_INDEX } from './docs/tools-min';
export { WebDropRoom } from './webdrop-room';

const app = new Hono();

app.use('*', async (c, next) => {
  await next();
  c.res.headers.set('X-Content-Type-Options', 'nosniff');
  c.res.headers.set('X-Frame-Options', 'SAMEORIGIN');
  c.res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
});

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Accept'],
}));

// Root Knowledge & Discovery Hub
app.get('/', (c) => {
  const accept = c.req.header('Accept') || '';
  if (accept.includes('text/html') && !c.req.query('format')?.includes('json')) {
    return c.html(getLandingHtml());
  }
  return c.json(TOOLS_MIN_INDEX);
});

app.get('/llms.txt', (c) => {
  c.header('Content-Type', 'text/plain; charset=utf-8');
  return c.text(llmsTxtContent);
});

app.get('/llms-full.txt', (c) => {
  c.header('Content-Type', 'text/plain; charset=utf-8');
  return c.text(llmsTxtContent);
});

app.get('/health', (c) => {
  return c.json({ status: 'ok', role: 'knowledge-hub', timestamp: new Date().toISOString() });
});

app.get('/.well-known/mcp/server-card.json', (c) => c.json(serverCardSpec));
app.get('/.well-known/mcp.json', (c) => c.json(mcpManifestSpec));
app.get('/openapi.json', (c) => c.json(openApiSpec));
app.get('/tools.min.json', (c) => c.json(TOOLS_MIN_INDEX));
app.get('/docs', (c) => c.html(getDocsHtml()));

app.get('/robots.txt', (c) => {
  const robots = `User-agent: *\nAllow: /\nHost: https://api.xicae.dev\n`;
  return c.text(robots, 200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'public, max-age=86400',
  });
});

// Lightweight WebRTC Signaling Relay (SDP/ICE handshake + small text relay, zero compute)
app.get('/webdrop/ws', async (c) => {
  if (c.req.header('Upgrade')?.toLowerCase() !== 'websocket') {
    return c.json({ service: 'WebRTC Signaling Relay', status: 'ready' });
  }
  const env = c.env as any;
  if (!env?.WEBDROP_ROOM) {
    return c.text('Signaling room binding unavailable', 503);
  }
  const requestedRoom = c.req.query('room')?.trim();
  const rawIp =
    c.req.header('cf-connecting-ip') ||
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    'local-network';
  const roomKey = requestedRoom ? `room:${requestedRoom}` : `net:${rawIp}`;
  const id = env.WEBDROP_ROOM.idFromName(roomKey);
  const stub = env.WEBDROP_ROOM.get(id);
  return stub.fetch(c.req.raw);
});

// Redirect legacy server-side compute callers to client-side subdomain WebMCP
app.all('*', (c) => {
  return c.json(
    {
      role: 'knowledge-hub',
      message: 'api.xicae.dev is a documentation and discovery hub. All tools run client-side inside each *.xicae.dev subdomain via navigator.modelContext or ?mcp_pin= WebRTC bridge.',
      docs: 'https://api.xicae.dev/llms.txt',
      index: 'https://api.xicae.dev/tools.min.json',
    },
    410
  );
});

export default app;
