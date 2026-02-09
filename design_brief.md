# Design Brief: Bestellmanagement Dashboard

## 1. App Analysis

### What This App Does
This is an order management system built around bills of materials (Stücklisten). It manages the full procurement workflow: suppliers (Lieferanten) provide articles (Artikel), which are referenced in bills of materials (Stücklisten-Import). From these BOMs, orders (Bestellungen) are created with individual line items (Bestellpositionen). The system tracks orders through their lifecycle from draft to delivery.

### Who Uses This
A procurement manager or operations lead in a German manufacturing/construction company. They need to oversee all active orders, track spending, monitor supplier performance, and quickly create new orders when materials are needed. They think in terms of "what's pending, what's coming, what's the total spend."

### The ONE Thing Users Care About Most
**Active order volume and status** - they need to instantly see how many orders are in-flight, their total value, and which ones need attention (overdue, pending approval). The order pipeline is their daily heartbeat.

### Primary Actions (IMPORTANT!)
1. **Neue Bestellung anlegen** (Create new order) - Primary Action Button. This is the #1 action because orders are created frequently from BOMs.
2. View order details by clicking on individual orders
3. Filter orders by status

---

## 2. What Makes This Design Distinctive

### Visual Identity
The dashboard uses a refined industrial aesthetic - a cool slate-blue base with a distinctive warm amber accent that signals "action required." The combination evokes precision engineering: structured, confident, and purpose-built. Unlike generic blue dashboards, the amber accent creates urgency where needed (pending orders, action buttons) while the cool base keeps the overview calm and scannable.

### Layout Strategy
The layout uses an **asymmetric approach** because this app has a clear hierarchy: the order pipeline overview matters most, followed by spending metrics, then individual order details.

- **Hero element**: A full-width order pipeline visualization showing order counts by status as a horizontal stacked bar, giving an instant "state of all orders" view. It's emphasized through generous vertical space, large typography, and a subtle background treatment.
- The layout below the hero uses **unequal columns on desktop**: a wider left column (65%) for the orders table and chart, and a narrower right column (35%) for supplier summary and quick stats.
- **Visual interest** comes from the contrast between the bold, colorful pipeline bar and the restrained, data-dense table below it. Typography varies dramatically: 40px hero numbers vs 13px table data.

### Unique Element
The **order pipeline bar** at the top is this dashboard's signature element. It displays each order status as a proportional colored segment in a single horizontal bar (like a progress/stacked bar), with the count displayed inside or below each segment. Status colors use a semantic progression: cool gray for drafts, blue for confirmed, amber for in-transit, green for delivered, red for cancelled. This gives an instant, glanceable view of the entire order landscape that no simple KPI card can match.

---

## 3. Theme & Colors

### Font
- **Family:** Plus Jakarta Sans
- **URL:** `https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap`
- **Why this font:** Plus Jakarta Sans has a geometric, slightly rounded character that feels modern and professional without being cold. Its excellent weight range (300-800) creates strong typographic hierarchy. It reads well at both large hero sizes and small data table sizes.

### Color Palette
All colors as complete hsl() functions:

| Purpose | Color | CSS Variable |
|---------|-------|--------------|
| Page background | `hsl(216 25% 97%)` | `--background` |
| Main text | `hsl(220 20% 14%)` | `--foreground` |
| Card background | `hsl(0 0% 100%)` | `--card` |
| Card text | `hsl(220 20% 14%)` | `--card-foreground` |
| Borders | `hsl(216 18% 90%)` | `--border` |
| Primary action (amber) | `hsl(32 95% 44%)` | `--primary` |
| Text on primary | `hsl(0 0% 100%)` | `--primary-foreground` |
| Accent highlight | `hsl(216 60% 95%)` | `--accent` |
| Accent foreground | `hsl(220 20% 14%)` | `--accent-foreground` |
| Muted background | `hsl(216 20% 95%)` | `--muted` |
| Muted text | `hsl(216 10% 50%)` | `--muted-foreground` |
| Success/positive | `hsl(152 55% 41%)` | (component use) |
| Error/negative | `hsl(0 72% 51%)` | `--destructive` |

### Why These Colors
The cool slate-blue background (`216 25% 97%`) is warmer and more refined than pure white, creating a subtle "paper on desk" feel that reduces eye strain during long work sessions. The amber primary (`32 95% 44%`) is deliberately warm and energetic - it says "take action" and stands out against the cool base without being aggressive. It's the color of urgency in industrial settings (think safety vests, warning labels) which fits procurement perfectly.

