export interface AnalysisOutput {
  category: string;
  angle: number;
  width: number;
  length: number;
  features: FeatureSummary;
  uncertaintyReason?: string;
}

export interface FeatureSummary {
  dropletSizeRange: string;
  density: string;
  elongation: string;
}

export interface MeasurementResult {
  width: number;
  length: number;
  valid: boolean;
  reason?: string;
}

export interface FeatureData {
  avgDropletSize: number;
  dropletCount: number;
  elongationRatio: number;
  quality: 'high' | 'medium' | 'low';
}
