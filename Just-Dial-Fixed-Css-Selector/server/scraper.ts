import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { type Browser, type Page } from 'puppeteer';
import { type ScraperInput, type BusinessData, type LogEntry } from '@shared/schema';
import { execSync } from 'child_process';

puppeteer.use(StealthPlugin());

// Dynamically find system Chromium
function getChromiumPath(): string | undefined {
  try {
    // Try multiple common Chromium paths
    const commands = [
      'which chromium',
      'which chromium-browser', 
      'which google-chrome',
      'which google-chrome-stable',
    ];
    
    for (const cmd of commands) {
      try {
        const path = execSync(cmd, { encoding: 'utf-8' }).trim();
        if (path) return path;
      } catch {
        // Continue to next command
      }
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export class JustDialScraper {
  private browser: Browser | null = null;
  private onLog?: (log: LogEntry) => void;
  private onProgress?: (extracted: number, total: number, action: string) => void;

  constructor(
    onLog?: (log: LogEntry) => void,
    onProgress?: (extracted: number, total: number, action: string) => void
  ) {
    this.onLog = onLog;
    this.onProgress = onProgress;
  }

  private log(level: LogEntry['level'], message: string) {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
    };
    if (this.onLog) {
      this.onLog(logEntry);
    }
    console.log(`[${level}] ${message}`);
  }

  private updateProgress(extracted: number, total: number, action: string) {
    if (this.onProgress) {
      this.onProgress(extracted, total, action);
    }
  }

  async scrape(input: ScraperInput): Promise<BusinessData[]> {
    try {
      this.log('INFO', `Starting scrape for ${input.search} in ${input.location}`);
      this.log('INFO', `Target: ${input.maxItems} items, Headless: ${input.headless}`);

      // Launch browser
      const chromiumPath = getChromiumPath();
      this.log('INFO', `Using Chromium from: ${chromiumPath || 'bundled'}`);
      
      this.browser = await puppeteer.launch({
        headless: input.headless,
        executablePath: chromiumPath,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--window-size=1920,1080',
          '--disable-blink-features=AutomationControlled',
          '--disable-features=IsolateOrigins,site-per-process',
          '--flag-switches-begin --disable-site-isolation-trials --flag-switches-end',
          '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          '--disable-infobars',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor',
        ],
        ignoreDefaultArgs: ['--enable-automation'],
      });

      this.log('INFO', 'Browser launched successfully');

      const page = await this.browser.newPage();
      
      // Set realistic user agent with randomization
      const userAgents = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      ];
      const randomUserAgent = userAgents[Math.floor(Math.random() * userAgents.length)];
      await page.setUserAgent(randomUserAgent);
      
      // Set viewport with slight randomization
      const viewportWidth = 1920 + Math.floor(Math.random() * 100);
      const viewportHeight = 1080 + Math.floor(Math.random() * 100);
      await page.setViewport({ width: viewportWidth, height: viewportHeight });
      
      // Set additional headers to appear more like a real browser
      await page.setExtraHTTPHeaders({
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Cache-Control': 'max-age=0',
      });
      
      // Override navigator.webdriver and other automation indicators
      await page.evaluateOnNewDocument(() => {
        // Hide webdriver property
        Object.defineProperty(navigator, 'webdriver', {
          get: () => undefined,
        });
        
        // Add chrome object to appear as regular Chrome
        (window as any).chrome = {
          runtime: {},
          loadTimes: function() {},
          csi: function() {},
          app: {},
        };
        
        // Override permissions API
        const originalQuery = window.navigator.permissions.query;
        window.navigator.permissions.query = (parameters: any) => (
          parameters.name === 'notifications' ?
            Promise.resolve({ state: Notification.permission } as PermissionStatus) :
            originalQuery(parameters)
        );
        
        // Override plugin length
        Object.defineProperty(navigator, 'plugins', {
          get: () => [1, 2, 3, 4, 5],
        });
        
        // Override language
        Object.defineProperty(navigator, 'languages', {
          get: () => ['en-US', 'en'],
        });
        
        // Mock battery API
        (navigator as any).getBattery = () => {
          return Promise.resolve({
            charging: true,
            chargingTime: 0,
            dischargingTime: Infinity,
            level: 1,
          });
        };
      });

      // Set cookies if provided (with validation and normalization)
      if (input.cookies) {
        try {
          this.log('INFO', 'Parsing and validating browser cookies...');
          let cookiesArray = JSON.parse(input.cookies);
          
          // Normalize cookies to Puppeteer format
          const normalizedCookies = cookiesArray.map((cookie: any) => {
            const normalized: any = {
              name: cookie.name || cookie.key,
              value: cookie.value,
              domain: cookie.domain || '.justdial.com',
              path: cookie.path || '/',
            };
            
            // Add optional fields if present
            if (cookie.expires !== undefined && cookie.expires !== null) {
              normalized.expires = typeof cookie.expires === 'number' ? cookie.expires : Date.parse(cookie.expires) / 1000;
            }
            if (cookie.httpOnly !== undefined) normalized.httpOnly = cookie.httpOnly;
            if (cookie.secure !== undefined) normalized.secure = cookie.secure;
            if (cookie.sameSite && ['Strict', 'Lax', 'None'].includes(cookie.sameSite)) {
              normalized.sameSite = cookie.sameSite;
            }
            
            return normalized;
          });
          
          this.log('INFO', `Setting ${normalizedCookies.length} cookies in browser...`);
          await page.setCookie(...normalizedCookies);
          this.log('INFO', 'Cookies successfully set');
        } catch (error) {
          this.log('WARN', `Failed to set cookies: ${error instanceof Error ? error.message : String(error)}`);
          this.log('WARN', 'Continuing without cookies. Make sure cookies are in valid JSON format.');
        }
      }
      
      // First visit homepage to appear more natural
      this.log('INFO', 'Visiting JustDial homepage...');
      await page.goto('https://www.justdial.com', { waitUntil: 'domcontentloaded', timeout: 60000 });
      
      // Add random delay to mimic human behavior
      const delay1 = Math.floor(Math.random() * 3000) + 2000; // 2-5 seconds
      this.log('DEBUG', `Waiting ${delay1}ms before search...`);
      await new Promise(resolve => setTimeout(resolve, delay1));
      
      // Simulate human-like mouse movement
      await page.mouse.move(100, 100);
      await page.mouse.move(500, 300);
      
      // Navigate to search results page
      this.log('INFO', 'Navigating to JustDial search results...');
      const searchUrl = `https://www.justdial.com/${input.location}/${input.search.replace(/\s+/g, '-')}`;
      this.log('INFO', `Search URL: ${searchUrl}`);
      
      await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
      
      this.log('INFO', 'Waiting for results to load...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Save page HTML and screenshot for debugging
      const html = await page.content();
      const title = await page.title();
      this.log('DEBUG', `Page HTML length: ${html.length} characters`);
      this.log('DEBUG', `Page title: ${title}`);
      
      // Take screenshot for debugging
      try {
        await page.screenshot({ path: '/tmp/justdial-debug.png', fullPage: false });
        this.log('DEBUG', 'Screenshot saved to /tmp/justdial-debug.png');
      } catch (e) {
        this.log('DEBUG', 'Could not save screenshot');
      }

      this.log('INFO', 'Search completed, extracting businesses...');

      // Extract businesses with scrolling
      const businesses = await this.extractBusinesses(page, input.maxItems);

      this.log('INFO', `Successfully extracted ${businesses.length} businesses`);

      await this.browser.close();
      this.browser = null;

      return businesses;
    } catch (error) {
      this.log('ERROR', `Scraping failed: ${error instanceof Error ? error.message : String(error)}`);
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
      }
      throw error;
    }
  }

  private async extractBusinesses(page: Page, maxItems: number): Promise<BusinessData[]> {
    const businesses: BusinessData[] = [];
    let previousCount = 0;
    let scrollAttempts = 0;
    const maxScrollAttempts = 50;

    while (businesses.length < maxItems && scrollAttempts < maxScrollAttempts) {
      // Extract business data from current view
      const newBusinesses = await page.evaluate(() => {
        const results: any[] = [];
        
        // Debug: Log what we're finding
        console.log('=== DEBUG: Looking for business listings ===');
        
        // Try multiple container selectors - JustDial 2025 updated structure
        // Based on actual HTML: <div class="resultbox_textbox">
        const possibleSelectors = [
          '.resultbox_textbox',      // Current JustDial 2025 structure
          'div.resultbox_textbox',
          'li.cntanr',               // Old structure
          '.resultbox',              // Previous structure
          '.store-details',
          '.list-store',
          'li[id^="li_"]',
          'article',                 // HTML5 semantic
          '[class*="resultbox"]',    // Any class containing "resultbox"
          '[class*="listing"]',      // Any class containing "listing"
          '[class*="result"]',       // Any class containing "result"
          '[class*="card"]',         // Any class containing "card"
          'section[class*="business"]',
          'div[class*="business-card"]',
        ];
        
        let listingCards: Element[] = [];
        
        // Try each selector and use the one that finds the most elements
        for (const selector of possibleSelectors) {
          const elements = Array.from(document.querySelectorAll(selector));
          console.log(`${selector}: ${elements.length} elements`);
          if (elements.length > listingCards.length) {
            listingCards = elements;
          }
        }
        
        console.log('Total listing cards found:', listingCards.length);
        
        listingCards.forEach((card) => {
          try {
            const business: any = {};

            // Extract name - Based on actual HTML: <h2 class="resultbox_title"><a title="Business Name">
            const nameSelectors = [
              '.resultbox_title a',        // Current JustDial 2025
              '.resultbox_title',
              'h2.resultbox_title a',
              'h2.resultbox_title',
              '.complist_title a',
              '.jcn a',                    // Old JustDial
              'span.jcn a',
              '.fn',
              'h2.store-name',
              'a.store-name',
              'h2 a',
              'h3 a',
              'h1 a',
              '[class*="lng_cont_name"]',
              '[class*="business-name"]',
              '[class*="company-name"]',
              '[class*="title"] a',
            ];
            
            let nameEl = null;
            for (const selector of nameSelectors) {
              nameEl = card.querySelector(selector);
              if (nameEl) {
                // Try title attribute first (JustDial puts full name there)
                const titleAttr = nameEl.getAttribute('title');
                if (titleAttr && titleAttr.trim()) {
                  business.name = titleAttr.trim();
                  break;
                }
                // Fallback to text content
                if (nameEl.textContent?.trim()) {
                  business.name = nameEl.textContent.trim();
                  break;
                }
              }
            }
            
            // Fallback: look for any h2 with title attribute
            if (!business.name) {
              const headingWithTitle = card.querySelector('h2[title], h3[title]');
              if (headingWithTitle) {
                business.name = headingWithTitle.getAttribute('title')?.trim();
              }
            }

            // Extract phone numbers - Comprehensive selectors for JustDial 2025
            const phoneEls = card.querySelectorAll([
              '.mobilesv',
              'span.tel',
              '.contact-info',
              '.phone-number',
              'a[href*="tel:"]',
              'span[class*="phone"]',
              'span[class*="mobile"]',
              'p.contact-info',          // Old JustDial
              '[class*="contact"]',
              'button[class*="phone"]',
              'div[class*="phone"]',
            ].join(', '));
            
            phoneEls.forEach(el => {
              const text = el.textContent?.trim().replace(/[^0-9]/g, '');
              const href = el.getAttribute('href');
              if (href && href.includes('tel:')) {
                const phone = href.replace('tel:', '').replace(/[^0-9]/g, '');
                if (phone.length >= 10) {
                  if (!business.VNumber) {
                    business.VNumber = phone;
                  } else {
                    if (!business.altphone) business.altphone = [];
                    if (!business.altphone.includes(phone) && phone !== business.VNumber) {
                      business.altphone.push(phone);
                    }
                  }
                }
              } else if (text && text.length >= 10) {
                if (!business.VNumber) {
                  business.VNumber = text;
                } else {
                  if (!business.altphone) business.altphone = [];
                  if (!business.altphone.includes(text) && text !== business.VNumber) {
                    business.altphone.push(text);
                  }
                }
              }
            });

            // Extract rating - Comprehensive selectors for JustDial 2025
            const ratingSelectors = [
              '.star-rating',
              '.rating-info',
              '.number-rating',
              '[class*="rating"]',
              'span[class*="rtng"]',
              'span.star_m',           // Old JustDial
            ];
            
            for (const selector of ratingSelectors) {
              const ratingEl = card.querySelector(selector);
              if (ratingEl) {
                const ratingText = ratingEl.textContent?.trim();
                if (ratingText) {
                  const match = ratingText.match(/(\d+\.?\d*)/);
                  if (match) {
                    business.compRating = match[0];
                    break;
                  }
                }
              }
            }
            
            // Extract review count - Comprehensive selectors
            const reviewSelectors = [
              '.review-count',
              '.total-review',
              '.rt_count',             // Old JustDial
              '[class*="review"]',
              '[class*="Rating"]',
            ];
            
            for (const selector of reviewSelectors) {
              const reviewEl = card.querySelector(selector);
              if (reviewEl) {
                const reviewText = reviewEl.textContent?.trim();
                if (reviewText) {
                  const match = reviewText.match(/(\d+[\d,]*)\s*(Ratings?|Reviews?)/i);
                  if (match) {
                    business.totalReviews = match[1].replace(/,/g, '');
                    break;
                  }
                }
              }
            }

            // Extract address - Comprehensive selectors for JustDial 2025
            const addressSelectors = [
              '.adr',
              'span.adr',
              '.address',
              '.mrehover',             // Old JustDial
              '.store-address',
              'p[class*="address"]',
              '[class*="locality"]',
              '[class*="location"]',
              '[class*="addr"]',
            ];
            
            for (const selector of addressSelectors) {
              const addressEl = card.querySelector(selector);
              if (addressEl && addressEl.textContent?.trim()) {
                business.NewAddress = addressEl.textContent?.trim();
                
                // Try to extract area/locality
                const areaMatch = business.NewAddress?.match(/,\s*([^,]+),/);
                if (areaMatch) business.area = areaMatch[1].trim();
                
                // Try to extract pincode
                const pincodeMatch = business.NewAddress?.match(/\b(\d{6})\b/);
                if (pincodeMatch) business.pincode = pincodeMatch[1];
                
                break;
              }
            }

            // Extract website - Updated for JustDial 2025
            const websiteEls = card.querySelectorAll('a.website, a.comp_website, a[href*="http"]');
            websiteEls.forEach(el => {
              const href = el.getAttribute('href');
              if (href && !href.includes('justdial.com') && !href.includes('tel:') && !href.includes('mailto:')) {
                business.weburl = href;
              }
            });

            // Extract email
            const emailEl = card.querySelector('a[href^="mailto:"]');
            if (emailEl) {
              const mailto = emailEl.getAttribute('href');
              if (mailto) business.email = mailto.replace('mailto:', '');
            }

            // Extract verification/trust status
            const verifiedEl = card.querySelector('img[alt*="verif"], img[alt*="trust"], [class*="verif"], [class*="trust"]');
            if (verifiedEl) business.verified = 'Verified';

            // Extract business hours/timing
            const hoursEl = card.querySelector('[class*="timing"], [class*="hours"]');
            if (hoursEl) {
              const hoursText = hoursEl.textContent?.trim();
              if (hoursText) {
                business.opstring_timing = hoursText;
                if (hoursText.toLowerCase().includes('open')) {
                  business.opstring_status = 'open';
                  business.opennow = 1;
                } else if (hoursText.toLowerCase().includes('closed')) {
                  business.opstring_status = 'closed';
                  business.opennow = 0;
                }
              }
            }

            // Extract price range
            const priceEl = card.querySelector('[class*="price"]');
            if (priceEl) {
              const priceText = priceEl.textContent?.trim();
              if (priceText && priceText.includes('₹')) {
                business.price_range = priceText;
              }
            }

            // Extract images
            const images: string[] = [];
            card.querySelectorAll('img').forEach(img => {
              const src = img.getAttribute('src') || img.getAttribute('data-src') || img.getAttribute('data-lazy-src');
              if (src && (src.includes('jdmagicbox') || src.includes('content.jdmagicbox'))) {
                // Filter out small icons and logos
                if (!src.includes('icon') && !src.includes('icontent/newwap/web2022')) {
                  images.push(src);
                }
              }
            });
            if (images.length > 0) {
              business.thumbnail = images[0];
              business.dimages = images;
              business.photocnt = images.length.toString();
            }

            // Extract JustDial URL
            const jdLinkEl = card.querySelector('a[href*="_BZDET"], a[href*="justdial.com"]');
            if (jdLinkEl) {
              const jdUrl = jdLinkEl.getAttribute('href');
              if (jdUrl) {
                business.jdurl = jdUrl.startsWith('http') ? jdUrl : `https://www.justdial.com${jdUrl}`;
                business.profile_url = business.jdurl;
              }
            }

            // Extract suggestions/reviews snippets
            const suggestionEl = card.querySelector('[class*="suggest"], [class*="tagline"]');
            if (suggestionEl) {
              const suggText = suggestionEl.textContent?.trim();
              if (suggText) {
                business.nwtaglin = [suggText];
              }
            }

            // Only add if we have at least a name
            if (business.name) {
              results.push(business);
            }
          } catch (e) {
            console.error('Error extracting business:', e);
          }
        });

        return results;
      });

      // Add new unique businesses
      newBusinesses.forEach((biz) => {
        if (!businesses.find((b) => b.name === biz.name && b.VNumber === biz.VNumber)) {
          businesses.push(biz);
        }
      });

      const currentCount = businesses.length;
      this.log('INFO', `Extracted ${currentCount} businesses so far`);
      this.updateProgress(currentCount, maxItems, `Scrolling... (${currentCount}/${maxItems})`);

      // If we've reached the target, stop
      if (currentCount >= maxItems) {
        this.log('INFO', `Reached target of ${maxItems} businesses, stopping`);
        break;
      }

      // If no new businesses were found, increment scroll attempts
      if (currentCount === previousCount) {
        scrollAttempts++;
        this.log('DEBUG', `No new businesses found, scroll attempt ${scrollAttempts}/${maxScrollAttempts}`);
      } else {
        scrollAttempts = 0; // Reset if we found new businesses
      }

      previousCount = currentCount;

      // Scroll down with human-like behavior
      await page.evaluate(() => {
        // Scroll in steps to mimic human scrolling
        const scrollStep = Math.floor(Math.random() * 300) + 200;
        window.scrollBy(0, scrollStep);
      });

      // Random delay between scrolls (1.5-3 seconds)
      const scrollDelay = Math.floor(Math.random() * 1500) + 1500;
      await new Promise(resolve => setTimeout(resolve, scrollDelay));
    }

    // Return only the requested number of businesses
    return businesses.slice(0, maxItems);
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
