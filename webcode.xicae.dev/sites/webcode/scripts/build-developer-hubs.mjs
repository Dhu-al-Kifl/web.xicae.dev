/**
 * Master Developer Hubs Builder.
 * Orchestrates multi-category programmatic SEO dataset generation.
 * Generates src/data/master-developer-hubs.json.
 * Strictly < 150 lines rule.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildStdlibEntries } from './builders/stdlibBuilder.mjs';
import { buildAlgorithmEntries } from './builders/algorithmBuilder.mjs';
import { buildErrorEntries } from './builders/errorBuilder.mjs';
import { buildConverterEntries } from './builders/converterBuilder.mjs';
import { buildRecipeEntries } from './builders/recipeBuilder.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

export async function main() {
  console.log('⚡ Generating Master Developer Hubs Dataset for WebCode SEO...');

  const stdlibEntries = buildStdlibEntries();
  const algEntries = buildAlgorithmEntries();
  const errorEntries = buildErrorEntries();
  const converterEntries = buildConverterEntries();
  const recipeEntries = buildRecipeEntries();

  const allEntries = [
    ...stdlibEntries,
    ...algEntries,
    ...errorEntries,
    ...converterEntries,
    ...recipeEntries
  ];

  const outputPath = path.join(rootDir, 'src/data/master-developer-hubs.json');
  fs.writeFileSync(outputPath, JSON.stringify(allEntries, null, 2), 'utf8');

  console.log(`✅ Master Developer Hubs generated successfully:`);
  console.log(`   - Standard Library & Builtins: ${stdlibEntries.length}`);
  console.log(`   - Computer Science Algorithms: ${algEntries.length}`);
  console.log(`   - Error Troubleshooting Sandboxes: ${errorEntries.length}`);
  console.log(`   - Cross-Language Syntax Converters: ${converterEntries.length}`);
  console.log(`   - Practical Tasks & Recipes: ${recipeEntries.length}`);
  console.log(`   - Total Core Programmatic Entries: ${allEntries.length}`);
  console.log(`   - Output written to: ${outputPath}`);
}

main().catch((err) => {
  console.error('Failed to build developer hubs:', err);
  process.exit(1);
});
