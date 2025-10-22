import { type ScrapingResult, type InsertScrapingResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Scraping Results
  getScrapingResult(id: string): Promise<ScrapingResult | undefined>;
  createScrapingResult(result: InsertScrapingResult): Promise<ScrapingResult>;
  updateScrapingResult(id: string, result: Partial<ScrapingResult>): Promise<ScrapingResult | undefined>;
  getAllScrapingResults(): Promise<ScrapingResult[]>;
}

export class MemStorage implements IStorage {
  private scrapingResults: Map<string, ScrapingResult>;

  constructor() {
    this.scrapingResults = new Map();
  }

  async getScrapingResult(id: string): Promise<ScrapingResult | undefined> {
    return this.scrapingResults.get(id);
  }

  async createScrapingResult(insertResult: InsertScrapingResult): Promise<ScrapingResult> {
    const id = randomUUID();
    const result: ScrapingResult = {
      ...insertResult,
      id,
      createdAt: new Date(),
    };
    this.scrapingResults.set(id, result);
    return result;
  }

  async updateScrapingResult(id: string, updates: Partial<ScrapingResult>): Promise<ScrapingResult | undefined> {
    const existing = this.scrapingResults.get(id);
    if (!existing) return undefined;

    const updated: ScrapingResult = { ...existing, ...updates };
    this.scrapingResults.set(id, updated);
    return updated;
  }

  async getAllScrapingResults(): Promise<ScrapingResult[]> {
    return Array.from(this.scrapingResults.values());
  }
}

export const storage = new MemStorage();
