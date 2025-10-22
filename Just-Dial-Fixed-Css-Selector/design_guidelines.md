# JustDial Directory Scraper - Design Guidelines

## Design Approach
**Selected Approach:** Design System (Material Design-inspired)

**Justification:** This is a utility-focused data extraction tool requiring clarity, efficiency, and robust data display capabilities. The application prioritizes functionality over visual flair, with emphasis on form inputs, real-time status updates, and comprehensive data tables.

**Core Principles:**
- Clarity and readability for data-heavy interfaces
- Efficient workflow with minimal friction
- Clear visual hierarchy for scraping status and results
- Professional, trustworthy appearance for business users

---

## Color Palette

**Dark Mode (Primary):**
- Background: 222 15% 12% (deep charcoal)
- Surface: 222 15% 18% (elevated panels)
- Primary: 210 90% 55% (vivid blue - action/scraping)
- Success: 142 70% 45% (extraction complete)
- Warning: 38 95% 60% (processing/limits)
- Text Primary: 0 0% 95%
- Text Secondary: 0 0% 70%

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Primary: 210 85% 50%
- Success: 142 65% 42%
- Warning: 38 90% 55%
- Text Primary: 0 0% 15%
- Text Secondary: 0 0% 45%

---

## Typography

**Font Families:**
- Primary: 'Inter' (Google Fonts) - UI elements, forms, data
- Monospace: 'JetBrains Mono' - JSON output, code snippets

**Scale:**
- Headings: font-semibold text-2xl (Main title)
- Section Headers: font-medium text-lg
- Body Text: font-normal text-base
- Data Labels: font-medium text-sm
- Table Content: font-normal text-sm
- Status/Logs: font-mono text-xs

---

## Layout System

**Spacing Units:** Tailwind units of 2, 4, 6, 8, 12, 16
- Container: max-w-7xl mx-auto px-8
- Section Padding: py-12
- Card Padding: p-6
- Form Field Gaps: gap-4
- Element Spacing: space-y-6 for vertical stacks

**Grid Structure:**
- Two-column layout: Input form (left) | Results preview (right)
- Responsive: Stack to single column on mobile (md breakpoint)

---

## Component Library

### Input Form Section
**Container:**
- Dark surface card with subtle border
- Rounded corners (rounded-lg)
- Shadow for depth (shadow-xl)

**Form Fields:**
- Location Input: Full-width text input with location icon
- Search Term Input: Full-width with search icon
- Max Items: Number input with stepper controls (1-1000 range)
- Headless Mode: Toggle switch with clear label
- Submit Button: Primary blue, full-width, prominent

**Field Styling:**
- Dark mode: bg-gray-800 border-gray-600 text-white
- Focus states: ring-2 ring-primary/50
- Labels: text-sm font-medium mb-2 block

### Status & Progress Section
**Live Status Indicator:**
- Animated badge showing: Idle | Scraping | Complete | Error
- Color-coded: gray (idle), blue (scraping), green (complete), red (error)
- Pulse animation during active scraping

**Progress Bar:**
- Linear progress showing extraction count
- Format: "Extracted X of Y businesses"
- Percentage indicator below bar

**Logs Display:**
- Monospace font on dark background
- Auto-scrolling terminal-style output
- Timestamps in muted color
- Syntax highlighting for status types (INFO, ERROR, DEBUG)

### Results Data Table
**Table Structure:**
- Fixed header with horizontal scroll
- Alternating row colors for readability
- Sticky column for business names
- Compact row height (py-3)

**Column Design:**
- Name (pinned left, font-medium)
- Contact numbers (monospace)
- Location (truncated with tooltip)
- Ratings (star icons + number)
- Status badges (verified, open/closed)
- Action column (view details icon)

**Expandable Rows:**
- Click row to expand full business details
- Slide-down animation
- Nested grid layout for all metadata fields

### Export Controls
**Export Buttons:**
- JSON Download: outlined button with download icon
- CSV Download: outlined button with table icon
- Positioned above results table
- Gap between buttons: gap-3

### Navigation & Header
**Top Bar:**
- App title with JustDial icon (left)
- Settings icon (right)
- Subtle bottom border separator
- Height: h-16

---

## Animations

**Minimal & Purposeful:**
- Button clicks: scale-95 active state
- Form submission: button loading spinner
- Progress bar: smooth fill animation
- Row expansion: slide down (duration-300)
- Status changes: fade transition
- NO decorative animations

---

## Data Display Patterns

**Business Cards (Alternative View Toggle):**
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Card elevation on hover
- Compact info layout with icons
- Quick actions in card footer

**Empty States:**
- Centered icon + message
- Suggested action (e.g., "Start scraping to see results")
- Muted color scheme

**Error States:**
- Red border on input fields
- Error message below field in red text
- Alert banner for scraping failures

---

## Accessibility & Dark Mode

**Consistency:**
- All inputs maintain dark background in dark mode
- Sufficient contrast ratios (WCAG AA)
- Focus indicators on all interactive elements
- Keyboard navigation support

**Form Accessibility:**
- Proper label associations
- ARIA labels for icon buttons
- Error announcements
- Loading state announcements

---

## Images

**No hero images required** - This is a utility application focused on functionality.

**Icons Only:**
- Use Material Icons or Heroicons via CDN
- Functional icons for inputs (location pin, search, settings)
- Status icons (checkmark, warning, info)
- Export icons (download, file)
- Size: w-5 h-5 for inline icons, w-6 h-6 for buttons

---

## Mobile Responsiveness

**Breakpoints:**
- Mobile (base): Single column, stacked forms
- Tablet (md:): Two-column where appropriate
- Desktop (lg:): Full multi-column data table

**Mobile Optimizations:**
- Horizontal scroll for data table
- Bottom sheet for expanded row details
- Sticky action buttons
- Larger touch targets (min-h-12)