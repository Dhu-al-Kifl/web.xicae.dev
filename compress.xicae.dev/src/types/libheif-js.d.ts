declare module 'libheif-js' {
  export interface HeifImagePlane {
    data: Uint8ClampedArray;
    width: number;
    height: number;
  }

  export interface HeifImage {
    get_width(): number;
    get_height(): number;
    display(
      dest: { data: Uint8ClampedArray; width: number; height: number },
      callback: (displayData: any) => void
    ): void;
  }

  export class HeifDecoder {
    constructor();
    decode(buffer: ArrayBuffer | Uint8Array): HeifImage[];
  }

  const libheif: {
    HeifDecoder: typeof HeifDecoder;
    default?: any;
  };

  export default libheif;
}
