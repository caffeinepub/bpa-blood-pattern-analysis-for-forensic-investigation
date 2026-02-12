import { useRef, useEffect, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

interface StainRegionSelectorProps {
  image: HTMLImageElement;
  onRegionSelect: (region: { x: number; y: number; width: number; height: number } | null) => void;
}

export default function StainRegionSelector({ image, onRegionSelect }: StainRegionSelectorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [currentRegion, setCurrentRegion] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match container while maintaining aspect ratio
    const maxWidth = canvas.parentElement?.clientWidth || 800;
    const maxHeight = 600;
    const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
    
    canvas.width = image.width * scale;
    canvas.height = image.height * scale;

    // Draw image
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    // Draw selection box if exists
    if (currentRegion) {
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(currentRegion.x, currentRegion.y, currentRegion.width, currentRegion.height);
      
      // Fill with semi-transparent overlay
      ctx.fillStyle = 'rgba(220, 38, 38, 0.1)';
      ctx.fillRect(currentRegion.x, currentRegion.y, currentRegion.width, currentRegion.height);
    }
  }, [image, currentRegion]);

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getCanvasCoordinates(e);
    setIsDrawing(true);
    setStartPos(pos);
    setCurrentRegion(null);
    onRegionSelect(null);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPos) return;

    const pos = getCanvasCoordinates(e);
    const region = {
      x: Math.min(startPos.x, pos.x),
      y: Math.min(startPos.y, pos.y),
      width: Math.abs(pos.x - startPos.x),
      height: Math.abs(pos.y - startPos.y),
    };

    setCurrentRegion(region);
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    
    setIsDrawing(false);
    
    if (currentRegion && currentRegion.width > 10 && currentRegion.height > 10) {
      // Convert canvas coordinates to image coordinates
      const canvas = canvasRef.current;
      if (!canvas) return;

      const scaleX = image.width / canvas.width;
      const scaleY = image.height / canvas.height;

      const imageRegion = {
        x: Math.round(currentRegion.x * scaleX),
        y: Math.round(currentRegion.y * scaleY),
        width: Math.round(currentRegion.width * scaleX),
        height: Math.round(currentRegion.height * scaleY),
      };

      onRegionSelect(imageRegion);
    } else {
      setCurrentRegion(null);
      onRegionSelect(null);
    }
  };

  return (
    <div className="space-y-4">
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Click and drag to select a single bloodstain for measurement. The selection will be used to calculate the impact angle.
        </AlertDescription>
      </Alert>

      <div className="border rounded-lg overflow-hidden bg-muted/20">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="cursor-crosshair w-full"
          style={{ display: 'block' }}
        />
      </div>

      {currentRegion && (
        <p className="text-sm text-muted-foreground text-center">
          Selection: {Math.round(currentRegion.width)} × {Math.round(currentRegion.height)} pixels
        </p>
      )}
    </div>
  );
}
