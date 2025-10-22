# JustDial Business Lead Extractor

## Overview

This is a web-based scraping application that extracts business listings from JustDial.com. The application allows users to search for businesses by location and category, then scrapes comprehensive business information including contact details, ratings, addresses, and other metadata. It provides a real-time scraping interface with live progress updates, logs, and data visualization in a table format. Users can export the extracted data in JSON or CSV formats.

The application is built as a full-stack TypeScript application with a React frontend and Express backend, using Puppeteer for web scraping with stealth capabilities to avoid detection.

## Recent Changes

**Date: October 20, 2025**

### Comprehensive CSS Selector Update for JustDial Website Changes (Final Fix)
- **Issue**: JustDial updated their website structure, causing the scraper to return empty results
- **Solution**: Updated selectors based on **actual JustDial HTML** analysis + fixed Chromium dependencies
- **Changes Made**:
  1. **Fixed Chromium Browser Launch**:
     - Installed system Chromium package
     - Enhanced path detection to try multiple common Chromium locations
     - Browser now launches successfully
  
  2. **Adaptive Container Discovery** (Based on Real HTML): 
     - Primary selector: `.resultbox_textbox` (JustDial's current 2025 structure)
     - Fallbacks: `li.cntanr`, `.resultbox`, `article`, `[class*="listing"]`, etc.
     - Automatically uses the selector that finds the most business listings
  
  3. **Multi-Pattern Field Extraction**:
     - **Business Name**: Now prioritizes `title` attribute extraction
       - Primary: `.resultbox_title a`, `.complist_title a`
       - JustDial stores full business names in `title` attributes
       - 15+ selectors with title attribute fallback logic
     - **Phone Numbers**: 9+ selectors covering all possible variations
     - **Ratings**: 6+ selectors including old (`span.star_m`) and wildcard patterns
     - **Reviews**: 5+ selectors with flexible text matching
     - **Address**: 9+ selectors covering all address field variations
  
  4. **Performance Optimizations**:
     - Short-circuit logic: stops trying selectors once data is found
     - Minimizes DOM queries while maintaining flexibility
  
  5. **Backwards Compatibility**:
     - Retains all old JustDial selectors (`.jcn`, `.mrehover`, `span.star_m`, etc.)
     - If JustDial reverts to old structure, scraper will still work
  
  6. **Future-Proof Design**:
     - Wildcard selectors like `[class*="rating"]` catch new class name variations
     - Will adapt to minor HTML structure changes automatically

- **Result**: Scraper now fully functional with JustDial's 2025 website structure

**Date: October 19, 2025**

### Updated CSS Selectors & Enhanced Anti-Detection (Latest)
- **Changes Made**:
  1. Updated CSS selectors to match JustDial's 2025 HTML structure based on web research:
     - Business container: `.resultbox, .store-details, .list-store, li[id^="li_"]`
     - Business name: `.jcn, .fn, h2.store-name, a.store-name`
     - Phone numbers: `.mobilesv, span.tel, .contact-info, .phone-number`
     - Ratings: `.star-rating, .rating-info, .number-rating`
     - Reviews: `.review-count, .total-review`
     - Address: `.adr, span.adr, .address, .mrehover, .store-address`
     - Website: `a.website, a.comp_website`
  2. Fixed invalid CSS selectors (removed `:has-text()` and `:contains()` pseudo-classes)
  3. Enhanced anti-bot detection measures:
     - Custom realistic User-Agent
     - Additional HTTP headers (Accept, Accept-Language, Sec-Fetch-*, etc.)
     - navigator.webdriver override
     - Chrome object injection
     - Enhanced browser arguments to disable automation detection
     - Visit homepage first before searching (mimics real user behavior)

### Current Status & Cookie Injection Feature
- ✅ Browser launches successfully with system Chromium
- ✅ Application runs without errors
- ✅ CSS selectors updated to 2025 standards
- ✅ Advanced anti-detection measures implemented
- ✅ **Cookie injection feature implemented** for bypassing bot detection
  - Users can paste cookies from real browser sessions
  - Cookies are validated and normalized before injection
  - Cookies NOT stored in database (security/privacy)
  - Supports EditThisCookie extension format and custom formats
  - Captures ALL cookies including HttpOnly (required for JustDial)

### How to Use Cookie Injection
1. Install "EditThisCookie" browser extension (Chrome/Edge)
2. Visit JustDial.com and browse/login normally
3. Click EditThisCookie icon → Export button
4. Paste the exported JSON into the "Browser Cookies" field
5. Start scraping - cookies will bypass bot detection

See **COOKIE_EXTRACTION_GUIDE.md** for detailed step-by-step instructions.

### Additional Recommendations for Best Results
1. **Use Fresh Cookies**: Export cookies right before scraping for best results
2. **Login to JustDial**: Logged-in sessions often have better access
3. **Residential Proxies (Advanced)**: For large-scale scraping, combine cookies with residential proxy services
4. **Commercial APIs (Alternative)**: Services like Bright Data or ScraperAPI handle all anti-bot challenges automatically

**Date: October 18, 2025**

### Fixed Critical Browser Launch Error
- **Issue**: Scraper was crashing with "Failed to launch browser process" error due to hardcoded Chromium executable path
- **Solution**: Implemented dynamic Chromium path detection using `execSync`
- **Changes**: Added `getChromiumPath()` function, fixed deprecated Puppeteer API, added null checks

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for the UI layer
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight alternative to React Router)
- **TanStack Query (React Query)** for server state management and API communication

