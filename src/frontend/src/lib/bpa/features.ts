import { getImageData } from '../image/loadImage';
import type { FeatureData } from './types';

export function extractFeatures(
  image: HTMLImageElement,
  region: { x: number; y: number; width: number; height: number }
): FeatureData {
  const imageData = getImageData(image, region);
  const { data, width, height } = imageData;

  // Threshold for detecting blood (darker pixels)
  const threshold = 150;
  const bloodPixels: { x: number; y: number }[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      
      if (brightness < threshold) {
        bloodPixels.push({ x, y });
      }
    }
  }

  // Calculate connected components (simplified - count clusters)
  const dropletCount = estimateDropletCount(bloodPixels, width, height);
  
  // Average droplet size
  const totalArea = bloodPixels.length;
  const avgDropletSize = dropletCount > 0 ? totalArea / dropletCount : 0;

  // Calculate elongation (aspect ratio of bounding box)
  let elongationRatio = 1.0;
  if (bloodPixels.length > 0) {
    const minX = Math.min(...bloodPixels.map(p => p.x));
    const maxX = Math.max(...bloodPixels.map(p => p.x));
    const minY = Math.min(...bloodPixels.map(p => p.y));
    const maxY = Math.max(...bloodPixels.map(p => p.y));
    
    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    elongationRatio = Math.max(w, h) / Math.min(w, h);
  }

  // Determine quality based on pixel count
  let quality: 'high' | 'medium' | 'low' = 'low';
  if (bloodPixels.length > 500) quality = 'high';
  else if (bloodPixels.length > 100) quality = 'medium';

  return {
    avgDropletSize,
    dropletCount,
    elongationRatio,
    quality,
  };
}

function estimateDropletCount(
  pixels: { x: number; y: number }[],
  width: number,
  height: number
): number {
  if (pixels.length === 0) return 0;

  // Simple clustering: divide area into grid and count occupied cells
  const gridSize = 10;
  const grid = new Set<string>();

  for (const pixel of pixels) {
    const gridX = Math.floor(pixel.x / gridSize);
    const gridY = Math.floor(pixel.y / gridSize);
    grid.add(`${gridX},${gridY}`);
  }

  // Estimate droplet count as a fraction of grid cells
  return Math.max(1, Math.floor(grid.size / 2));
}
