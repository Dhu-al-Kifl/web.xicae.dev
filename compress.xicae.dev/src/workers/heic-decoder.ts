export function isHeic(fileName: string = '', mimeType: string = '', buffer?: ArrayBuffer): boolean {
  const lowerName = fileName.toLowerCase();
  const lowerMime = mimeType.toLowerCase();

  if (
    lowerName.endsWith('.heic') ||
    lowerName.endsWith('.heif') ||
    lowerMime.includes('image/heic') ||
    lowerMime.includes('image/heif')
  ) {
    return true;
  }

  if (buffer && buffer.byteLength >= 12) {
    const bytes = new Uint8Array(buffer, 0, 12);
    // Bytes 4-7: "ftyp" (0x66 0x74 0x79 0x70)
    const isFtyp =
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70;

    if (isFtyp) {
      // Bytes 8-11: major brand
      const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).toLowerCase();
      if (['heic', 'heix', 'heim', 'heis', 'mif1', 'msf1'].includes(brand)) {
        return true;
      }
    }
  }

  return false;
}

export async function decodeHeic(buffer: ArrayBuffer): Promise<ImageData> {
  // Lazy-load libheif WASM runtime only when an actual HEIC file is processed
  const { default: libheifModule } = await import('libheif-js');
  const lib = (libheifModule as any).default || libheifModule;
  const HeifDecoderClass = lib.HeifDecoder;

  if (!HeifDecoderClass) {
    throw new Error('HeifDecoder is not available in libheif-js runtime.');
  }

  const decoder = new HeifDecoderClass();
  const decodedImages = decoder.decode(buffer);

  if (!decodedImages || decodedImages.length === 0) {
    throw new Error('Failed to decode HEIC image: No images found inside container.');
  }

  const image = decodedImages[0];
  const width = image.get_width();
  const height = image.get_height();

  const rawData = new Uint8ClampedArray(width * height * 4);

  await new Promise<void>((resolve, reject) => {
    image.display({ data: rawData, width, height }, (displayData: any) => {
      if (!displayData) {
        return reject(new Error('HEIC display error: unable to render image planes.'));
      }
      resolve();
    });
  });

  return new ImageData(rawData, width, height);
}
