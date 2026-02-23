import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Image as ImageIcon } from 'lucide-react';
import { DATASET_IMAGES, CATEGORY_LABELS, CATEGORY_DESCRIPTIONS, type BloodSpatterCategory } from '../lib/dataset/datasetManifest';

interface DatasetBrowserProps {
  onSelectImage: (imagePath: string) => void;
}

export default function DatasetBrowser({ onSelectImage }: DatasetBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState<BloodSpatterCategory | 'all'>('all');
  const [loadingImage, setLoadingImage] = useState<string | null>(null);

  const filteredImages = useMemo(() => {
    if (selectedCategory === 'all') {
      return DATASET_IMAGES;
    }
    return DATASET_IMAGES.filter(img => img.category === selectedCategory);
  }, [selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<BloodSpatterCategory, number> = {
      'passive': 0,
      'low-velocity': 0,
      'medium-velocity': 0,
      'high-velocity': 0,
      'cast-off': 0,
      'arterial': 0,
    };
    
    DATASET_IMAGES.forEach(img => {
      counts[img.category]++;
    });
    
    return counts;
  }, []);

  const handleImageClick = async (imagePath: string) => {
    setLoadingImage(imagePath);
    try {
      await onSelectImage(imagePath);
    } finally {
      setLoadingImage(null);
    }
  };

  return (
    <div className="space-y-4">
      <Tabs value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as BloodSpatterCategory | 'all')}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="all">
            All ({DATASET_IMAGES.length})
          </TabsTrigger>
          <TabsTrigger value="passive">
            Passive ({categoryCounts.passive})
          </TabsTrigger>
          <TabsTrigger value="low-velocity">
            Low ({categoryCounts['low-velocity']})
          </TabsTrigger>
          <TabsTrigger value="medium-velocity">
            Medium ({categoryCounts['medium-velocity']})
          </TabsTrigger>
          <TabsTrigger value="high-velocity">
            High ({categoryCounts['high-velocity']})
          </TabsTrigger>
          <TabsTrigger value="cast-off">
            Cast-Off ({categoryCounts['cast-off']})
          </TabsTrigger>
          <TabsTrigger value="arterial">
            Arterial ({categoryCounts.arterial})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-4">
          {selectedCategory !== 'all' && (
            <Card className="mb-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{CATEGORY_LABELS[selectedCategory as BloodSpatterCategory]}</CardTitle>
                <CardDescription className="text-sm">
                  {CATEGORY_DESCRIPTIONS[selectedCategory as BloodSpatterCategory]}
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          <ScrollArea className="h-[500px] rounded-md border p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredImages.map((image) => (
                <button
                  key={image.path}
                  onClick={() => handleImageClick(image.path)}
                  disabled={loadingImage === image.path}
                  className="group relative aspect-[4/3] overflow-hidden rounded-lg border-2 border-border hover:border-primary transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <img
                    src={image.path}
                    alt={`${CATEGORY_LABELS[image.category]} pattern`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {loadingImage === image.path ? (
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                    ) : (
                      <div className="text-center px-2">
                        <ImageIcon className="w-8 h-8 text-white mx-auto mb-2" />
                        <p className="text-white text-xs font-medium">Select Image</p>
                      </div>
                    )}
                  </div>
                  <Badge 
                    variant="secondary" 
                    className="absolute top-2 left-2 text-xs"
                  >
                    {CATEGORY_LABELS[image.category]}
                  </Badge>
                </button>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
