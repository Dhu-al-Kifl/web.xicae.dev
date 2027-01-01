#!/usr/bin/env node
/**
 * Cross-Platform AI Architecture Context Generator for WebCode
 * Scans src/ directory, verifies modularity health (< 300 LOC),
 * and prints an architecture health summary.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');

function walkDir(dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkDir(fullPath));
    } else if (/\.(ts|js|mjs|astro|css)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = walkDir(srcDir);
const report = files.map((file) => {
  const content = fs.readFileSync(file, 'utf8');
  const lineCount = content.split('\n').length;
  const relPath = path.relative(rootDir, file).replace(/\\/g, '/');
  return { path: relPath, lines: lineCount };
});

report.sort((a, b) => b.lines - a.lines);

const violations = report.filter((f) => f.lines >= 300);
const dangerZone = report.filter((f) => f.lines >= 250 && f.lines < 300);

console.log('=== WebCode AI Modularity & Architecture Status ===');
console.log(`Scanned ${report.length} source files in src/`);
console.log(`Violations (>= 300 LOC): ${violations.length}`);
console.log(`Danger Zone (250-299 LOC): ${dangerZone.length}`);

if (violations.length > 0) {
  console.error('\n⚠️  MODULARITY VIOLATIONS DETECTED:');
  for (const v of violations) {
    console.error(`  - ${v.path}: ${v.lines} lines`);
  }
} else {
  console.log('\n✅ 100% Modular: All source files strictly comply with < 300 lines rule.');
}

if (dangerZone.length > 0) {
  console.log('\n⚡ Files in danger zone (250-299 lines):');
  for (const d of dangerZone) {
    console.log(`  - ${d.path}: ${d.lines} lines`);
  }
}
