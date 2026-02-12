import type { MeasurementResult } from './types';

export function calculateAngle(measurement: MeasurementResult): number {
  if (!measurement.valid || measurement.length === 0) {
    throw new Error(measurement.reason || 'Invalid measurement');
  }

  const ratio = measurement.width / measurement.length;

  // Clamp ratio to valid range for arcsin [0, 1]
  const clampedRatio = Math.min(Math.max(ratio, 0), 1);

  // Calculate angle in radians, then convert to degrees
  const angleRadians = Math.asin(clampedRatio);
  const angleDegrees = (angleRadians * 180) / Math.PI;

  return angleDegrees;
}
