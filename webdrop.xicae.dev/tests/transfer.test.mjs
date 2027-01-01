// node --experimental-strip-types --test tests/transfer.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
import { createZipBundle } from '../src/lib/utils/zip-streamer.ts';
import { ChunkReceiver } from '../src/lib/transport/ChunkReceiver.ts';

function fixture() {
  const receiver = new ChunkReceiver();
  const session = {
    id: 'x', currentFileIndex: 0, currentFileBytes: 0, files: [{size: 2}, {size: 0}],
    totalBytes: 2, transferredBytes: 0, status: 'transferring', startTime: Date.now()
  };
  const write = size => receiver.onBinaryChunk(session, new ArrayBuffer(size), () => {});
  return {receiver, session, write};
}

test('complete only after last file, including an empty file', async () => {
  const {receiver, session, write} = fixture();
  await receiver.onFileHeader(session, 0);
  await write(2);
  assert.equal(await receiver.onFileEnd(session), false);
  assert.ok(session.progressPercent < 100);
  await receiver.onFileHeader(session, 1);
  assert.equal(session.currentFileBytes, 0);
  assert.equal(await receiver.onFileEnd(session), true);
  assert.equal(session.status, 'completed');
});

test('reject unexpected data, out-of-order files, overflow and truncation', async () => {
  const {receiver, session, write} = fixture();
  await assert.rejects(write(1));
  await assert.rejects(receiver.onFileHeader(session, 1));
  await receiver.onFileHeader(session, 0);
  await assert.rejects(receiver.onFileHeader(session, 0));
  await assert.rejects(write(3));
  await write(1);
  await assert.rejects(receiver.onFileEnd(session));
  assert.equal(session.currentFileIndex, 0);
  receiver.cleanup(session.id);
  await assert.rejects(write(1));
});

test('ZIP resolves only after the archive and its directory are complete', async () => {
  const text = 'test'.repeat(100000);
  const zip = await createZipBundle([{name:'a.txt',blob:new Blob([text])},{name:'b.txt',blob:new Blob(['second'])}]);
  const files = unzipSync(new Uint8Array(await zip.arrayBuffer()));
  assert.equal(strFromU8(files['a.txt']),text);
  assert.equal(strFromU8(files['b.txt']),'second');
});
