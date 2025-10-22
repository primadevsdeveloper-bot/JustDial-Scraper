import { useEffect, useRef } from "react";
import { type LogEntry } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal } from "lucide-react";

interface LogsDisplayProps {
  logs: LogEntry[];
}

export function LogsDisplay({ logs }: LogsDisplayProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLevelColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'INFO':
        return 'text-chart-1';
      case 'DEBUG':
        return 'text-muted-foreground';
      case 'ERROR':
        return 'text-destructive';
      case 'WARN':
        return 'text-chart-3';
    }
  };

  return (
    <Card className="shadow-xl" data-testid="logs-display">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5" />
          <CardTitle className="text-lg font-medium">Scraping Logs</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] rounded-md bg-muted/30 p-4" ref={scrollRef}>
          {logs.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-sm text-muted-foreground">No logs yet. Start scraping to see logs.</p>
            </div>
          ) : (
            <div className="space-y-1 font-mono text-xs">
              {logs.map((log, index) => (
                <div key={index} className="flex gap-3" data-testid={`log-entry-${index}`}>
                  <span className="text-muted-foreground shrink-0">{log.timestamp}</span>
                  <span className={`font-medium shrink-0 ${getLevelColor(log.level)}`}>
                    {log.level}:
                  </span>
                  <span className="text-foreground">{log.message}</span>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
