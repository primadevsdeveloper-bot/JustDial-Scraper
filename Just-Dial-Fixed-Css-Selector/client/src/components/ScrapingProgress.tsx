import { type ScrapingStatus } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Loader2, XCircle, Circle } from "lucide-react";

interface ScrapingProgressProps {
  status: ScrapingStatus;
}

export function ScrapingProgress({ status }: ScrapingProgressProps) {
  const getStatusIcon = () => {
    switch (status.status) {
      case 'idle':
        return <Circle className="w-4 h-4" />;
      case 'scraping':
        return <Loader2 className="w-4 h-4 animate-spin" />;
      case 'complete':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'error':
        return <XCircle className="w-4 h-4" />;
    }
  };

  const getStatusVariant = (): "default" | "secondary" | "destructive" => {
    switch (status.status) {
      case 'idle':
        return 'secondary';
      case 'scraping':
        return 'default';
      case 'complete':
        return 'default';
      case 'error':
        return 'destructive';
    }
  };

  const getStatusText = () => {
    switch (status.status) {
      case 'idle':
        return 'Idle';
      case 'scraping':
        return 'Scraping';
      case 'complete':
        return 'Complete';
      case 'error':
        return 'Error';
    }
  };

  const getStatusColor = () => {
    switch (status.status) {
      case 'complete':
        return 'bg-chart-2';
      default:
        return '';
    }
  };

  return (
    <Card data-testid="scraping-progress">
      <CardContent className="pt-6 space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant={getStatusVariant()} className="gap-2" data-testid="status-badge">
            {getStatusIcon()}
            {getStatusText()}
          </Badge>
          <span className="text-sm font-medium text-muted-foreground" data-testid="text-count">
            Extracted {status.extractedCount} of {status.targetCount}
          </span>
        </div>

        <div className="space-y-2">
          <Progress value={status.progress} className={getStatusColor()} data-testid="progress-bar" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span data-testid="text-percentage">{Math.round(status.progress)}%</span>
            {status.currentAction && (
              <span data-testid="text-current-action">{status.currentAction}</span>
            )}
          </div>
        </div>

        {status.error && (
          <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20" data-testid="error-message">
            <p className="text-sm text-destructive font-medium">{status.error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
