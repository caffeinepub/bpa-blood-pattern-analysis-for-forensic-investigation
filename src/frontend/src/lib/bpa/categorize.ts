import type { FeatureData, FeatureSummary } from './types';

export interface CategoryResult {
  category: string;
  features: FeatureSummary;
  uncertaintyReason?: string;
}

export function categorizePattern(featureData: FeatureData): CategoryResult {
  const { avgDropletSize, dropletCount, elongationRatio, quality } = featureData;

  // Check quality first
  if (quality === 'low') {
    return {
      category: 'Uncertain',
      features: {
        dropletSizeRange: 'Insufficient data',
        density: 'Low quality',
        elongation: 'Cannot determine',
      },
      uncertaintyReason: 'Image quality or selection is insufficient for reliable categorization. Please ensure the selected region contains clear bloodstain patterns.',
    };
  }

  // Categorization heuristics based on droplet size and density
  let category = 'Uncertain';
  let dropletSizeRange = '';
  let density = '';
  let elongation = '';

  // Droplet size classification
  if (avgDropletSize > 200) {
    dropletSizeRange = 'Large (>200 px²)';
  } else if (avgDropletSize > 50) {
    dropletSizeRange = 'Medium (50-200 px²)';
  } else {
    dropletSizeRange = 'Small (<50 px²)';
  }

  // Density classification
  if (dropletCount > 20) {
    density = 'High density';
  } else if (dropletCount > 5) {
    density = 'Medium density';
  } else {
    density = 'Low density';
  }

  // Elongation classification
  if (elongationRatio > 3) {
    elongation = 'Highly elongated';
  } else if (elongationRatio > 1.5) {
    elongation = 'Moderately elongated';
  } else {
    elongation = 'Circular';
  }

  // Category determination
  if (avgDropletSize > 200 && dropletCount < 5) {
    category = 'Passive/Drip';
  } else if (avgDropletSize > 100 && dropletCount < 15 && elongationRatio > 2) {
    category = 'Low-velocity Impact';
  } else if (avgDropletSize > 30 && avgDropletSize < 150 && dropletCount > 10) {
    category = 'Medium-velocity Impact';
  } else if (avgDropletSize < 50 && dropletCount > 20) {
    category = 'High-velocity/Mist';
  } else if (elongationRatio > 3 && dropletCount > 5) {
    category = 'Cast-off/Arterial-like';
  } else if (quality === 'medium') {
    category = 'Uncertain';
  }

  const uncertaintyReason = category === 'Uncertain' 
    ? 'Pattern characteristics do not clearly match predefined categories. Consider selecting a different region or consulting a forensic expert.'
    : undefined;

  return {
    category,
    features: {
      dropletSizeRange,
      density,
      elongation,
    },
    uncertaintyReason,
  };
}
