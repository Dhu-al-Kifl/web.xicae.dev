/**
 * WebDrop Full Feature Verification Suite
 */

import { calculateCRC32, calculateSHA256 } from '../src/lib/utils/crypto.ts';
import { formatBytes, formatSpeed, formatETA, formatTimeAgo } from '../src/lib/utils/formatters.ts';
import { detectDeviceOS, detectDeviceType, generateDeviceId } from '../src/lib/utils/device.ts';
import { MemoryBlobSink } from '../src/lib/storage/StreamWriter.ts';
import { QrSignaling } from '../src/lib/hardware/QrSignaling.ts';

async function runTests() {
  console.log('=== WebDrop Feature Test Suite ===\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${testName}`);
      failed++;
    }
  }

  // 1. Formatters Test
  console.log('Testing Formatters...');
  assert(formatBytes(0) === '0 B', 'formatBytes(0)');
  assert(formatBytes(1024) === '1 KB', 'formatBytes(1024)');
  assert(formatBytes(1048576 * 150) === '150 MB', 'formatBytes(150 MB)');
  assert(formatBytes(1073741824 * 4.5) === '4.5 GB', 'formatBytes(4.5 GB)');
  assert(formatSpeed(1048576 * 85) === '85 MB/s', 'formatSpeed(85 MB/s)');
  assert(formatETA(45) === '45s', 'formatETA(45s)');
  assert(formatETA(125) === '2m 5s', 'formatETA(125s)');
  assert(formatETA(3700) === '1h 1m', 'formatETA(3700s)');

  // 2. Cryptographic & CRC32 Hash Test
  console.log('\nTesting CRC32 & SHA-256 Hashing...');
  const testData = new TextEncoder().encode('Xicae WebDrop Zero Mobile Data Stream');
  const crc = calculateCRC32(testData);
  assert(typeof crc === 'string' && crc.length === 8, `CRC32 generated valid 8-char hex: ${crc}`);
  
  const crc2 = calculateCRC32(testData);
  assert(crc === crc2, 'CRC32 is deterministic');

  const sha = await calculateSHA256(testData.buffer);
  assert(typeof sha === 'string' && sha.length > 0, `SHA-256 generated valid hash: ${sha.slice(0, 16)}...`);

  // 3. Device Detection & ID Test
  console.log('\nTesting Device Profile & Utilities...');
  const id1 = generateDeviceId();
  const id2 = generateDeviceId();
  assert(id1 !== id2, 'generateDeviceId produces unique IDs');
  assert(typeof detectDeviceOS() === 'string', 'detectDeviceOS returns valid string');
  assert(typeof detectDeviceType() === 'string', 'detectDeviceType returns valid string');

  // 4. Stream Writer (MemoryBlobSink) Test
  console.log('\nTesting Stream Writer (Direct Sink)...');
  const sink = new MemoryBlobSink('text/plain');
  const chunk1 = new TextEncoder().encode('Chunk 1: Hello ');
  const chunk2 = new TextEncoder().encode('Chunk 2: WebDrop!');
  await sink.writeChunk(chunk1);
  await sink.writeChunk(chunk2);
  const blob = await sink.close();
  assert(blob.size === (chunk1.length + chunk2.length), `Sink assembled correct byte size: ${blob.size} bytes`);
  assert(blob.type === 'text/plain', `Sink preserved MIME type: ${blob.type}`);

  // 5. QR Chunking for Air-Gap Signaling Test
  console.log('\nTesting QR SDP Chunking...');
  const fakeSdp = 'v=0\r\no=- 12345 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n' + 'x'.repeat(1000);
  const chunks = QrSignaling.chunkSdp(fakeSdp, 300);
  assert(chunks.length > 1, `Large SDP successfully chunked into ${chunks.length} visual QR frames`);
  assert(chunks.join('') === fakeSdp, 'Reconstructed SDP matches original payload 100%');

  console.log(`\n================================`);
  console.log(`Results: ${passed} Passed, ${failed} Failed`);
  console.log(`================================\n`);

  if (failed > 0) process.exit(1);
}

runTests().catch(err => {
  console.error('Test Suite Exception:', err);
  process.exit(1);
});
