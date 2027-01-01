import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pagesDir = join(__dirname, '..', 'src', 'pages');

function findAstroFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...findAstroFiles(full));
    } else if (entry.endsWith('.astro')) {
      results.push(full);
    }
  }
  return results;
}

// The script injected wrong relative paths - fix them
// Files in src/pages/xxx/[city].astro need '../../utils/islamic-engine.js'
// Files in src/pages/[lang]/xxx/[city].astro need '../../../utils/islamic-engine.js'

let fixed = 0;
const files = findAstroFiles(pagesDir);

for (const filePath of files) {
  const content = readFileSync(filePath, 'utf8');
  
  // Compute correct relative path based on file depth in pages/
  const relPath = filePath.replace(pagesDir, '').replace(/\\/g, '/');
  const depth = relPath.split('/').length - 1; // depth from pages/
  const correctPrefix = '../'.repeat(depth);
  const correctImport = `${correctPrefix}utils/islamic-engine.js`;

  // Find any wrong import of islamic-engine.js
  const wrongPattern = /from ['"]([./]+utils\/islamic-engine\.js)['"]/g;
  let match;
  let modified = content;
  let fileChanged = false;

  const newContent = content.replace(
    /from ['"]([./]+utils\/islamic-engine\.js)['"]/g,
    (full, wrongPath) => {
      if (wrongPath !== correctImport) {
        fileChanged = true;
        console.log(`  ${relPath}: '${wrongPath}' → '${correctImport}'`);
        return `from '${correctImport}'`;
      }
      return full;
    }
  );

  if (fileChanged) {
    writeFileSync(filePath, newContent, 'utf8');
    fixed++;
  }
}

console.log(`\nFixed import paths in ${fixed} files.`);
