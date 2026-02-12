import { getImageData } from '../image/loadImage';
import type { MeasurementResult } from './types';

export function measureStain(
  image: HTMLImageElement,
  region: { x: number; y: number; width: number; height: number }
): MeasurementResult {
  // Validate region size
  if (region.width < 20 || region.height < 20) {
    return {
      width: 0,
      length: 0,
      valid: false,
      reason: 'Selected region is too small. Please select a larger area containing a single stain.',
    };
  }

  try {
    const imageData = getImageData(image, region);
    const { data, width, height } = imageData;

    // Find blood pixels (darker pixels, assuming blood is darker than background)
    const threshold = 150; // Adjust based on typical blood color
    const bloodPixels: { x: number; y: number }[] = [];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        
        // Blood typically has low brightness and reddish hue
        const brightness = (r + g + b) / 3;
        if (brightness < threshold) {
          bloodPixels.push({ x, y });
        }
      }
    }

    if (bloodPixels.length < 10) {
      return {
        width: 0,
        length: 0,
        valid: false,
        reason: 'No significant stain detected in the selected region. Try adjusting your selection.',
      };
    }

    // Calculate bounding box of blood pixels
    const minX = Math.min(...bloodPixels.map(p => p.x));
    const maxX = Math.max(...bloodPixels.map(p => p.x));
    const minY = Math.min(...bloodPixels.map(p => p.y));
    const maxY = Math.max(...bloodPixels.map(p => p.y));

    const stainWidth = maxX - minX + 1;
    const stainHeight = maxY - minY + 1;

    // Width is the shorter dimension, length is the longer
    const measuredWidth = Math.min(stainWidth, stainHeight);
    const measuredLength = Math.max(stainWidth, stainHeight);

    if (measuredLength < 5) {
      return {
        width: 0,
        length: 0,
        valid: false,
        reason: 'Stain is too small to measure accurately.',
      };
    }

    return {
      width: measuredWidth,
      length: measuredLength,
      valid: true,
    };
  } catch (error) {
    return {
      width: 0,
      length: 0,
      valid: false,
      reason: 'Failed to process image data.',
    };
  }
}
