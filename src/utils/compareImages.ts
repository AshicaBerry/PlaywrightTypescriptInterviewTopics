/**
 * Pixel-level image comparison utility for Playwright tests
 */

import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

export interface ImageComparisonResult {
  identical: boolean;
  diffPixels: number;
  width: number;
  height: number;
}

export function comparePngBuffers(
  actual: Buffer,
  expected: Buffer,
  threshold = 0.1,
): ImageComparisonResult {
  const actualImage = PNG.sync.read(actual);
  const expectedImage = PNG.sync.read(expected);

  if (actualImage.width !== expectedImage.width || actualImage.height !== expectedImage.height) {
    throw new Error(
      `Image dimensions differ: ${actualImage.width}x${actualImage.height} vs ${expectedImage.width}x${expectedImage.height}`,
    );
  }

  const diff = new PNG({ width: actualImage.width, height: actualImage.height });
  const diffPixels = pixelmatch(
    actualImage.data,
    expectedImage.data,
    diff.data,
    actualImage.width,
    actualImage.height,
    { threshold },
  );

  return {
    identical: diffPixels === 0,
    diffPixels,
    width: actualImage.width,
    height: actualImage.height,
  };
}

export function identicalPngBuffers(actual: Buffer, expected: Buffer): boolean {
  return actual.equals(expected);
}
