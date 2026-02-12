import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, History, AlertCircle } from 'lucide-react';
import { useGetUserAnalyses } from '../hooks/useAnalysisHistory';

export default function HistoryPanel() {
  const { data: analyses, isLoading, error } = useGetUserAnalyses();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load analysis history. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  if (!analyses || analyses.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No saved analyses yet</p>
            <p className="text-sm mt-2">Analyze a blood spatter pattern and save it to see it here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analysis History</CardTitle>
        <CardDescription>
          Your saved blood pattern analyses ({analyses.length} total)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Angle</TableHead>
                <TableHead>Dimensions</TableHead>
                <TableHead>Features</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analyses.map((analysis, index) => {
                let parsedAssessment;
                let parsedMetadata;
                
                try {
                  parsedAssessment = JSON.parse(analysis.assessment);
                  parsedMetadata = JSON.parse(analysis.metadata);
                } catch {
                  return null;
                }

                const timestamp = parsedMetadata.timestamp 
                  ? new Date(parsedMetadata.timestamp).toLocaleString()
                  : 'Unknown';

                return (
                  <TableRow key={index}>
                    <TableCell className="font-medium text-sm">
                      {timestamp}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {parsedAssessment.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {parsedAssessment.angle?.toFixed(1)}°
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {parsedAssessment.width?.toFixed(0)} × {parsedAssessment.length?.toFixed(0)} px
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                      {parsedAssessment.features?.dropletSizeRange}, {parsedAssessment.features?.density}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