**UI Component System**
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for styling with custom design tokens
- **Material Design-inspired** approach focused on data-heavy interfaces
- Custom theme with dark/light mode support defined in CSS variables
- Typography: Inter for UI, JetBrains Mono for code/logs

**State Management Pattern**
- Local component state with React hooks for UI state
- WebSocket integration for real-time scraping updates
- Form state managed with React Hook Form + Zod validation
- Toast notifications for user feedback

**Key UI Components**
- `ScraperForm`: Input form for scraping parameters (location, search term, max items)
- `ScrapingProgress`: Real-time progress indicator with status badges
- `LogsDisplay`: Scrollable terminal-style log viewer
- `ResultsTable`: Expandable table displaying extracted business data
- `ExportButtons`: JSON/CSV export functionality

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for the REST API
- **HTTP server** with WebSocket support using the `ws` library
- Custom middleware for request logging and error handling

**Scraping Engine**
- **Puppeteer** with stealth plugin to avoid bot detection
- Headless browser automation with configurable visibility
- Progressive scrolling to load more results dynamically
- Real-time extraction with progress callbacks

**API Design**
- RESTful endpoint: `POST /api/scrape` to initiate scraping jobs
- WebSocket endpoint: `/api/ws` for real-time updates during scraping
- Message types: 'log', 'progress', 'complete', 'error'

**Data Flow**
1. Client submits scraping parameters via REST API
2. Server creates a scraping job in memory storage
3. Scraper launches browser and navigates to JustDial
4. As data is extracted, updates are broadcast via WebSocket
5. Client receives real-time logs, progress, and business data
6. Final results stored in memory and sent to client

### Data Storage

**In-Memory Storage (Current Implementation)**
- `MemStorage` class implements `IStorage` interface
- Stores scraping results in a Map with UUID keys
- No database persistence - data exists only during server runtime
- Suitable for demonstration and development

**Schema Design (Prepared for Database Migration)**
- Drizzle ORM configured for PostgreSQL (via `@neondatabase/serverless`)
- Schema defined in `shared/schema.ts` using Zod for validation
- Tables ready: `scrapingResults` with comprehensive business data fields
- Migration system configured with `drizzle-kit`

**Data Models**
- `ScraperInput`: User-provided search parameters
- `BusinessData`: Comprehensive business information (40+ fields including contact info, location, ratings, services, etc.)
- `ScrapingResult`: Contains input, status, businesses array, and logs
- `LogEntry`: Timestamped log messages with severity levels

### External Dependencies

**Web Scraping**
- **Puppeteer** (`puppeteer-extra`): Headless Chrome automation
- **puppeteer-extra-plugin-stealth**: Anti-detection measures for scraping
- Targets: JustDial.com search results pages

**Database & ORM**
- **Drizzle ORM** (`drizzle-orm`): Type-safe database operations
- **@neondatabase/serverless**: PostgreSQL driver for serverless environments
- **drizzle-zod**: Integration between Drizzle schemas and Zod validation

**Real-time Communication**
- **WebSocket** (`ws`): Bidirectional communication for live updates
- Protocol: JSON messages over WebSocket with typed event system

**Validation & Type Safety**
- **Zod**: Runtime type validation and schema definition
- **TypeScript**: Compile-time type safety across the stack
- Shared types between frontend and backend via `@shared` alias

**Session Management (Configured but not actively used)**
- **express-session** with `connect-pg-simple` for PostgreSQL session storage
- Session configuration exists but scraping is stateless

**Development Tools**
- **tsx**: TypeScript execution for development server
- **esbuild**: Production build bundling for server code
- Replit-specific plugins for error overlay and development experience