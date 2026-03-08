# FreshBite Foods — Frontend Dashboard

DVST (Data Visualization, Sales & Trends) frontend built with Next.js, TypeScript, Tailwind CSS, and shadcn-style components.

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS 4**
- **Recharts** (charts)
- **Radix UI** (via @radix-ui/react-slot)
- **class-variance-authority**, **clsx**, **tailwind-merge**
- **lucide-react** (icons)

## Project Structure

- `src/app/` — App Router pages (page.tsx, dashboard/page.tsx, layout.tsx)
- `src/components/ui/` — UI components (liquid-glass-button.tsx)
- `src/lib/utils.ts` — `cn()` utility for class merging
- `public/dvst_data.json` — Data exported from Python pipeline

## Setup

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Export data from Python pipeline

From the project root:

```bash
python src/01_load_and_clean.py
python src/03_predict.py
python src/04_export_for_tableau.py
python src/export_json.py
```

This creates `frontend/public/dvst_data.json`.

### 3. Run the frontend

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Components

### LiquidButton (`components/ui/liquid-glass-button.tsx`)

Custom button with glass-style effect. Usage:

```tsx
import { LiquidButton } from "@/components/ui/liquid-glass-button";

<LiquidButton size="lg">View Dashboard</LiquidButton>
```

### Why `/components/ui`?

The `components/ui` folder is the standard location for shadcn components. It keeps reusable UI primitives separate from page-specific components and makes it easy to add more shadcn components later.
