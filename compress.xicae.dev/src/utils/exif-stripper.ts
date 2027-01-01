/**
 * exif-stripper.ts - EXIF & Metadata Stripper
 *
 * Removes GPS coordinates, camera serial numbers, lens info, and author metadata
 * from JPEG and PNG files entirely in memory.
 */

const JPEG_SOI = 0xffd8;
const JPEG_SOS = 0xffda;
const JPEG_APP1 = 0xffe1; // EXIF / XMP / GPS
const JPEG_APP13 = 0xffed; // Photoshop / IPTC
const JPEG_COM = 0xfffe; // Comments

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const PNG_METADATA_CHUNKS = new Set(['eXIf', 'exIf', 'tEXt', 'zTXt', 'iTXt', 'tIMe']);

export interface StripResult {
  buffer: ArrayBuffer;
  stripped: boolean;
  removedChunks: string[];
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8;
}

function isPng(bytes: Uint8Array): boolean {
  if (bytes.length < 8) return false;
  return PNG_SIGNATURE.every((byte, idx) => bytes[idx] === byte);
}

export function stripJpegMetadata(bytes: Uint8Array): { data: Uint8Array; removed: string[] } {
  if (!isJpeg(bytes)) return { data: bytes, removed: [] };

  const removed: string[] = [];
  const chunks: Uint8Array[] = [bytes.slice(0, 2)]; // Start with SOI (0xFFD8)
  let offset = 2;

  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) {
      // Seek to next marker if padding or misaligned
      offset++;
      continue;
    }

    const marker = (bytes[offset] << 8) | bytes[offset + 1];

    // Check for Start of Scan (SOS) - all metadata precedes SOS
    if (marker === JPEG_SOS) {
      chunks.push(bytes.slice(offset));
      break;
    }

    // Variable-length segment: read 2-byte big-endian length
    if (offset + 4 > bytes.length) {
      chunks.push(bytes.slice(offset));
      break;
    }

    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    const segmentEnd = offset + 2 + length;

    if (segmentEnd > bytes.length) {
      chunks.push(bytes.slice(offset));
      break;
    }

    if (marker === JPEG_APP1) {
      removed.push('APP1 (EXIF / GPS / XMP)');
    } else if (marker === JPEG_APP13) {
      removed.push('APP13 (IPTC / Photoshop)');
    } else if (marker === JPEG_COM) {
      removed.push('COM (Comment)');
    } else {
      chunks.push(bytes.slice(offset, segmentEnd));
    }

    offset = segmentEnd;
  }

  // Calculate total length
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const chunk of chunks) {
    result.set(chunk, pos);
    pos += chunk.length;
  }

  return { data: result, removed };
}

export function stripPngMetadata(bytes: Uint8Array): { data: Uint8Array; removed: string[] } {
  if (!isPng(bytes)) return { data: bytes, removed: [] };

  const removed: string[] = [];
  const chunks: Uint8Array[] = [bytes.slice(0, 8)]; // Start with 8-byte PNG header
  let offset = 8;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  while (offset + 8 <= bytes.length) {
    const chunkLength = view.getUint32(offset, false);
    const chunkTypeBytes = bytes.slice(offset + 4, offset + 8);
    const chunkType = String.fromCharCode(...chunkTypeBytes);
    const totalChunkLength = 12 + chunkLength; // 4 (length) + 4 (type) + data + 4 (CRC)

    if (offset + totalChunkLength > bytes.length) {
      chunks.push(bytes.slice(offset));
      break;
    }

    if (PNG_METADATA_CHUNKS.has(chunkType)) {
      removed.push(`PNG ${chunkType} Chunk`);
    } else {
      chunks.push(bytes.slice(offset, offset + totalChunkLength));
    }

    offset += totalChunkLength;

    if (chunkType === 'IEND') {
      break;
    }
  }

  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const chunk of chunks) {
    result.set(chunk, pos);
    pos += chunk.length;
  }

  return { data: result, removed };
}

export function stripExifFromBuffer(buffer: ArrayBuffer): StripResult {
  const bytes = new Uint8Array(buffer);

  if (isJpeg(bytes)) {
    const { data, removed } = stripJpegMetadata(bytes);
    return {
      buffer: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer,
      stripped: removed.length > 0,
      removedChunks: removed
    };
  }

  if (isPng(bytes)) {
    const { data, removed } = stripPngMetadata(bytes);
    return {
      buffer: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer,
      stripped: removed.length > 0,
      removedChunks: removed
    };
  }

  return { buffer, stripped: false, removedChunks: [] };
}

export async function stripExifFromFile(file: File): Promise<File> {
  const buffer = await file.arrayBuffer();
  const result = stripExifFromBuffer(buffer);
  if (!result.stripped) return file;

  return new File([result.buffer], file.name, {
    type: file.type,
    lastModified: Date.now()
  });
}
