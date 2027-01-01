import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');

/**
 * Checks if exact casing of a file or directory path matches on disk.
 */
function verifyCasing(filePath) {
  const parts = path.relative(rootDir, filePath).split(path.sep);
  let currentPath = rootDir;

  for (const part of parts) {
    if (!part || part === '.') continue;
    const entries = fs.readdirSync(currentPath);
    const exactMatch = entries.find((e) => e === part);
    if (!exactMatch) {
      const caseInsensitiveMatch = entries.find((e) => e.toLowerCase() === part.toLowerCase());
      return {
        matched: false,
        segment: part,
        expectedOnDisk: caseInsensitiveMatch || 'NOT FOUND',
        parent: currentPath
      };
    }
    currentPath = path.join(currentPath, exactMatch);
  }
  return { matched: true };
}

function resolveWithExtensions(basePath, relImport) {
  let target = path.resolve(basePath, relImport);
  const extensions = ['', '.ts', '.js', '.astro', '.mjs', '.d.ts', '/index.ts', '/index.js', '/index.astro'];

  for (const ext of extensions) {
    const candidate = target + ext;
    if (fs.existsSync(candidate) && !fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
    if (ext === '' && fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      for (const indexExt of ['index.ts', 'index.js', 'index.astro']) {
        const indexCandidate = path.join(candidate, indexExt);
        if (fs.existsSync(indexCandidate)) return indexCandidate;
      }
    }
  }
  return null;
}

let errorsFound = 0;

function scanDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(fullPath);
    } else if (/\.(astro|ts|js|mjs)$/.test(entry.name)) {
      let content = fs.readFileSync(fullPath, 'utf8');
      // strip single-line and multi-line comments
      content = content.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      const importRegex = /(?:import\s+(?:[\s\S]*?from\s+)?|export\s+(?:[\s\S]*?from\s+)?|import\s*\(\s*)['"]([^'"]+)['"]/g;
      let match;
      while ((match = importRegex.exec(content)) !== null) {
        const importPath = match[1];
        if (importPath.startsWith('.')) {
          const resolved = resolveWithExtensions(dir, importPath);
          if (!resolved) {
            console.error(`[UNRESOLVED] in ${path.relative(rootDir, fullPath)}: "${importPath}"`);
            errorsFound++;
            continue;
          }
          const check = verifyCasing(resolved);
          if (!check.matched) {
            console.error(`[CASING MISMATCH] in ${path.relative(rootDir, fullPath)}:`);
            console.error(`  Imported: "${importPath}"`);
            console.error(`  Segment "${check.segment}" does not match disk "${check.expectedOnDisk}"`);
            console.error(`  In directory: ${check.parent}`);
            errorsFound++;
          }
        }
      }
    }
  }
}

console.log('Starting case-sensitivity scan on src/, tests/, scripts/ ...');
scanDir(srcDir);
if (fs.existsSync(path.join(rootDir, 'tests'))) scanDir(path.join(rootDir, 'tests'));
if (fs.existsSync(path.join(rootDir, 'scripts'))) scanDir(path.join(rootDir, 'scripts'));
if (errorsFound === 0) {
  console.log('✓ All relative imports have exact case matches on disk!');
} else {
  console.error(`Found ${errorsFound} import casing or resolution issue(s).`);
  process.exit(1);
}
