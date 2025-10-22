import { useState, useCallback } from "react";
import { ScraperForm } from "@/components/ScraperForm";
import { ScrapingProgress } from "@/components/ScrapingProgress";
import { LogsDisplay } from "@/components/LogsDisplay";
import { ResultsTable } from "@/components/ResultsTable";
import { ExportButtons } from "@/components/ExportButtons";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  type ScraperInput,
  type ScrapingStatus,
  type BusinessData,
  type LogEntry,
} from "@shared/schema";
import { Database } from "lucide-react";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [currentScrapingId, setCurrentScrapingId] = useState<string | null>(null);
  const [status, setStatus] = useState<ScrapingStatus>({
    status: 'idle',
    progress: 0,
    extractedCount: 0,
    targetCount: 0,
  });
  const [businesses, setBusinesses] = useState<BusinessData[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const { toast } = useToast();

  const handleWebSocketMessage = useCallback((message: any) => {
    if (!currentScrapingId || message.id !== currentScrapingId) return;

    switch (message.type) {
      case 'log':
        setLogs((prev) => [...prev, message.log]);
        break;

      case 'progress':
        setStatus(message.status);
        break;

      case 'complete':
        setStatus(message.status);
        setBusinesses(message.businesses || []);
        setIsLoading(false);
        toast({
          title: "Scraping Complete!",
          description: `Successfully extracted ${message.businesses?.length || 0} businesses.`,
        });
        break;

      case 'error':
        setStatus(message.status);
        setIsLoading(false);
        toast({
          title: "Scraping Failed",
          description: message.status?.error || "An error occurred during scraping.",
          variant: "destructive",
        });
        break;
    }
  }, [currentScrapingId, toast]);

  useWebSocket(handleWebSocketMessage);

  const handleSubmit = async (data: ScraperInput) => {
    setIsLoading(true);
    setStatus({
      status: 'scraping',
      progress: 0,
      extractedCount: 0,
      targetCount: data.maxItems,
      currentAction: 'Initializing...',
    });
    setBusinesses([]);
    setLogs([
      {
        timestamp: new Date().toISOString(),
        level: 'INFO',
        message: `Starting scrape for ${data.search} in ${data.location}`,
      },
    ]);

    try {
      const response = await apiRequest<{ success: boolean; id: string; message: string }>(
        'POST',
        '/api/scrape',
        data
      );

      if (response.success && response.id) {
        setCurrentScrapingId(response.id);
        toast({
          title: "Scraping Started",
          description: "Real-time updates will appear below.",
        });
      } else {
        throw new Error('Failed to start scraping');
      }
    } catch (error) {
      console.error('Error starting scrape:', error);
      setIsLoading(false);
      setStatus({
        status: 'error',
        progress: 0,
        extractedCount: 0,
        targetCount: data.maxItems,
        error: error instanceof Error ? error.message : 'Failed to start scraping',
      });
      toast({
        title: "Error",
        description: "Failed to start scraping. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b border-border sticky top-0 bg-background z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-semibold">JustDial Business Lead Extractor</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <ScraperForm onSubmit={handleSubmit} isLoading={isLoading} />
            {status.status !== 'idle' && <ScrapingProgress status={status} />}
          </div>

          <div className="lg:col-span-2 space-y-6">
            <LogsDisplay logs={logs} />
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold">Results</h2>
            <ExportButtons businesses={businesses} />
          </div>
          <ResultsTable businesses={businesses} />
        </div>
      </main>
    </div>
  );
}
