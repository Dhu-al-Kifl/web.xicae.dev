import { optimizeSvg } from '../utils/svg-optimizer';
import { compressStudioImage } from '../utils/image-studio-compressor';

type McpEntry = Record<string, unknown>;

function registerMcp(tools: McpEntry[], resources: McpEntry[] = []): void {
  const w = window as unknown as {
    __XICAE_MCP__?: { registerSiteTools?: (t: McpEntry[]) => void; registerSiteResources?: (r: McpEntry[]) => void };
    __XICAE_PENDING_SITE_TOOLS__?: McpEntry[];
    __XICAE_PENDING_SITE_RESOURCES__?: McpEntry[];
  };
  if (w.__XICAE_MCP__?.registerSiteTools) w.__XICAE_MCP__.registerSiteTools(tools);
  else (w.__XICAE_PENDING_SITE_TOOLS__ = w.__XICAE_PENDING_SITE_TOOLS__ || []).push(...tools);
  if (resources.length) {
    if (w.__XICAE_MCP__?.registerSiteResources) w.__XICAE_MCP__.registerSiteResources(resources);
    else (w.__XICAE_PENDING_SITE_RESOURCES__ = w.__XICAE_PENDING_SITE_RESOURCES__ || []).push(...resources);
  }
}

export function initCompressMcp(): void {
  if (typeof window === 'undefined') return;

  const tools: McpEntry[] = [
    {
      name: 'compress_get_formats',
      description: 'List supported compression and conversion routes available on compress.xicae.dev.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: {} },
      execute: () => {
        const links = Array.from(document.querySelectorAll('a[href*="/compress/"], a[href*="/convert/"]'))
          .map((a) => a.getAttribute('href'))
          .filter(Boolean);
        return { url: window.location.href, routes: Array.from(new Set(links)).slice(0, 80) };
      },
    },
    {
      name: 'compress_optimize_svg',
      description: 'Losslessly minify and sanitize an SVG string in-browser and optionally save the output directly to OPFS.',
      inputSchema: {
        type: 'object',
        required: ['svg'],
        properties: {
          svg: { type: 'string' },
          saveOpfsFilename: { type: 'string', description: 'Optional flat filename to write optimized SVG into OPFS.' },
        },
      },
      execute: async (args: Record<string, unknown>) => {
        const res = optimizeSvg(String(args.svg || ''));
        if (typeof args.saveOpfsFilename === 'string' && args.saveOpfsFilename && navigator.storage?.getDirectory) {
          const name = args.saveOpfsFilename.replace(/[/\\]+/g, '');
          const root = await navigator.storage.getDirectory();
          const fh = await root.getFileHandle(name, { create: true });
          const wr = await fh.createWritable();
          await wr.write(new TextEncoder().encode(res.minifiedSvg));
          await wr.close();
        }
        return {
          originalSize: res.originalSize,
          minifiedSize: res.minifiedSize,
          savedPercent: res.savedPercent,
          minifiedSvg: res.minifiedSvg,
        };
      },
    },
    {
      name: 'compress_stage_opfs_file',
      description: 'Load a file from OPFS directly into the active Compress dropzone/file input.',
      inputSchema: {
        type: 'object',
        required: ['opfsFilename'],
        properties: {
          opfsFilename: { type: 'string' },
          mimeType: { type: 'string' },
        },
      },
      execute: async (args: Record<string, unknown>) => {
        const name = String(args.opfsFilename || '').replace(/[/\\]+/g, '');
        if (!name || !navigator.storage?.getDirectory) return { ok: false, error: 'OPFS unavailable' };
        const root = await navigator.storage.getDirectory();
        const fh = await root.getFileHandle(name);
        const raw = await fh.getFile();
        const file = new File([raw], name, { type: String(args.mimeType || raw.type || 'application/octet-stream') });
        const input = document.querySelector<HTMLInputElement>('input[type="file"]');
        if (!input) return { ok: false, error: 'No file input found on current route' };
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, filename: file.name, size: file.size };
      },
    },
    {
      name: 'compress_image_opfs',
      description: 'Compress an OPFS image (webp/avif/jpeg/png/bmp/ico/svg) in-browser with optional targetMaxBytes and save output back to OPFS.',
      inputSchema: {
        type: 'object',
        required: ['opfsFilename', 'format', 'saveOpfsFilename'],
        properties: {
          opfsFilename: { type: 'string' },
          format: { type: 'string', enum: ['webp', 'avif', 'jpeg', 'png', 'bmp', 'ico'] },
          quality: { type: 'number' },
          targetMaxBytes: { type: 'number' },
          maxDimension: { type: 'number' },
          stripExif: { type: 'boolean' },
          saveOpfsFilename: { type: 'string' },
        },
      },
      execute: async (args: Record<string, unknown>, ctx?: { reportProgress?: (p: number, m?: string) => void }) => {
        if (!navigator.storage?.getDirectory) return { ok: false, error: 'OPFS unavailable' };
        const inName = String(args.opfsFilename || '').replace(/[/\\]+/g, '');
        const outName = String(args.saveOpfsFilename || '').replace(/[/\\]+/g, '');
        const root = await navigator.storage.getDirectory();
        const fh = await root.getFileHandle(inName);
        const file = await fh.getFile();
        const res = await compressStudioImage(
          file,
          {
            format: (String(args.format || 'webp') as any),
            quality: typeof args.quality === 'number' ? args.quality : 82,
            targetMaxBytes: typeof args.targetMaxBytes === 'number' ? args.targetMaxBytes : null,
            maxDimension: typeof args.maxDimension === 'number' ? args.maxDimension : null,
            stripExif: args.stripExif !== false,
          },
          (p, msg) => ctx?.reportProgress?.(p, msg)
        );
        const outHandle = await root.getFileHandle(outName, { create: true });
        const wr = await outHandle.createWritable();
        await wr.write(await res.blob.arrayBuffer());
        await wr.close();
        return {
          ok: true,
          saveOpfsFilename: outName,
          originalSize: res.originalSize,
          compressedSize: res.compressedSize,
          savedPercent: res.savedPercent,
          width: res.width,
          height: res.height,
          format: res.format,
        };
      },
    },
  ];

  registerMcp(tools);
}

initCompressMcp();
