/**
 * Web Worker script string for real SQLite 3 WebAssembly engine (sql.js).
 * Loaded as an in-browser worker with zero remote server compute.
 */
export const SQLITE_WORKER_SCRIPT = `
if (typeof caches !== 'undefined') {
  var _origFetch = self.fetch.bind(self);
  self.fetch = async function(resource, init) {
    try {
      var cache = await caches.open('webcode-wasm-v1');
      var cached = await cache.match(resource);
      if (cached) return cached;
      var res = await _origFetch(resource, init);
      if (res && res.ok) {
        try {
          var c2 = await caches.open('webcode-wasm-v1');
          await c2.put(resource, res.clone());
        } catch(putErr) {}
      }
      return res;
    } catch(fetchErr) {
      try {
        var c3 = await caches.open('webcode-wasm-v1');
        var m = await c3.match(resource);
        if (m) return m;
      } catch(cErr) {}
      throw fetchErr;
    }
  };
}

let SQL = null;
let db = null;
let isInitializing = false;
let initPromise = null;

function ensureInitialized() {
  if (SQL && db) return Promise.resolve(SQL);
  if (initPromise) return initPromise;

  initPromise = new Promise(function(resolve, reject) {
    try {
      importScripts('https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/sql-wasm.js');
      self.initSqlJs({
        locateFile: function(file) {
          return 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/' + file;
        }
      }).then(function(sqlInstance) {
        SQL = sqlInstance;
        db = new SQL.Database();
        self.postMessage({ type: 'ready' });
        resolve(SQL);
      }).catch(function(err) {
        initPromise = null;
        reject(err);
      });
    } catch(err) {
      initPromise = null;
      reject(err);
    }
  });

  return initPromise;
}

function formatCell(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'object') {
    try { return JSON.stringify(val); } catch(e) { return String(val); }
  }
  return String(val);
}

function truncateCell(str, maxLen) {
  if (str.length <= maxLen) return str;
  return str.slice(0, Math.max(0, maxLen - 3)) + '...';
}

function formatAsciiTable(columns, values) {
  if (!columns || columns.length === 0) return '(No columns returned)\\n';
  var colWidths = columns.map(function(col, idx) {
    var max = col.length;
    for (var r = 0; r < values.length; r++) {
      var cell = formatCell(values[r][idx]);
      if (cell.length > max) max = cell.length;
    }
    return Math.min(Math.max(max, 3), 60) + 2;
  });

  var sep = '+' + colWidths.map(function(w) { return '-'.repeat(w); }).join('+') + '+';
  var header = '|' + columns.map(function(col, i) {
    var text = truncateCell(col, colWidths[i] - 2);
    return ' ' + text.padEnd(colWidths[i] - 1);
  }).join('|') + '|';

  var table = sep + '\\n' + header + '\\n' + sep + '\\n';
  for (var r = 0; r < values.length; r++) {
    var row = values[r];
    var rowStr = '|' + columns.map(function(_, i) {
      var cellText = truncateCell(formatCell(row[i]), colWidths[i] - 2);
      return ' ' + cellText.padEnd(colWidths[i] - 1);
    }).join('|') + '|';
    table += rowStr + '\\n';
  }
  table += sep + '\\n';
  var count = values.length;
  table += '(' + count + ' ' + (count === 1 ? 'row' : 'rows') + ' in set)\\n\\n';
  return table;
}

function preprocessDotCommands(code) {
  var lines = code.split('\\n');
  var processed = [];
  for (var i = 0; i < lines.length; i++) {
    var trimmed = lines[i].trim();
    if (trimmed === '.tables' || trimmed === '\\\\dt') {
      processed.push("SELECT name AS 'Tables' FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;");
    } else if (trimmed === '.schema') {
      processed.push("SELECT sql AS 'Schema' FROM sqlite_master WHERE sql IS NOT NULL ORDER BY type DESC, name;");
    } else if (trimmed.indexOf('.schema ') === 0) {
      var tbl = trimmed.slice(8).trim().replace(/['";]/g, '');
      processed.push("SELECT sql AS 'Schema' FROM sqlite_master WHERE tbl_name = '" + tbl + "' AND sql IS NOT NULL;");
    } else {
      processed.push(lines[i]);
    }
  }
  return processed.join('\\n');
}

function parseSyntaxError(err, code) {
  var errorMsg = err.message || String(err);
  var nearMatch = errorMsg.match(/near "([^"]+)": syntax error/i);
  if (nearMatch && nearMatch[1]) {
    var token = nearMatch[1];
    var lines = code.split('\\n');
    for (var idx = 0; idx < lines.length; idx++) {
      var col = lines[idx].indexOf(token);
      if (col !== -1) {
        errorMsg += '\\n  --> Line ' + (idx + 1) + ', Column ' + (col + 1) + ':\\n      ' + lines[idx] + '\\n      ' + ' '.repeat(col) + '^--- syntax error near here';
        break;
      }
    }
  } else if (errorMsg.indexOf('already exists') !== -1) {
    errorMsg += '\\n[Tip: Use "CREATE TABLE IF NOT EXISTS ..." or type "-- @reset" at the top to reinitialize the in-memory database.]';
  }
  return errorMsg;
}

self.onmessage = async function(e) {
  var data = e.data;
  if (!data) return;

  if (data.type === 'init') {
    try {
      await ensureInitialized();
    } catch(err) {
      self.postMessage({ type: 'stderr', chunk: 'Failed to initialize SQLite WASM: ' + (err.message || String(err)) + '\\n' });
      self.postMessage({ type: 'complete', success: false });
    }
    return;
  }

  if (data.type === 'reset') {
    if (SQL) {
      try { if (db) db.close(); } catch(e) {}
      db = new SQL.Database();
      self.postMessage({ type: 'stdout', chunk: '[SQLite] In-memory database reset.\\n' });
      self.postMessage({ type: 'complete', success: true });
    }
    return;
  }

  try {
    await ensureInitialized();

    if (data.files && Array.isArray(data.files) && (!db || data.reloadDb)) {
      var dbFile = data.files.find(function(f) {
        var n = (f.name || '').toLowerCase();
        return n.endsWith('.sqlite') || n.endsWith('.db') || n.endsWith('.sqlite3');
      });
      if (dbFile && dbFile.content) {
        try {
          var fc = dbFile.content;
          var u8 = null;
          if (typeof fc === 'string' && fc.indexOf('data:') === 0 && fc.indexOf(';base64,') !== -1) {
            var b64 = fc.split(';base64,')[1] || '';
            var raw = atob(b64);
            u8 = new Uint8Array(raw.length);
            for (var bi = 0; bi < raw.length; bi++) u8[bi] = raw.charCodeAt(bi);
          } else if (fc instanceof Uint8Array) {
            u8 = fc;
          }
          if (u8 && u8.length > 0) {
            try { if (db) db.close(); } catch(e) {}
            db = new SQL.Database(u8);
            self.postMessage({ type: 'stdout', chunk: '[SQLite] Loaded workspace database: ' + dbFile.name + '\\n' });
          }
        } catch(loadDbErr) {}
      }
    }

    var rawCode = data.code || '';
    var cleanCode = preprocessDotCommands(rawCode);

    // If reset requested or code includes reset directive
    if (data.resetDb || cleanCode.indexOf('-- @reset') !== -1 || cleanCode.indexOf('/* @reset */') !== -1) {
      try { if (db) db.close(); } catch(e) {}
      db = new SQL.Database();
      cleanCode = cleanCode.replace(/--\\s*@reset/g, '').replace(/\\/\\*\\s*@reset\\s*\\*\\//g, '');
    }

    var stdout = '';
    var results = db.exec(cleanCode);
    var rowsModified = db.getRowsModified();

    if (results && results.length > 0) {
      for (var i = 0; i < results.length; i++) {
        if (results.length > 1) {
          stdout += '--- Query Result #' + (i + 1) + ' ---\\n';
        }
        stdout += formatAsciiTable(results[i].columns, results[i].values);
      }
    }

    if (rowsModified > 0) {
      stdout += '[SQLite] ' + rowsModified + ' row(s) affected.\\n';
    } else if (!results || results.length === 0) {
      stdout += '[SQLite] Query executed successfully. (0 rows affected)\\n';
    }

    self.postMessage({ type: 'stdout', chunk: stdout });
    self.postMessage({ type: 'complete', success: true });
  } catch(err) {
    var errorDetails = parseSyntaxError(err, data.code || '');
    self.postMessage({ type: 'stderr', chunk: 'SQLite Error: ' + errorDetails + '\\n' });
    self.postMessage({ type: 'complete', success: false });
  }
};
`;