### Background Treatment
The page background uses the subtle cool-tinted off-white. Cards sit on top with pure white backgrounds and very light shadows, creating a gentle layered depth. No gradients or patterns - the visual interest comes from the pipeline bar and data density.

---

## 4. Mobile Layout (Phone)

### Layout Approach
Mobile prioritizes the pipeline overview and quick order creation above all else. The hero pipeline bar transforms from horizontal to a compact vertical list of status badges. The layout is single-column with generous spacing between sections. Visual interest comes from the large hero number and the colorful status badges.

### What Users See (Top to Bottom)

**Header:**
A compact header with the dashboard title "Bestellungen" in 600 weight on the left, and the primary action button "Neue Bestellung" on the right as a compact amber button with a plus icon.

**Hero Section (The FIRST thing users see):**
A large card taking about 30% of the initial viewport. At the top, the total active order value displayed as a large 36px 700-weight number formatted as currency (EUR). Below it, a label "Offene Bestellungen" in 13px muted text. Below the number, a row of compact status badges showing the count for each status (e.g., "3 Entwurf", "5 Bestätigt", "2 In Lieferung") using colored pills. This is the hero because the procurement manager's first question every morning is "how much is in the pipeline?"

**Section 2: Bestellübersicht (Order Pipeline Bar)**
A horizontal stacked bar chart showing the proportion of orders in each status. Each segment is colored semantically. Below the bar, a legend maps colors to status names. On mobile this becomes a simpler horizontal bar with counts below it.

**Section 3: Letzte Bestellungen (Recent Orders)**
A list of the 10 most recent orders as compact cards. Each card shows: order number (bold), supplier name, date, status badge, and net total. Cards are tappable to show full details.

**Section 4: Bestellvolumen Trend (Order Volume Chart)**
A simplified area chart showing monthly order volume (total net value) over time. On mobile, this shows the last 6 months with minimal axis labels.

**Section 5: Top Lieferanten (Top Suppliers)**
A ranked list of the top 5 suppliers by order volume, showing supplier name and total order value. Simple list items, no cards.

**Bottom Navigation / Action:**
No fixed bottom nav. The primary action button is in the header, reachable by scrolling up. A floating action button (FAB) in the bottom-right corner provides quick "Neue Bestellung" access when scrolled down.

### Mobile-Specific Adaptations
- Pipeline bar simplifies to a compact row of colored status pills with counts
- Orders table becomes a card list with touch-friendly 48px minimum tap targets
- Chart reduces to 6 months and hides Y-axis labels
- Supplier list shows only top 5 instead of all

### Touch Targets
All tappable elements minimum 44px height. Status badges have 8px padding. Order cards have full-width tap target.

### Interactive Elements
- Order cards tap to open a detail dialog showing full order information
- Status badges can be tapped to filter the order list by that status

---

## 5. Desktop Layout

### Overall Structure
A full-width layout with `max-width: 1280px` centered on the page. The eye flows:
1. **First**: Header with title + primary action button
2. **Second**: Hero KPI cards row (3 cards with key metrics)
3. **Third**: Full-width pipeline bar
4. **Fourth**: Two-column layout - left (60%) orders table + chart, right (40%) supplier breakdown

### Section Layout

**Top area: Header**
Title "Bestellmanagement" in 28px 700-weight on the left. Primary action button "Neue Bestellung anlegen" on the right as an amber button with plus icon.

**Hero KPIs Row:**
Three cards in a row, but NOT equal sized. The first card (total order value) is wider (spans 2 columns in a 4-column grid) and taller with a larger number (40px). The other two (active order count, average order value) are standard-sized with 28px numbers. This creates asymmetry and makes the spending figure dominant.

- Card 1 (Hero): "Gesamtvolumen aktiv" - Sum of gesamtwert_netto for all non-cancelled/non-delivered orders. 40px bold number, currency format.
- Card 2: "Aktive Bestellungen" - Count of orders with status not storniert/geliefert. 28px bold number.
- Card 3: "Ø Bestellwert" - Average gesamtwert_netto across active orders. 28px bold, currency format.

**Pipeline Bar (full-width):**
A full-width horizontal stacked bar showing order count by status. Each segment is labeled with the status name and count. Hover reveals the total value for that status. This sits in its own card with the title "Bestellpipeline" and subtle description text.

**Main Content (Two Columns):**

Left column (60%):
- **Bestellungen Table**: A sortable table showing all orders with columns: Bestellnummer, Lieferant, Datum, Lieferdatum, Status (as colored badge), Netto-Wert. Rows are clickable to expand details. Default sorted by date descending.
- Below the table: **Bestellvolumen Trend** - An area chart showing monthly order totals over time. Full 12-month view with proper axis labels and hover tooltips.

