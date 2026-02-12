import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Save, Loader2 } from 'lucide-react';
import ImageUpload from './ImageUpload';
import StainRegionSelector from './StainRegionSelector';
import AnalysisResults from './AnalysisResults';
import { analyzeBloodPattern } from '../lib/bpa/analyze';
import type { AnalysisOutput } from '../lib/bpa/types';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useSaveAnalysis } from '../hooks/useAnalysisHistory';
import { toast } from 'sonner';

export default function BpaWorkflow() {
  const { identity } = useInternetIdentity();
  const saveAnalysis = useSaveAnalysis();
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisOutput | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!identity;

  const handleImageLoad = (image: HTMLImageElement) => {
    setUploadedImage(image);
    setSelectedRegion(null);
    setAnalysisResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!uploadedImage) {
      setError('Please upload an image first');
      return;
    }

    if (!selectedRegion) {
      setError('Please select a stain region to analyze');
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      const result = await analyzeBloodPattern(uploadedImage, selectedRegion);
      setAnalysisResult(result);
    } catch (err: any) {
      setError(err.message || 'Analysis failed');
      setAnalysisResult(null);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!analysisResult) return;

    if (!isAuthenticated) {
      toast.error('Please log in to save analysis results');
      return;
    }

    try {
      await saveAnalysis.mutateAsync({
        imageId: `img_${Date.now()}`,
        metadata: JSON.stringify({
          timestamp: new Date().toISOString(),
          region: selectedRegion,
        }),
        expectedLifespan: 0,
        assessment: JSON.stringify({
          category: analysisResult.category,
          angle: analysisResult.angle,
          width: analysisResult.width,
          length: analysisResult.length,
          features: analysisResult.features,
          uncertaintyReason: analysisResult.uncertaintyReason,
        }),
      });
      toast.success('Analysis saved successfully');
    } catch (error) {
      console.error('Failed to save analysis:', error);
      toast.error('Failed to save analysis');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload Blood Spatter Image</CardTitle>
          <CardDescription>
            Select a JPG or PNG image of a blood spatter pattern for analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ImageUpload onImageLoad={handleImageLoad} />
        </CardContent>
      </Card>

      {uploadedImage && (
        <Card>
          <CardHeader>
            <CardTitle>Select Stain Region</CardTitle>
            <CardDescription>
              Draw a box around a single bloodstain for measurement and angle calculation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StainRegionSelector
              image={uploadedImage}
              onRegionSelect={setSelectedRegion}
            />
          </CardContent>
        </Card>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {uploadedImage && selectedRegion && !analysisResult && (
        <div className="flex justify-center">
          <Button
            onClick={handleAnalyze}
            disabled={analyzing}
            size="lg"
            className="min-w-[200px]"
          >
            {analyzing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze Pattern'
            )}
          </Button>
        </div>
      )}

      {analysisResult && (
        <>
          <AnalysisResults result={analysisResult} />
          
          <div className="flex justify-center gap-4">
            <Button
              onClick={handleSave}
              disabled={saveAnalysis.isPending || !isAuthenticated}
              variant="default"
              size="lg"
            >
              {saveAnalysis.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {isAuthenticated ? 'Save Analysis' : 'Login to Save'}
                </>
              )}
            </Button>
            <Button
              onClick={() => {
                setUploadedImage(null);
                setSelectedRegion(null);
                setAnalysisResult(null);
                setError(null);
              }}
              variant="outline"
              size="lg"
            >
              New Analysis
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
