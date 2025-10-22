import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { JustDialScraper } from "./scraper";
import { scraperInputSchema, type LogEntry, type ScrapingStatus } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: '/api/ws'
  });

  // WebSocket connection handling
  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  // Broadcast to all connected WebSocket clients
  function broadcast(data: any) {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  }

  // Start scraping endpoint
  app.post('/api/scrape', async (req, res) => {
    try {
      const input = scraperInputSchema.parse(req.body);

      // Remove cookies from stored input for security (don't persist user session data)
      const inputForStorage = { ...input };
      delete (inputForStorage as any).cookies;

      // Create scraping result in storage
      const scrapingResult = await storage.createScrapingResult({
        input: inputForStorage,
        status: {
          status: 'scraping',
          progress: 0,
          extractedCount: 0,
          targetCount: input.maxItems,
          currentAction: 'Initializing...',
        },
        businesses: [],
        logs: [],
      });

      // Send initial response with scraping ID
      res.json({ 
        success: true, 
        id: scrapingResult.id,
        message: 'Scraping started' 
      });

      // Start scraping in background
      const scraper = new JustDialScraper(
        // Log callback
        (log: LogEntry) => {
          scrapingResult.logs.push(log);
          storage.updateScrapingResult(scrapingResult.id, { logs: scrapingResult.logs });
          broadcast({ type: 'log', id: scrapingResult.id, log });
        },
        // Progress callback
        (extracted: number, total: number, action: string) => {
          const progress = Math.min((extracted / total) * 100, 100);
          const status: ScrapingStatus = {
            status: 'scraping',
            progress,
            extractedCount: extracted,
            targetCount: total,
            currentAction: action,
          };
          storage.updateScrapingResult(scrapingResult.id, { status });
          broadcast({ type: 'progress', id: scrapingResult.id, status });
        }
      );

      // Run scraping
      scraper.scrape(input)
        .then(async (businesses) => {
          const status: ScrapingStatus = {
            status: 'complete',
            progress: 100,
            extractedCount: businesses.length,
            targetCount: input.maxItems,
          };
          
          await storage.updateScrapingResult(scrapingResult.id, {
            businesses,
            status,
            completedAt: new Date(),
          });

          broadcast({ 
            type: 'complete', 
            id: scrapingResult.id, 
            businesses,
            status 
          });
        })
        .catch(async (error) => {
          const status: ScrapingStatus = {
            status: 'error',
            progress: 0,
            extractedCount: 0,
            targetCount: input.maxItems,
            error: error instanceof Error ? error.message : String(error),
          };

          await storage.updateScrapingResult(scrapingResult.id, { status });

          broadcast({ 
            type: 'error', 
            id: scrapingResult.id, 
            status 
          });
        })
        .finally(() => {
          scraper.close();
        });

    } catch (error) {
      console.error('Scrape endpoint error:', error);
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Get scraping result by ID
  app.get('/api/scrape/:id', async (req, res) => {
    try {
      const result = await storage.getScrapingResult(req.params.id);
      if (!result) {
        return res.status(404).json({ error: 'Scraping result not found' });
      }
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  // Get all scraping results
  app.get('/api/scrape', async (req, res) => {
    try {
      const results = await storage.getAllScrapingResults();
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  return httpServer;
}