Right column (40%):
- **Top Lieferanten**: A ranked list/mini-table of suppliers by total order value, showing rank, supplier name, order count, and total value. Top 10.
- **Artikelübersicht**: A compact summary showing total article count, average purchase price, and a mini bar chart of top 5 most-ordered articles by quantity.

### What Appears on Hover
- Pipeline bar segments: tooltip with status name, order count, and total value
- Table rows: subtle background highlight, cursor pointer
- Chart data points: tooltip with exact month and value
- Supplier list items: full supplier details tooltip (address, contact)

### Clickable/Interactive Areas
- Table rows open an order detail dialog with all fields + line items (Bestellpositionen)
- Pipeline segments filter the table by that status when clicked
- Supplier names in the right column filter orders by that supplier

---

## 6. Components

### Hero KPI
- **Title:** Gesamtvolumen aktiv
- **Data source:** Bestellungen app - filter where bestellstatus is NOT "storniert" and NOT "geliefert"
- **Calculation:** Sum of `gesamtwert_netto` for all filtered orders
- **Display:** Large 40px bold number in EUR currency format, inside a card that spans double width on desktop. A subtle trend indicator (up/down arrow) based on comparing current month orders vs previous month.
- **Context shown:** Below the number, show "X aktive Bestellungen" as muted text to give count context.
- **Why this is the hero:** The total active pipeline value is the single most important number for a procurement manager - it represents their current financial exposure and workload.

### Secondary KPIs

**Aktive Bestellungen**
- Source: Bestellungen
- Calculation: Count where bestellstatus NOT IN ('storniert', 'geliefert')
- Format: Plain number
- Display: Standard card, 28px bold number

**Durchschnittlicher Bestellwert**
- Source: Bestellungen
- Calculation: Average of gesamtwert_netto for active orders
- Format: EUR currency
- Display: Standard card, 28px bold number

### Chart: Bestellpipeline (Stacked Bar)

- **Type:** Horizontal stacked bar (single bar with segments) - WHY: This is not a comparison chart, it's a distribution visualization. A single stacked bar shows proportions at a glance, like a progress bar for the entire order pipeline.
- **Title:** Bestellpipeline
- **What question it answers:** "What's the current distribution of my orders across stages?"
- **Data source:** Bestellungen
- **Segments:** One per bestellstatus value, colored semantically:
  - `entwurf` (Draft): `hsl(216 15% 70%)` - neutral gray-blue
  - `zur_pruefung` (Review): `hsl(200 60% 55%)` - blue
  - `freigegeben` (Approved): `hsl(180 50% 45%)` - teal
  - `versendet` (Sent): `hsl(45 90% 50%)` - yellow
  - `bestaetigt` (Confirmed): `hsl(210 70% 55%)` - strong blue
  - `in_lieferung` (In Transit): `hsl(32 85% 50%)` - amber
  - `geliefert` (Delivered): `hsl(152 55% 41%)` - green
  - `storniert` (Cancelled): `hsl(0 65% 55%)` - red
- **Mobile simplification:** Show as a row of colored pills/badges with counts instead of a bar

### Chart: Bestellvolumen Trend

- **Type:** Area chart - WHY: Area charts show volume accumulation over time, which matches the concept of "spending adds up." The filled area creates visual weight that communicates magnitude.
- **Title:** Bestellvolumen pro Monat
- **What question it answers:** "Is our order volume trending up, down, or steady?"
- **Data source:** Bestellungen, grouped by month of bestelldatum
- **X-axis:** Month (formatted as "Jan", "Feb", etc.)
- **Y-axis:** Total gesamtwert_netto per month, EUR format
- **Mobile simplification:** Last 6 months, hide Y-axis labels, show only min/max reference lines

### Lists/Tables

**Bestellungen Table**
- Purpose: Detailed view of all orders for drill-down and management
- Source: Bestellungen + Lieferanten (joined via lieferant_bestellung applookup)
- Fields shown: Bestellnummer, Lieferant (firmenname), Bestelldatum, Gew. Lieferdatum, Status (badge), Netto-Wert
- Mobile style: Cards with key info (Bestellnr, Lieferant, Status, Wert)
- Desktop style: Full table with sortable columns
- Sort: By bestelldatum descending (newest first)
- Limit: Show all on desktop, 10 most recent on mobile with "Alle anzeigen" button

**Top Lieferanten**
- Purpose: Quick supplier performance overview
- Source: Bestellungen grouped by lieferant_bestellung, joined with Lieferanten for names
- Fields shown: Rank, Firmenname, Anzahl Bestellungen, Gesamtvolumen
- Mobile style: Simple numbered list
- Desktop style: Compact table in right column
- Sort: By total order value descending
- Limit: Top 10

