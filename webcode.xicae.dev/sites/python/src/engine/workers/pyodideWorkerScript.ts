/**
 * Web Worker script string for Pyodide WebAssembly (Python 3.12).
 * Supports micropip dynamic packages, interactive stdin via SharedArrayBuffer,
 * offline-first CacheStorage ('webcode-wasm-v1') interception, and multi-file VFS.
 * Strictly < 280 lines.
 */
export const PYODIDE_WORKER_SCRIPT = `
if (typeof caches !== 'undefined') {
  var _origFetch = self.fetch.bind(self);
  self.fetch = async function(resource, init) {
    var isGet = (!init || !init.method || init.method.toUpperCase() === 'GET') &&
      !(typeof resource === 'object' && resource && resource.method && resource.method.toUpperCase() !== 'GET');
    if (isGet) {
      try {
        var m = await (await caches.open('webcode-wasm-v1')).match(resource);
        if (m) return m;
      } catch(e) {}
    }
    try {
      var res = await _origFetch(resource, init);
      if (res && res.ok && isGet) {
        try { (await caches.open('webcode-wasm-v1')).put(resource, res.clone()); } catch(putErr) {}
      }
      return res;
    } catch(fetchErr) {
      if (isGet) {
        try {
          var cm = await (await caches.open('webcode-wasm-v1')).match(resource);
          if (cm) return cm;
        } catch(cErr) {}
      }
      throw fetchErr;
    }
  };
}

import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.mjs';

let pyodideInstance = null;
let initPromise = null;
let sharedBuffer = null;
let stdinControl = null;
let stdinData = null;
let stdinQueue = [];

function decodeSharedSlice(sb, len) {
  var slice = new Uint8Array(len);
  slice.set(new Uint8Array(sb, 16, len));
  return new TextDecoder().decode(slice);
}

function getPyodide() {
  if (pyodideInstance) return Promise.resolve(pyodideInstance);
  if (initPromise) return initPromise;

  initPromise = (async function() {
    try {
      var py = await loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
        stdout: function(text) { self.postMessage({ type: 'stdout', chunk: text + '\\n' }); },
        stderr: function(text) { self.postMessage({ type: 'stderr', chunk: text + '\\n' }); }
      });

      py.setStdin({
        stdin: function() {
          if (stdinQueue.length > 0) return stdinQueue.shift();
          if (stdinControl && typeof Atomics !== 'undefined') {
            var cur = Atomics.load(stdinControl, 0);
            if (cur === 2) { var t = decodeSharedSlice(sharedBuffer, Atomics.load(stdinControl, 1)); Atomics.store(stdinControl, 0, 0); return t; }
            if (cur === 3) { Atomics.store(stdinControl, 0, 0); return null; }
            Atomics.store(stdinControl, 0, 1);
            self.postMessage({ type: 'stdin-waiting' });
            Atomics.wait(stdinControl, 0, 1, 120000);
            var s = Atomics.load(stdinControl, 0);
            if (s === 2) { var t2 = decodeSharedSlice(sharedBuffer, Atomics.load(stdinControl, 1)); Atomics.store(stdinControl, 0, 0); return t2; }
            Atomics.store(stdinControl, 0, 0);
          }
          return null;
        },
        isatty: Boolean(stdinControl),
        error: false
      });

      try { await py.loadPackage('micropip'); } catch(e) {}
      pyodideInstance = py;
      self.postMessage({ type: 'ready' });
      return py;
    } catch (initErr) {
      initPromise = null;
      throw initErr;
    }
  })();
  return initPromise;
}

async function handlePipInstall(pyodide, packages) {
  if (!packages || packages.length === 0) {
    self.postMessage({ type: 'stderr', chunk: 'ERROR: Specify at least one package to install.\\n' });
    return false;
  }
  try { await pyodide.loadPackage('micropip'); } catch(e) {}
  var micropip = pyodide.pyimport('micropip');
  var allSuccess = true;
  for (var i = 0; i < packages.length; i++) {
    var cleanPkg = packages[i].trim();
    if (!cleanPkg) continue;
    self.postMessage({ type: 'stdout', chunk: 'Collecting ' + cleanPkg + '...\\n' });
    try {
      await micropip.install(cleanPkg);
      self.postMessage({ type: 'stdout', chunk: 'Successfully installed ' + cleanPkg + '\\n' });
    } catch(pipErr) {
      try {
        await pyodide.loadPackage(cleanPkg);
        self.postMessage({ type: 'stdout', chunk: 'Successfully installed ' + cleanPkg + ' (WASM dist)\\n' });
      } catch(loadErr) {
        allSuccess = false;
        self.postMessage({ type: 'stderr', chunk: 'ERROR: Could not install ' + cleanPkg + ': ' + (pipErr.message || String(pipErr)) + '\\n' });
      }
    }
  }
  return allSuccess;
}

async function handlePipList(pyodide) {
  try {
    await pyodide.loadPackage('micropip');
    var s = "import importlib.metadata, json, micropip\\np = {getattr(d.metadata['Name'] or d.name, 'lower', lambda: d.name)(): {'name': d.metadata['Name'] or d.name, 'version': d.version} for d in importlib.metadata.distributions() if d.metadata['Name'] or d.name}\\nfor n, info in micropip.list().items(): p[n.lower()] = {'name': n, 'version': getattr(info, 'version', str(info))}\\njson.dumps(sorted(p.values(), key=lambda x: x['name'].lower()))";
    var list = JSON.parse(await pyodide.runPythonAsync(s));
    for (var k in (pyodide.loadedPackages || {})) if (!list.some(function(x) { return x.name.toLowerCase() === k.toLowerCase(); })) list.push({ name: k, version: pyodide.loadedPackages[k] || 'pyodide' });
    if (list.length === 0) { self.postMessage({ type: 'stdout', chunk: 'No packages installed.\\n' }); return true; }
    var out = 'Package'.padEnd(20) + ' Version\\n' + '-'.repeat(30) + '\\n' + list.map(function(x) { return x.name.padEnd(20) + ' ' + x.version; }).join('\\n') + '\\n\\n(' + list.length + ' packages installed)\\n';
    self.postMessage({ type: 'stdout', chunk: out });
    return true;
  } catch(err) {
    self.postMessage({ type: 'stderr', chunk: 'ERROR: ' + (err.message || String(err)) + '\\n' });
    return false;
  }
}

self.onmessage = async function(e) {
  var data = e.data;
  if (!data) return;

  if (data.sharedBuffer) {
    sharedBuffer = data.sharedBuffer;
    stdinControl = new Int32Array(sharedBuffer, 0, 4);
    stdinData = new Uint8Array(sharedBuffer, 16, 65520);
  }

  if (data.type === 'warmup' || data.type === 'init') {
    try { await getPyodide(); } catch(wErr) {}
    return;
  }

  if (data.stdin) {
    var rawLines = data.stdin.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n');
    if (rawLines.endsWith('\\n')) rawLines = rawLines.slice(0, -1);
    stdinQueue = rawLines.length > 0 ? rawLines.split('\\n').map(function(l) { return l + '\\n'; }) : [];
  } else {
    stdinQueue = [];
  }

  try {
    var pyodide = await getPyodide();

    if (data.type === 'pip') {
      var cmd = data.command;
      if (cmd === 'install') {
        var s = await handlePipInstall(pyodide, data.packages || []);
        self.postMessage({ type: 'complete', success: s });
      } else if (cmd === 'list') {
        var sl = await handlePipList(pyodide);
        self.postMessage({ type: 'complete', success: sl });
      } else {
        self.postMessage({ type: 'stdout', chunk: 'Usage:\\n  pip install <packages...>\\n  pip list\\n' });
        self.postMessage({ type: 'complete', success: true });
      }
      return;
    }

    var workspaceModNames = [];
    var workspaceDirs = [];
    if (data.files && Array.isArray(data.files)) {
      for (var f = 0; f < data.files.length; f++) {
        try {
          var fname = data.files[f].name;
          if (fname.startsWith('./')) fname = fname.slice(2);
          if (fname.startsWith('/')) fname = fname.slice(1);
          if (fname.includes('/')) {
            var dirPath = fname.split('/').slice(0, -1).join('/');
            if (workspaceDirs.indexOf(dirPath) === -1) workspaceDirs.push(dirPath);
            try { pyodide.FS.mkdirTree('/home/pyodide/' + dirPath); } catch(dErr) {}
            try { pyodide.FS.mkdirTree(dirPath); } catch(dErr) {}
          }
          var fc = data.files[f].content;
          if (typeof fc === 'string' && fc.indexOf('data:') === 0 && fc.indexOf(';base64,') !== -1) {
            var b64 = fc.split(';base64,')[1] || '';
            var raw = atob(b64);
            var u8 = new Uint8Array(raw.length);
            for (var bi = 0; bi < raw.length; bi++) u8[bi] = raw.charCodeAt(bi);
            fc = u8;
          }
          pyodide.FS.writeFile('/home/pyodide/' + fname, fc);
          try { pyodide.FS.writeFile(fname, fc); } catch(e) {}
          if (fname.endsWith('.py')) workspaceModNames.push(fname.slice(0, -3).split('/').join('.'));
        } catch(err) {}
      }
    }

    var purgeScript = \`
import sys, os
for m in \${JSON.stringify(workspaceModNames)}: sys.modules.pop(m, None)
for d in \${JSON.stringify(workspaceDirs)}:
    for base in ['/home/pyodide/', '']:
        if (base + d) not in sys.path: sys.path.insert(0, base + d)
for p in ['/home/pyodide', '.', os.getcwd()]:
    if p not in sys.path: sys.path.insert(0, p)
try:
    from js import XMLHttpRequest
    from io import BytesIO
    from http.client import HTTPResponse
    import urllib.request
    class _WbSock:
        def __init__(self, b): self.b = BytesIO(b)
        def makefile(self, *a, **k): return self.b
    _orig_up = urllib.request.urlopen
    def _xhr_up(url, *args, **kwargs):
        try:
            u = url.full_url if hasattr(url, 'full_url') else str(url)
            if u.startswith(('http://', 'https://')):
                x = XMLHttpRequest.new()
                x.open('GET', u, False)
                x.overrideMimeType('text/plain; charset=x-user-defined')
                x.send(None)
                raw_b = bytes([ord(c) & 0xff for c in (x.responseText or '')])
                crlf = bytes([13, 10])
                hdrs = (x.getAllResponseHeaders() or '').encode('latin-1')
                raw_h = b'HTTP/1.1 ' + str(x.status).encode('ascii') + b' OK' + crlf + hdrs + crlf + crlf + raw_b
                r = HTTPResponse(_WbSock(raw_h))
                r.begin()
                return r
        except Exception: pass
        return _orig_up(url, *args, **kwargs)
    urllib.request.urlopen = _xhr_up
except Exception: pass
\`;
    await pyodide.runPythonAsync(purgeScript);
    try { await pyodide.loadPackagesFromImports(data.code); } catch(err) {}
    await pyodide.runPythonAsync(data.code);

    var updatedFiles = [];
    try {
      var entries = pyodide.FS.readdir('/home/pyodide');
      for (var ei = 0; ei < entries.length; ei++) {
        var en = entries[ei];
        if (en === '.' || en === '..' || en.startsWith('.')) continue;
        try {
          var st = pyodide.FS.stat('/home/pyodide/' + en);
          if (pyodide.FS.isFile(st.mode)) {
            var content = pyodide.FS.readFile('/home/pyodide/' + en, { encoding: 'utf8' });
            var orig = (data.files || []).find(function(f) {
              var n = f.name.indexOf('./') === 0 ? f.name.slice(2) : (f.name.indexOf('/') === 0 ? f.name.slice(1) : f.name);
              return n === en;
            });
            if (!orig || orig.content !== content) updatedFiles.push({ name: en, content: content });
          }
        } catch(stErr) {}
      }
    } catch(fsErr) {}

    self.postMessage({ type: 'complete', success: true, updatedFiles: updatedFiles });
  } catch(err) {
    self.postMessage({ type: 'stderr', chunk: (err.message || String(err)) + '\\n' });
    self.postMessage({ type: 'complete', success: false });
  }
};
`;
