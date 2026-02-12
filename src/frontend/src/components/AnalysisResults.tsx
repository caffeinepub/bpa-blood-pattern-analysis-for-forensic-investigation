import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Droplets, Ruler, TrendingUp } from 'lucide-react';
import type { AnalysisOutput } from '../lib/bpa/types';

interface AnalysisResultsProps {
  result: AnalysisOutput;
}

export default function AnalysisResults({ result }: AnalysisResultsProps) {
  const getCategoryColor = (category: string) => {
    if (category === 'Uncertain') return 'secondary';
    if (category.includes('High-velocity')) return 'destructive';
    if (category.includes('Medium-velocity')) return 'default';
    return 'outline';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Droplets className="w-5 h-5" />
            Analysis Results
          </CardTitle>
          <CardDescription>
            Bloodstain pattern classification and impact angle estimation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Spatter Type - Prominent Display */}
          <div className="bg-muted/50 rounded-lg p-4 border">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Blood Spatter Type</h3>
            <Badge variant={getCategoryColor(result.category)} className="text-lg px-5 py-2">
              {result.category}
            </Badge>
          </div>

          <Separator />

          {/* Angle Measurements */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="w-4 h-4" />
                <span>Impact Angle</span>
              </div>
              <p className="text-2xl font-bold">{result.angle.toFixed(1)}°</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Ruler className="w-4 h-4" />
                <span>Width</span>
              </div>
              <p className="text-2xl font-bold">{result.width.toFixed(1)} px</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Ruler className="w-4 h-4" />
                <span>Length</span>
              </div>
              <p className="text-2xl font-bold">{result.length.toFixed(1)} px</p>
            </div>
          </div>

          <Separator />

          {/* Feature Summary */}
          <div>
            <h3 className="text-sm font-medium mb-3">Feature Analysis</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Droplet Size Range:</span>
                <span className="font-medium">{result.features.dropletSizeRange}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Density:</span>
                <span className="font-medium">{result.features.density}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Elongation:</span>
                <span className="font-medium">{result.features.elongation}</span>
              </div>
            </div>
          </div>

          {/* Uncertainty Warning */}
          {result.uncertaintyReason && (
            <>
              <Separator />
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Analysis Uncertainty</AlertTitle>
                <AlertDescription>{result.uncertaintyReason}</AlertDescription>
              </Alert>
            </>
          )}
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription className="text-xs">
          <strong>Disclaimer:</strong> This tool provides heuristic analysis for educational and investigative purposes only. 
          Results should be verified by qualified forensic experts and are not admissible as conclusive evidence in court.
        </AlertDescription>
      </Alert>
    </div>
  );
}
