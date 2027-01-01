import fs from 'fs';
import path from 'path';
import JavaScriptObfuscator from 'javascript-obfuscator';

const clientDir = fs.existsSync(path.resolve('dist/_astro'))
  ? path.resolve('dist/_astro')
  : path.resolve('dist/client/_astro');

if (!fs.existsSync(clientDir)) {
  console.log('⚠️ dist/_astro or dist/client/_astro not found, skipping obfuscation.');
  process.exit(0);
}

const files = fs.readdirSync(clientDir).filter(f => f.endsWith('.js'));
console.log(`🛡️  Securing ${files.length} client scripts in ${clientDir} ...`);

let totalOriginalBytes = 0;
let totalObfuscatedBytes = 0;

for (const file of files) {
  const filePath = path.join(clientDir, file);
  const code = fs.readFileSync(filePath, 'utf-8');
  totalOriginalBytes += Buffer.byteLength(code, 'utf-8');

  try {
    const obfuscationResult = JavaScriptObfuscator.obfuscate(code, {
      compact: true,
      controlFlowFlattening: false,
      deadCodeInjection: false,
      identifierNamesGenerator: 'hexadecimal',
      renameGlobals: false,
      stringArray: true,
      stringArrayEncoding: ['base64'],
      stringArrayThreshold: 0.5,
      splitStrings: false,
      transformObjectKeys: false,
      numbersToExpressions: false,
      simplify: true,
      sourceMap: false
    });

    const obfuscatedCode = obfuscationResult.getObfuscatedCode();
    totalObfuscatedBytes += Buffer.byteLength(obfuscatedCode, 'utf-8');
    fs.writeFileSync(filePath, obfuscatedCode, 'utf-8');
  } catch (err) {
    console.error(`❌ Error obfuscating ${file}:`, err.message);
    process.exit(1);
  }
}

const origKb = (totalOriginalBytes / 1024).toFixed(1);
const obfKb = (totalObfuscatedBytes / 1024).toFixed(1);
console.log(`✅ Obfuscation complete: ${files.length} files secured.`);
console.log(`📊 Client bundle size: ${origKb} KB -> ${obfKb} KB (delta: +${(obfKb - origKb).toFixed(1)} KB)`);


