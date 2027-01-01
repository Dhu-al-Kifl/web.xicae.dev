export function getFileIcon(filename: string): string {
  // Lucide SVG icons (lightweight, premium)
  const baseClasses = "w-4 h-4 text-slate-400";
  const python = `<svg class="${baseClasses} text-yellow-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>`;
  const js = `<svg class="${baseClasses} text-yellow-300" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>`;
  const ts = `<svg class="${baseClasses} text-blue-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>`;
  const html = `<svg class="${baseClasses} text-orange-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 21H3l2.5-16h13L21 21Z"/><path d="m10 13 2 2 2-2"/></svg>`;
  const css = `<svg class="${baseClasses} text-indigo-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="10.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="10.5" cy="13.5" r=".5"/><circle cx="13.5" cy="13.5" r=".5"/><circle cx="17.5" cy="13.5" r=".5"/><circle cx="10.5" cy="17.5" r=".5"/><circle cx="13.5" cy="17.5" r=".5"/><circle cx="17.5" cy="17.5" r=".5"/><path d="M4 22V2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v20l-4-2-4 2-4-2-4 2Z"/></svg>`; // Palette icon
  const json = `<svg class="${baseClasses} text-emerald-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h10"/><path d="M9 4v16"/><path d="m3 9 3 3-3 3"/></svg>`; // Braces
  const def = `<svg class="${baseClasses}" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`; // File text

  if (filename.endsWith('.py')) return python;
  if (filename.endsWith('.js')) return js;
  if (filename.endsWith('.ts')) return ts;
  if (filename.endsWith('.html')) return html;
  if (filename.endsWith('.css')) return css;
  if (filename.endsWith('.json')) return json;
  return def;
}

export function formatLanguageName(filename: string, langId: string): string {
  if (filename.endsWith('.py')) return 'Python 3';
  if (filename.endsWith('.js')) return 'JavaScript';
  if (filename.endsWith('.ts')) return 'TypeScript';
  if (filename.endsWith('.html')) return 'HTML5';
  if (filename.endsWith('.css')) return 'CSS3';
  if (filename.endsWith('.cpp') || filename.endsWith('.c')) return 'C++20';
  if (filename.endsWith('.sql')) return 'SQLite 3';
  if (filename.endsWith('.json')) return 'JSON';
  return langId.toUpperCase();
}
