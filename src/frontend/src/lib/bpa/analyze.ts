import { measureStain } from './measurements';
import { calculateAngle } from './angle';
import { extractFeatures } from './features';
import { categorizePattern } from './categorize';
import type { AnalysisOutput } from './types';

export async function analyzeBloodPattern(
  image: HTMLImageElement,
  region: { x: number; y: number; width: number; height: number }
): Promise<AnalysisOutput> {
  // Step 1: Measure the stain
  const measurement = measureStain(image, region);
  
  if (!measurement.valid) {
    throw new Error(measurement.reason || 'Failed to measure stain');
  }

  // Step 2: Calculate angle
  const angle = calculateAngle(measurement);

  // Step 3: Extract features
  const featureData = extractFeatures(image, region);

  // Step 4: Categorize pattern
  const categoryResult = categorizePattern(featureData);

  return {
    category: categoryResult.category,
    angle,
    width: measurement.width,
    length: measurement.length,
    features: categoryResult.features,
    uncertaintyReason: categoryResult.uncertaintyReason,
  };
}
