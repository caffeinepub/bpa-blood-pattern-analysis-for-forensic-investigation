import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, Save, Loader2, Upload, Database } from 'lucide-react';
import ImageUpload from './ImageUpload';
import DatasetBrowser from './DatasetBrowser';
import StainRegionSelector from './StainRegionSelector';
import AnalysisResults from './AnalysisResults';
import { analyzeBloodPattern } from '../lib/bpa/analyze';
import { loadImageFromUrl } from '../lib/image/loadImage';
import type { AnalysisOutput } from '../lib/bpa/types';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useSaveAnalysis } from '../hooks/useAnalysisHistory';
import { toast } from 'sonner';

type ImageSourceMode = 'upload' | 'dataset';

export default function BpaWorkflow() {
  const { identity } = useInternetIdentity();
  const saveAnalysis = useSaveAnalysis();
  const [sourceMode, setSourceMode] = useState<ImageSourceMode>('upload');
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisOutput | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingDatasetImage, setLoadingDatasetImage] = useState(false);

  const isAuthenticated = !!identity;

  const handleImageLoad = (image: HTMLImageElement) => {
    setUploadedImage(image);
    setSelectedRegion(null);
    setAnalysisResult(null);
    setError(null);
  };

  const handleDatasetImageSelect = async (imagePath: string) => {
    setLoadingDatasetImage(true);
    setError(null);
    
    try {
      const image = await loadImageFromUrl(imagePath);
      handleImageLoad(image);
      toast.success('Dataset image loaded successfully');
    } catch (err: any) {
      setError(err.message || 'Failed to load dataset image');
      toast.error('Failed to load dataset image');
    } finally {
      setLoadingDatasetImage(false);
    }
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
          source: sourceMode,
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

  const handleNewAnalysis = () => {
    setUploadedImage(null);
    setSelectedRegion(null);
    setAnalysisResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Select Image Source</CardTitle>
          <CardDescription>
            Choose to upload your own image or select from our dataset of 200 blood spatter patterns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={sourceMode} onValueChange={(v) => setSourceMode(v as ImageSourceMode)}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="upload" className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Upload Image
              </TabsTrigger>
              <TabsTrigger value="dataset" className="flex items-center gap-2">
                <Database className="w-4 h-4" />
                Select from Dataset
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload">
              <ImageUpload onImageLoad={handleImageLoad} />
            </TabsContent>

            <TabsContent value="dataset">
              {loadingDatasetImage ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  <span className="ml-3 text-muted-foreground">Loading image...</span>
                </div>
              ) : (
                <DatasetBrowser onSelectImage={handleDatasetImageSelect} />
              )}
            </TabsContent>
          </Tabs>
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
              onClick={handleNewAnalysis}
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
