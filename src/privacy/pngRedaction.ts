import { PNG } from 'pngjs';
import { Rectangle } from '../domain/types';

export function redactPngBytes(input: Uint8Array, rectangles: Rectangle[]): Uint8Array {
  const png = PNG.sync.read(Buffer.from(input));
  for (const rectangle of rectangles) {
    const maxY = Math.min(png.height, rectangle.y + rectangle.height);
    const maxX = Math.min(png.width, rectangle.x + rectangle.width);
    for (let y = rectangle.y; y < maxY; y += 1) {
      for (let x = rectangle.x; x < maxX; x += 1) {
        const index = (png.width * y + x) << 2;
        png.data[index] = 0;
        png.data[index + 1] = 0;
        png.data[index + 2] = 0;
        png.data[index + 3] = 255;
      }
    }
  }
  const buffer = PNG.sync.write(png);
  const output = new Uint8Array(buffer.byteLength);
  output.set(buffer);
  return output;
}

export function readPixelRgba(
  input: Uint8Array,
  x: number,
  y: number
): [number, number, number, number] {
  const png = PNG.sync.read(Buffer.from(input));
  const index = (png.width * y + x) << 2;
  return [png.data[index], png.data[index + 1], png.data[index + 2], png.data[index + 3]];
}
