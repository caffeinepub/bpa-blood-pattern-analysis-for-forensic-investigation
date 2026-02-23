export type BloodSpatterCategory = 
  | 'passive'
  | 'low-velocity'
  | 'medium-velocity'
  | 'high-velocity'
  | 'cast-off'
  | 'arterial';

export interface DatasetImage {
  filename: string;
  category: BloodSpatterCategory;
  path: string;
}

const generateDatasetImages = (): DatasetImage[] => {
  const images: DatasetImage[] = [];
  
  // Passive drip patterns (15 images - only 15 available in assets)
  for (let i = 1; i <= 15; i++) {
    images.push({
      filename: `dataset-passive-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
      category: 'passive',
      path: `/assets/generated/dataset-passive-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
    });
  }
  
  // Low-velocity impact patterns (20 images)
  for (let i = 1; i <= 20; i++) {
    images.push({
      filename: `dataset-low-velocity-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
      category: 'low-velocity',
      path: `/assets/generated/dataset-low-velocity-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
    });
  }
  
  // Medium-velocity impact patterns (50 images)
  for (let i = 1; i <= 50; i++) {
    images.push({
      filename: `dataset-medium-velocity-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
      category: 'medium-velocity',
      path: `/assets/generated/dataset-medium-velocity-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
    });
  }
  
  // High-velocity mist patterns (30 images)
  for (let i = 1; i <= 30; i++) {
    images.push({
      filename: `dataset-high-velocity-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
      category: 'high-velocity',
      path: `/assets/generated/dataset-high-velocity-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
    });
  }
  
  // Cast-off patterns (20 images)
  for (let i = 1; i <= 20; i++) {
    images.push({
      filename: `dataset-cast-off-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
      category: 'cast-off',
      path: `/assets/generated/dataset-cast-off-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
    });
  }
  
  // Arterial spray patterns (35 images - extended to reach 170 total)
  for (let i = 1; i <= 35; i++) {
    images.push({
      filename: `dataset-arterial-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
      category: 'arterial',
      path: `/assets/generated/dataset-arterial-${String(i).padStart(3, '0')}.dim_800x600.jpg`,
    });
  }
  
  return images;
};

export const DATASET_IMAGES = generateDatasetImages();

export const CATEGORY_LABELS: Record<BloodSpatterCategory, string> = {
  'passive': 'Passive Drip',
  'low-velocity': 'Low Velocity',
  'medium-velocity': 'Medium Velocity',
  'high-velocity': 'High Velocity',
  'cast-off': 'Cast-Off',
  'arterial': 'Arterial Spray',
};

export const CATEGORY_DESCRIPTIONS: Record<BloodSpatterCategory, string> = {
  'passive': 'Gravity-driven blood drops from a stationary source',
  'low-velocity': 'Impact patterns from low-force events (< 5 ft/s)',
  'medium-velocity': 'Impact patterns from medium-force events (5-25 ft/s)',
  'high-velocity': 'Fine mist patterns from high-force events (> 100 ft/s)',
  'cast-off': 'Linear patterns from swinging motion',
  'arterial': 'Spurting patterns from arterial damage',
};
