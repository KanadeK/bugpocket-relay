import { createSyntheticPng } from '../../src/domain/samples';
import { readPixelRgba, redactPngBytes } from '../../src/privacy/pngRedaction';

describe('redactPngBytes', () => {
  it('writes black pixels into requested screenshot rectangles', () => {
    const input = createSyntheticPng(7, 'privacy');
    const before = readPixelRgba(input, 20, 20);
    const redacted = redactPngBytes(input, [{ x: 12, y: 12, width: 40, height: 40 }]);

    expect(readPixelRgba(redacted, 20, 20)).toEqual([0, 0, 0, 255]);
    expect(readPixelRgba(redacted, 80, 80)).not.toEqual([0, 0, 0, 255]);
    expect(before).not.toEqual([0, 0, 0, 255]);
  });

  it('clips rectangles at image bounds instead of throwing', () => {
    const input = createSyntheticPng(8, 'bounds');
    const redacted = redactPngBytes(input, [{ x: 210, y: 350, width: 99, height: 99 }]);

    expect(readPixelRgba(redacted, 219, 359)).toEqual([0, 0, 0, 255]);
  });
});
