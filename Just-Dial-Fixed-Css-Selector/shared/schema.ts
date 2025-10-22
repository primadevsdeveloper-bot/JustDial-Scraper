import { z } from "zod";

// Scraper Input Schema
export const scraperInputSchema = z.object({
  location: z.string().min(1, "Location is required"),
  search: z.string().min(1, "Search term is required"),
  maxItems: z.number().int().min(1).max(1000),
  headless: z.boolean().default(true),
  cookies: z.string().optional(), // JSON string of browser cookies
});

export type ScraperInput = z.infer<typeof scraperInputSchema>;

// Business Data Schema - Complete output matching Apify scraper
export const businessDataSchema = z.object({
  // Core Business Information
  name: z.string().optional(),
  docid: z.string().optional(),
  compRating: z.string().optional(),
  totalReviews: z.string().optional(),
  verified: z.string().optional(),
  
  // Contact Information
  VNumber: z.string().optional(),
  wpnumber: z.array(z.string()).optional(),
  weburl: z.string().optional(),
  email: z.string().optional(),
  contactperson: z.string().optional(),
  altphone: z.array(z.string()).optional(),
  
  // URLs & Links
  jdurl: z.string().optional(),
  profile_url: z.string().optional(),
  shared_url: z.string().optional(),
  social_links: z.object({
    facebook: z.string().optional(),
    twitter: z.string().optional(),
    instagram: z.string().optional(),
    linkedin: z.string().optional(),
  }).optional(),
  
  // Location Data
  NewAddress: z.string().optional(),
  area: z.string().optional(),
  locality: z.string().optional(),
  city: z.string().optional(),
  pincode: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  lat: z.string().optional(),
  lon: z.string().optional(),
  distance: z.string().optional(),
  landmark: z.string().optional(),
  
  // Business Classification
  businessType: z.string().optional(),
  vertical_name: z.string().optional(),
  category: z.string().optional(),
  subcategory: z.string().optional(),
  nwtaglin: z.array(z.string()).optional(),
  top_categories: z.array(z.string()).optional(),
  
  // Operating Information
  opstring_status: z.string().optional(),
  opstring_timing: z.string().optional(),
  opennow: z.number().optional(),
  business_hours: z.object({
    monday: z.string().optional(),
    tuesday: z.string().optional(),
    wednesday: z.string().optional(),
    thursday: z.string().optional(),
    friday: z.string().optional(),
    saturday: z.string().optional(),
    sunday: z.string().optional(),
  }).optional(),
  
  // Media Content
  thumbnail: z.string().optional(),
  logo: z.string().optional(),
  dimages: z.array(z.string()).optional(),
  photocnt: z.string().optional(),
  checkin_image: z.string().optional(),
  video: z.string().optional(),
  video_url: z.string().optional(),
  
  // Reviews & Ratings
  totJdReviews: z.string().optional(),
  rate_color: z.string().optional(),
  rating_breakdown: z.object({
    quality: z.string().optional(),
    price: z.string().optional(),
    service: z.string().optional(),
    delivery: z.string().optional(),
  }).optional(),
  tags: z.array(z.any()).optional(),
  review_summary: z.string().optional(),
  
  // Business Metadata
  guarantee: z.string().optional(),
  paidStatus: z.number().optional(),
  cancall: z.number().optional(),
  services: z.string().optional(),
  amenities: z.string().optional(),
  facilities: z.string().optional(),
  established_year: z.string().optional(),
  experience: z.string().optional(),
  brand_name: z.string().optional(),
  company_name: z.string().optional(),
  gst_number: z.string().optional(),
  cin_number: z.string().optional(),
  
  // Payment & Pricing
  payment_modes: z.array(z.string()).optional(),
  price_range: z.string().optional(),
  offers: z.array(z.string()).optional(),
  discount_offer: z.string().optional(),
  
  // Response Analytics
  response_rate: z.any().optional(),
  response_time: z.string().optional(),
  enquiry_count: z.string().optional(),
  lead_response_rate: z.string().optional(),
  
  // Additional Information
  scd: z.string().optional(),
  card_info: z.array(z.any()).optional(),
  loccity: z.string().optional(),
  isAd: z.boolean().optional(),
  success: z.boolean().optional(),
  rank: z.number().optional(),
  position: z.number().optional(),
  featured: z.boolean().optional(),
  
  // SEO & Meta
  meta_title: z.string().optional(),
  meta_description: z.string().optional(),
  keywords: z.array(z.string()).optional(),
});

export type BusinessData = z.infer<typeof businessDataSchema>;

// Scraping Status Schema
export const scrapingStatusSchema = z.object({
  status: z.enum(['idle', 'scraping', 'complete', 'error']),
  progress: z.number().min(0).max(100),
  extractedCount: z.number(),
  targetCount: z.number(),
  currentAction: z.string().optional(),
  error: z.string().optional(),
});

export type ScrapingStatus = z.infer<typeof scrapingStatusSchema>;

// Log Entry Schema
export const logEntrySchema = z.object({
  timestamp: z.string(),
  level: z.enum(['INFO', 'DEBUG', 'ERROR', 'WARN']),
  message: z.string(),
});

export type LogEntry = z.infer<typeof logEntrySchema>;

// Scraping Result Schema
export const scrapingResultSchema = z.object({
  id: z.string(),
  input: scraperInputSchema,
  status: scrapingStatusSchema,
  businesses: z.array(businessDataSchema),
  logs: z.array(logEntrySchema),
  createdAt: z.date(),
  completedAt: z.date().optional(),
});

export type ScrapingResult = z.infer<typeof scrapingResultSchema>;
export type InsertScrapingResult = Omit<ScrapingResult, 'id' | 'createdAt'>;