### Primary Action Button (REQUIRED!)

- **Label:** "Neue Bestellung" (mobile) / "Neue Bestellung anlegen" (desktop)
- **Action:** add_record
- **Target app:** Bestellungen
- **What data:** Dialog form with fields:
  - Bestellnummer (text input)
  - Lieferant (select dropdown populated from Lieferanten app)
  - Bestelldatum (date picker, default today)
  - Gewünschtes Lieferdatum (date picker)
  - Bestellstatus (select: from lookup_data values, default "entwurf")
  - Gesamtwert netto (number input)
  - Gesamtwert brutto (number input)
  - Kostenstelle (text input)
  - Notizen (textarea)
- **Mobile position:** Header button + FAB when scrolled
- **Desktop position:** Header (top-right, prominent amber button)
- **Why this action:** Creating orders is the core daily workflow. Every BOM import leads to orders being created. Making this one click away eliminates friction in the most common task.

---

## 7. Visual Details

### Border Radius
Rounded (8px) - `--radius: 0.5rem`. Cards and buttons use this radius. Badges use pill (16px) for status indicators.

### Shadows
Subtle - Cards use `0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)`. On hover, cards elevate to `0 4px 12px rgba(0,0,0,0.08)`. This creates gentle depth without heaviness.

### Spacing
Normal to spacious - 24px gap between major sections, 16px between cards in a row, 12px internal card padding on mobile, 24px on desktop. The hero section gets extra top and bottom padding (32px) to breathe.

### Animations
- **Page load:** Subtle stagger fade-in. Hero KPIs appear first (0ms), pipeline bar second (100ms), table and sidebar third (200ms). Each with a 300ms ease-out opacity + translateY(8px) animation.
- **Hover effects:** Cards gain elevated shadow over 200ms. Table rows get muted background. Pipeline segments brighten slightly.
- **Tap feedback:** Buttons scale to 0.97 on active state. Cards get a brief highlight.

---

## 8. CSS Variables (Copy Exactly!)

The implementer MUST copy these values exactly into `src/index.css`:

```css
:root {
  --radius: 0.5rem;
  --background: hsl(216 25% 97%);
  --foreground: hsl(220 20% 14%);
  --card: hsl(0 0% 100%);
  --card-foreground: hsl(220 20% 14%);
  --popover: hsl(0 0% 100%);
  --popover-foreground: hsl(220 20% 14%);
  --primary: hsl(32 95% 44%);
  --primary-foreground: hsl(0 0% 100%);
  --secondary: hsl(216 20% 95%);
  --secondary-foreground: hsl(220 20% 14%);
  --muted: hsl(216 20% 95%);
  --muted-foreground: hsl(216 10% 50%);
  --accent: hsl(216 60% 95%);
  --accent-foreground: hsl(220 20% 14%);
  --destructive: hsl(0 72% 51%);
  --border: hsl(216 18% 90%);
  --input: hsl(216 18% 90%);
  --ring: hsl(32 95% 44%);
  --chart-1: hsl(32 95% 44%);
  --chart-2: hsl(152 55% 41%);
  --chart-3: hsl(210 70% 55%);
  --chart-4: hsl(45 90% 50%);
  --chart-5: hsl(0 65% 55%);
  --sidebar: hsl(216 25% 97%);
  --sidebar-foreground: hsl(220 20% 14%);
  --sidebar-primary: hsl(32 95% 44%);
  --sidebar-primary-foreground: hsl(0 0% 100%);
  --sidebar-accent: hsl(216 60% 95%);
  --sidebar-accent-foreground: hsl(220 20% 14%);
  --sidebar-border: hsl(216 18% 90%);
  --sidebar-ring: hsl(32 95% 44%);
}
```

---

## 9. Implementation Checklist

The implementer should verify:
- [ ] Font loaded from URL above (Plus Jakarta Sans, weights 300-800)
- [ ] All CSS variables copied exactly from Section 8
- [ ] Mobile layout matches Section 4 (single column, hero card, status pills, card list)
- [ ] Desktop layout matches Section 5 (hero row, pipeline bar, two-column below)
- [ ] Hero element is prominent as described (large number, double-width card)
- [ ] Colors create the cool slate-blue + warm amber mood described in Section 2
- [ ] Pipeline bar uses semantic status colors
- [ ] Primary action (Neue Bestellung) works with full form dialog
- [ ] All 5 apps data is fetched and used
- [ ] German locale used for all formatting (dates, numbers, currency)
